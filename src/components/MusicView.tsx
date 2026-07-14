import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../state/AppContext';
import type { Lyrics } from '../api/music';
import type { Asset } from '../types';

interface Props {
  asset: Asset;
}

// Simplified MusicView: song thumbnail + verses (each with its own thumbnail).
// Clicking a verse sends it live to ALL outputs, on the target layer, and makes
// the layer visible.
export function MusicView({ asset: eventAsset }: Props) {
  const { api, outputs, selectedOutput, targetLayer, layers } = useApp();
  const [asset, setAsset] = useState<Asset>(eventAsset);
  const [lyrics, setLyrics] = useState<Lyrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState<number | null>(null);
  const [liveIndex, setLiveIndex] = useState<number | null>(null);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});

  const targetLayerName = layers[targetLayer]?.name || `Camada ${targetLayer}`;
  const canSend = !!api && !!lyrics;

  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    setLoading(true);
    setLiveIndex(null);
    setThumbs({});
    (async () => {
      try {
        const [full, ly] = await Promise.all([api.asset(eventAsset.guid), api.lyrics(eventAsset.guid)]);
        if (cancelled) return;
        setAsset(full);
        setLyrics(ly);
      } catch {
        if (!cancelled) setLyrics({ lyrics: [], sections: [], groups: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, eventAsset.guid]);

  // Verse currently live on the target layer (re-checked on WS refresh).
  useEffect(() => {
    if (!api) return;
    let cancelled = false;
    (async () => {
      try {
        const detail = await api.getLayer(selectedOutput, targetLayer);
        if (cancelled) return;
        const liveGuid = detail.live?.asset?.guid;
        const idx = (detail.live as any)?.props?.index;
        setLiveIndex(liveGuid === eventAsset.guid && typeof idx === 'number' ? idx : null);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, selectedOutput, targetLayer, layers, eventAsset.guid]);

  const verseCount = lyrics?.lyrics.length ?? 0;

  // Thumbnails loaded ONE AT A TIME (sequentially). Avoids flooding the offscreen
  // render window (which processes serially) — which used to make only the first
  // one come back. The server builds the minimal presentation (identical to the
  // app's) ⇒ reuses the cached .webp instead of generating it again.
  useEffect(() => {
    if (!api || verseCount === 0) return;
    let cancelled = false;
    const guid = asset.guid;
    (async () => {
      for (let i = 0; i < verseCount; i++) {
        if (cancelled) return;
        try {
          const url = await api.renderVerseThumbnail(selectedOutput, guid, i);
          if (cancelled) return;
          if (url) setThumbs((prev) => ({ ...prev, [i]: url }));
        } catch {
          /* move on to the next one */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, asset.guid, verseCount, selectedOutput]);

  const sectionLabels = useMemo(() => {
    if (!lyrics) return [];
    return lyrics.lyrics.map((_, i) => {
      const section = lyrics.sections?.[i];
      const group = section?.group ? lyrics.groups?.find((g) => g.id === section.group) : undefined;
      return { label: group?.name || section?.type || '', color: group?.color };
    });
  }, [lyrics]);

  const sendVerse = async (index: number) => {
    if (!api) return;
    setSending(index);
    try {
      // Send to ALL outputs (like the app does); the server resolves the theme
      // per output, builds the presentation and makes the layer visible.
      const targets = outputs.length ? outputs.map((o) => o.index) : [selectedOutput];
      await Promise.all(targets.map((o) => api.setVerseLive(o, targetLayer, asset.guid, index)));
      setLiveIndex(index);
    } finally {
      setSending(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-line">
        <img
          src={api?.thumbnailUrl(asset.guid)}
          alt=""
          className="w-16 h-16 rounded-lg object-cover bg-elev2 flex-shrink-0"
          onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')}
        />
        <div className="min-w-0 flex-1">
          <div className="text-base font-semibold truncate">{asset.title || '(sem título)'}</div>
          {asset.author && <div className="text-[13px] text-dim truncate">{asset.author}</div>}
          <div className="text-[11px] text-faint mt-1">
            Camada: <span className="text-accent">{targetLayerName}</span> ·{' '}
            {outputs.length > 1 ? `${outputs.length} saídas` : `saída ${selectedOutput}`}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-faint text-[13px] text-center py-10">Carregando letra…</div>
      ) : !lyrics || lyrics.lyrics.length === 0 ? (
        <div className="text-faint text-[13px] text-center py-10">Esta música não tem letra cadastrada.</div>
      ) : (
        <div className="flex flex-col gap-1.5 overflow-y-auto">
          {lyrics.lyrics.map((text, i) => {
            const isLive = liveIndex === i;
            const meta = sectionLabels[i];
            const thumb = thumbs[i];
            return (
              <button
                key={i}
                onClick={() => sendVerse(i)}
                disabled={!canSend || sending === i}
                className={`flex gap-3 text-left rounded-lg border p-2.5 transition-colors disabled:opacity-60 ${
                  isLive ? 'border-live bg-live-dim/40' : 'border-line bg-elev hover:bg-elev2'
                }`}
              >
                <div className="w-[84px] h-[48px] rounded bg-elev2 overflow-hidden flex-shrink-0 border border-line flex items-center justify-center">
                  {thumb ? (
                    <img src={thumb} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[9px] text-faint">…</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {meta?.label && (
                      <span
                        className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded"
                        style={{
                          background: meta.color ? `${meta.color}33` : 'rgba(255,255,255,.08)',
                          color: meta.color || '#8a8f9c',
                        }}
                      >
                        {meta.label}
                      </span>
                    )}
                    {isLive && (
                      <span className="text-[10px] uppercase tracking-wide bg-live text-white px-1.5 py-0.5 rounded">
                        no ar
                      </span>
                    )}
                    {sending === i && <span className="text-[10px] text-faint">enviando…</span>}
                  </div>
                  <div className="text-[13px] whitespace-pre-line leading-snug line-clamp-3">{text}</div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

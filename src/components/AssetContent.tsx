import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { MusicView } from './MusicView';
import type { Asset } from '../types';

interface Props {
  asset: Asset;
}

// Content panel for the selected asset. Songs use MusicView (verses); the other
// types get a simple preview with a button to send to the target.
export function AssetContent({ asset }: Props) {
  const { api, outputs, selectedOutput, targetLayer, layers } = useApp();
  const [sending, setSending] = useState(false);

  if (asset.type === 'music') return <MusicView asset={asset} />;

  const targetLayerName = layers[targetLayer]?.name || `Camada ${targetLayer}`;

  const send = async () => {
    if (!api) return;
    setSending(true);
    try {
      const targets = outputs.length ? outputs.map((o) => o.index) : [selectedOutput];
      await Promise.all(
        targets.map(async (o) => {
          await api.setLive(o, targetLayer, asset.guid);
          await api.patchState(o, targetLayer, { show: true });
        }),
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-4">
      <img
        src={api?.thumbnailUrl(asset.guid)}
        alt=""
        className="w-40 max-w-full rounded-lg object-cover bg-elev2"
        onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')}
      />
      <div>
        <div className="text-base font-semibold">{asset.title || '(sem título)'}</div>
        <div className="text-[13px] text-faint">{asset.type}</div>
      </div>
      <button
        onClick={send}
        disabled={sending || !api || layers.length === 0}
        className="px-4 py-2.5 rounded-lg text-[13px] bg-accent-dim border border-accent text-[#cfe0ff] hover:enabled:bg-accent hover:enabled:text-white disabled:opacity-40 transition-colors"
      >
        Enviar para {targetLayerName} {outputs.length > 1 ? `(${outputs.length} saídas)` : `(saída ${selectedOutput})`}
      </button>
    </div>
  );
}

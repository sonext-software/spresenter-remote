import { useEffect, useRef, useState } from 'react';
import type { SpresenterApi } from '../api/client';
import type { LayerSummary } from '../types';

interface Props {
  api: SpresenterApi;
  output: number;
  layer: LayerSummary;
  isTarget: boolean;
  onSelectTarget: () => void;
  onChanged: () => void;
}

function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return <button className={`toggle${on ? ' on' : ''}`} onClick={onClick} aria-label="toggle" />;
}

export function LayerCard({ api, output, layer, isTarget, onSelectTarget, onChanged }: Props) {
  const state = layer.state ?? { show: false, opacity: 1, blend: 'normal' };
  const [opacity, setOpacity] = useState(state.opacity);
  const [busy, setBusy] = useState(false);
  const dragging = useRef(false);

  useEffect(() => {
    if (!dragging.current) setOpacity(state.opacity);
  }, [state.opacity]);

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  const commitOpacity = () => {
    dragging.current = false;
    api.patchState(output, layer.index, { opacity }).then(onChanged);
  };

  return (
    <div
      className={`bg-elev border rounded-xl p-3 cursor-pointer transition-colors ${
        isTarget ? 'border-accent ring-1 ring-accent/40' : layer.hasContent ? 'border-live' : 'border-line'
      }`}
      onClick={onSelectTarget}
    >
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-[13px] font-semibold flex-1">{layer.name || `Camada ${layer.index}`}</span>
        {isTarget && (
          <span className="text-[10px] uppercase tracking-wide bg-accent-dim text-accent px-1.5 py-0.5 rounded">
            destino
          </span>
        )}
        {layer.hasContent && (
          <span className="text-[10px] uppercase tracking-wide bg-live-dim text-live px-1.5 py-0.5 rounded">
            no ar
          </span>
        )}
      </div>

      <div className={`text-xs mb-2.5 truncate min-h-[16px] ${layer.hasContent ? 'text-dim' : 'text-faint italic'}`}>
        {layer.hasContent ? 'Conteúdo ao vivo' : 'Vazia'}
      </div>

      {/* Controls must not propagate the card's selection click */}
      <div onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2.5 mb-2">
          <label className="text-xs text-dim w-14">Visível</label>
          <Toggle on={state.show} onClick={() => act(() => api.patchState(output, layer.index, { show: !state.show }))} />
        </div>

        <div className="flex items-center gap-2.5 mb-2">
          <label className="text-xs text-dim w-14">Opacidade</label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={opacity}
            className="flex-1"
            onPointerDown={() => (dragging.current = true)}
            onChange={(e) => setOpacity(Number(e.target.value))}
            onPointerUp={commitOpacity}
            onKeyUp={commitOpacity}
          />
          <span className="text-xs text-dim w-9 text-right">{Math.round(opacity * 100)}%</span>
        </div>

        <button
          className="w-full mt-1 py-2 rounded-lg text-[13px] border border-line bg-elev2 text-text hover:enabled:bg-live-dim hover:enabled:border-live hover:enabled:text-live disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          disabled={busy || !layer.hasContent}
          onClick={() => act(() => api.clearLayer(output, layer.index))}
        >
          Limpar
        </button>
      </div>
    </div>
  );
}

import { useApp } from '../state/AppContext';
import { LayerCard } from '../components/LayerCard';
import { NeedsConnection } from './NeedsConnection';

export function LayersView() {
  const { api, outputs, selectedOutput, setSelectedOutput, layers, reloadLayers, targetLayer, setTargetLayer } =
    useApp();

  if (!api) return <NeedsConnection />;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4">
      <div className="text-[13px] text-dim bg-elev border border-line rounded-lg px-3 py-2.5 mb-3.5">
        Toque numa camada para defini-la como <b className="text-text">destino</b> — é para onde as estrofes e assets
        da setlist serão enviados.
      </div>

      {/* Output selector */}
      <div className="flex gap-1.5 mb-3.5 flex-wrap">
        {outputs.map((o) => (
          <button
            key={o.index}
            onClick={() => setSelectedOutput(o.index)}
            className={`px-3 py-1.5 rounded-lg text-[13px] border transition-colors ${
              o.index === selectedOutput ? 'text-text bg-accent-dim border-accent' : 'text-dim bg-elev border-line'
            }`}
          >
            {o.name || `Saída ${o.index}`}
          </button>
        ))}
      </div>

      {layers.length === 0 ? (
        <div className="text-faint text-[13px] text-center py-10">Esta saída não tem camadas.</div>
      ) : (
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {layers.map((layer) => (
            <LayerCard
              key={layer.index}
              api={api}
              output={selectedOutput}
              layer={layer}
              isTarget={layer.index === targetLayer}
              onSelectTarget={() => setTargetLayer(layer.index)}
              onChanged={reloadLayers}
            />
          ))}
        </div>
      )}
    </div>
  );
}

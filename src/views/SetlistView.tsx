import { useState } from 'react';
import { useApp, defaultLayerForAsset } from '../state/AppContext';
import { SetlistSidebar } from '../components/SetlistSidebar';
import { AssetContent } from '../components/AssetContent';
import { NeedsConnection } from './NeedsConnection';
import type { Asset } from '../types';

export function SetlistView() {
  const { api, setlist, layerConfig, setTargetLayer } = useApp();
  const [selected, setSelected] = useState<Asset | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!api) return <NeedsConnection />;

  // When selecting an asset, point the target layer at that asset's default
  // layer (asset.data.layer or the type's defaultForTypes).
  const onSelect = (asset: Asset) => {
    setSelected(asset);
    setTargetLayer(defaultLayerForAsset(asset, layerConfig));
    setSidebarOpen(false); // on mobile, close the drawer after picking
  };

  return (
    <div className="flex-1 min-h-0 flex relative">
      <SetlistSidebar
        api={api}
        setlist={setlist}
        selectedGuid={selected?.guid ?? null}
        onSelect={onSelect}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Top bar, mobile only: opens the item list (drawer) */}
        <div className="md:hidden flex items-center gap-2 px-3 py-2 border-b border-line bg-elev">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] text-dim border border-line bg-elev2 flex-shrink-0"
          >
            <span className="text-base leading-none">☰</span>
            {selected ? 'Itens' : 'Ver itens da setlist'}
          </button>
          {selected && (
            <span className="text-[13px] truncate min-w-0">{selected.title || '(sem título)'}</span>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {selected ? (
            <AssetContent asset={selected} />
          ) : (
            <div className="text-faint text-[13px] text-center py-16">
              Selecione um item na barra lateral para ver o conteúdo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

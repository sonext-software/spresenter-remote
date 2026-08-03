import type { SpresenterApi } from '../api/client';
import type { Asset, SpresenterSetlist } from '../types';

interface Props {
  api: SpresenterApi;
  setlist: SpresenterSetlist | null;
  selectedGuid: string | null;
  onSelect: (asset: Asset) => void;
  /** Drawer open (only relevant on mobile; on desktop the bar is always fixed). */
  open: boolean;
  onClose: () => void;
}

function AssetRow({
  api,
  asset,
  selected,
  onSelect,
}: {
  api: SpresenterApi;
  asset: Asset;
  selected: boolean;
  onSelect: (a: Asset) => void;
}) {
  return (
    <button
      onClick={() => onSelect(asset)}
      title={asset.title}
      className={`flex items-center gap-2.5 p-2 rounded-lg w-full text-left mb-0.5 border transition-colors ${
        selected
          ? 'bg-accent-dim border-accent'
          : 'border-transparent hover:bg-elev2'
      }`}
    >
      <img
        className="w-11 h-[26px] rounded object-cover bg-elev2 flex-shrink-0"
        src={api.thumbnailUrl(asset.guid)}
        alt=""
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
        }}
      />
      <div className="min-w-0">
        <div className="text-[13px] truncate">{asset.title || '(sem título)'}</div>
        <div className="text-[10px] text-faint">{asset.type ?? ''}</div>
      </div>
    </button>
  );
}

export function SetlistSidebar({ api, setlist, selectedGuid, onSelect, open, onClose }: Props) {
  const schedules = setlist?.schedules ?? [];
  const orphans = setlist?.assets ?? [];
  const isEmpty = schedules.length === 0 && orphans.length === 0;

  return (
    <>
      {/* Backdrop — mobile only, when the drawer is open */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-20 bg-black/50"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`bg-elev border-r border-line overflow-y-auto p-3
          fixed inset-y-0 left-0 z-30 w-[82%] max-w-[320px]
          transform transition-transform duration-200 ease-out
          md:static md:z-auto md:w-[300px] md:min-w-[260px] md:max-w-none md:translate-x-0
          ${open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between mb-2 md:block">
          <h2 className="text-xs uppercase tracking-wide text-faint">
            {setlist?.title || 'Setlist'}
          </h2>
          <button
            onClick={onClose}
            className="md:hidden -mr-1 p-1 text-dim text-lg leading-none"
            aria-label="Fechar lista"
          >
            ✕
          </button>
        </div>

      {isEmpty && (
        <div className="text-faint text-[13px] text-center py-10">
          Nenhum asset na setlist ativa.
        </div>
      )}

      {schedules.map((sch) => (
        <div key={sch.id}>
          <div className="text-xs font-semibold text-dim mt-3.5 mb-1.5 pb-1 border-b border-line">
            {sch.title || 'Sem nome'}
          </div>
          {(sch.assets ?? []).map((a) => (
            <AssetRow key={a.guid} api={api} asset={a} selected={a.guid === selectedGuid} onSelect={onSelect} />
          ))}
        </div>
      ))}

      {orphans.length > 0 && (
        <div>
          <div className="text-xs font-semibold text-dim mt-3.5 mb-1.5 pb-1 border-b border-line">
            Avulsos
          </div>
          {orphans.map((a) => (
            <AssetRow key={a.guid} api={api} asset={a} selected={a.guid === selectedGuid} onSelect={onSelect} />
          ))}
        </div>
      )}
      </aside>
    </>
  );
}

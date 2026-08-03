import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';
import { SpresenterApi } from '../api/client';
import { Connection, loadConnection, saveConnection } from '../api/connection';
import { useWs, type WsStatus } from '../api/useWs';
import type { ApiInfo, Asset, LayerConfig, LayerSummary, SpresenterSetlist, VirtualOutput, WsMessage } from '../types';

/**
 * Default layer for an asset: the layer stored on the asset (`data.layer`) takes
 * precedence; otherwise the first layer whose `defaultForTypes` includes the
 * type; otherwise the "Conteúdo" layer; otherwise index 1 (or the last
 * available). Mirrors defaultLayerForAssetType from the main app.
 */
export function defaultLayerForAsset(asset: Asset | null, layerConfig: LayerConfig[]): number {
  const saved = asset?.data?.layer;
  if (typeof saved === 'number') return saved;
  const type = asset?.type;
  if (type) {
    const byType = layerConfig.findIndex((l) => l.defaultForTypes?.includes(type));
    if (byType >= 0) return byType;
  }
  const content = layerConfig.findIndex((l) => (l.name ?? '').toLowerCase() === 'conteúdo');
  if (content >= 0) return content;
  return Math.min(1, Math.max(0, layerConfig.length - 1));
}

export function errMsg(e: unknown): string {
  if (axios.isAxiosError(e)) {
    const code = e.response?.data?.error?.code;
    const msg = e.response?.data?.error?.message;
    if (e.response) return `${e.response.status} ${code ?? ''} — ${msg ?? 'erro'}`;
    return 'Não foi possível conectar. Verifique host, porta e se a API externa está habilitada.';
  }
  return String(e);
}

interface AppState {
  connection: Connection;
  saveAndConnect: (c: Connection) => void;
  api: SpresenterApi | null;
  info: ApiInfo | null;
  connError: string | null;
  wsStatus: WsStatus;

  setlist: SpresenterSetlist | null;
  reloadSetlist: () => void;

  outputs: VirtualOutput[];
  selectedOutput: number;
  setSelectedOutput: (n: number) => void;

  layerConfig: LayerConfig[];

  layers: LayerSummary[];
  reloadLayers: () => void;

  /** Target ("live") layer within the selected output. */
  targetLayer: number;
  setTargetLayer: (n: number) => void;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within <AppProvider>');
  return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [connection, setConnection] = useState<Connection>(loadConnection);
  const api = useMemo(
    () => (connection.token ? new SpresenterApi(connection) : null),
    [connection.host, connection.port, connection.token],
  );

  const [info, setInfo] = useState<ApiInfo | null>(null);
  const [connError, setConnError] = useState<string | null>(null);
  const [setlist, setSetlist] = useState<SpresenterSetlist | null>(null);
  const [outputs, setOutputs] = useState<VirtualOutput[]>([]);
  const [selectedOutput, setSelectedOutputState] = useState(0);
  const [layerConfig, setLayerConfig] = useState<LayerConfig[]>([]);
  const [layers, setLayers] = useState<LayerSummary[]>([]);
  const [targetLayer, setTargetLayer] = useState(0);

  const reloadLayers = useCallback(async () => {
    if (!api) return;
    try {
      setLayers(await api.layers(selectedOutput));
    } catch {
      /* keep current layers on a transient error */
    }
  }, [api, selectedOutput]);

  const reloadSetlist = useCallback(async () => {
    if (!api) return;
    try {
      const r = await api.activeSetlist();
      setSetlist(r.active ? r.setlist ?? null : null);
    } catch {
      /* ignore */
    }
  }, [api]);

  const setSelectedOutput = useCallback((n: number) => {
    setSelectedOutputState(n);
    setTargetLayer(0);
  }, []);

  // Initial connection: validates the token, loads outputs and the setlist.
  useEffect(() => {
    if (!api) {
      setInfo(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const i = await api.info();
        if (cancelled) return;
        setInfo(i);
        setConnError(null);
        const [outs, lc] = await Promise.all([api.outputs(), api.layersConfig().catch(() => [])]);
        if (cancelled) return;
        setOutputs(outs);
        setLayerConfig(lc);
        if (outs.length && !outs.some((o) => o.index === selectedOutput)) {
          setSelectedOutputState(outs[0].index);
        }
        await reloadSetlist();
      } catch (e) {
        if (!cancelled) {
          setConnError(errMsg(e));
          setInfo(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  useEffect(() => {
    reloadLayers();
  }, [reloadLayers]);

  const onWsMessage = useCallback(
    (msg: WsMessage) => {
      if (msg.key === 'setlist.updated') {
        reloadSetlist();
        return;
      }
      const m = msg.key.match(/^refresh\.(?:live|state|master)(?:\.go)?\.(\d+)$/);
      if (m && Number(m[1]) === selectedOutput) reloadLayers();
    },
    [reloadSetlist, reloadLayers, selectedOutput],
  );

  const wsStatus = useWs(api ? connection : null, onWsMessage);

  const saveAndConnect = useCallback((conn: Connection) => {
    saveConnection(conn);
    setConnection(conn);
    setConnError(null);
  }, []);

  const value: AppState = {
    connection,
    saveAndConnect,
    api,
    info,
    connError,
    wsStatus,
    setlist,
    reloadSetlist,
    outputs,
    selectedOutput,
    setSelectedOutput,
    layerConfig,
    layers,
    reloadLayers,
    targetLayer,
    setTargetLayer,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

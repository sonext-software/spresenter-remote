// Types mirroring the Spresenter /api/v1 API responses.

export interface Asset {
  guid: string;
  title?: string;
  author?: string;
  type?: string;
  extension?: string;
  data?: any;
}

export interface Schedule {
  id: string;
  title: string;
  assets: Asset[];
}

export interface SpresenterSetlist {
  title?: string;
  id?: string;
  schedules?: Schedule[];
  assets?: Asset[];
}

/** GET /api/v1/setlist */
export interface ActiveSetlistResponse {
  active: boolean;
  setlist?: SpresenterSetlist;
}

export interface VirtualOutput {
  index: number;
  name: string;
  width?: number;
  height?: number;
  disabledLayers: number[];
  defaultBackground: any;
}

export interface LayerState {
  show: boolean;
  opacity: number;
  blend: string;
  transitionMs?: number;
}

export interface LayerSummary {
  index: number;
  name?: string;
  icon?: string;
  state: LayerState | null;
  hasContent: boolean;
}

/** Global layer definition (GET /api/v1/layers). */
export interface LayerConfig {
  index: number;
  name?: string;
  icon?: string;
  isBackground: boolean;
  defaultForTypes: string[];
}

export interface LayerDetail {
  live: { title?: string; asset?: Asset } | null;
  state: LayerState | null;
}

export interface ApiInfo {
  name: string;
  version: string;
  token: { name?: string; scopes: string[] };
}

export interface WsMessage {
  key: string;
  data?: any;
}

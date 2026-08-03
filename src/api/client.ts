import axios, { AxiosInstance } from 'axios';
import { Connection, httpBase } from './connection';
import type { Lyrics } from './music';
import type {
  ActiveSetlistResponse,
  ApiInfo,
  Asset,
  LayerConfig,
  LayerDetail,
  LayerState,
  LayerSummary,
  VirtualOutput,
} from '../types';

// Axios client for the Spresenter API. One instance per connection.
export class SpresenterApi {
  private http: AxiosInstance;
  readonly conn: Connection;

  constructor(conn: Connection) {
    this.conn = conn;
    this.http = axios.create({
      baseURL: httpBase(conn),
      headers: { Authorization: `Bearer ${conn.token}` },
      timeout: 8000,
    });
  }

  info() {
    return this.http.get<ApiInfo>('').then((r) => r.data);
  }

  outputs() {
    return this.http.get<VirtualOutput[]>('/outputs').then((r) => r.data);
  }

  layersConfig() {
    return this.http.get<LayerConfig[]>('/layers').then((r) => r.data);
  }

  layers(output: number) {
    return this.http.get<LayerSummary[]>(`/outputs/${output}/layers`).then((r) => r.data);
  }

  getLayer(output: number, layer: number) {
    return this.http.get<LayerDetail>(`/outputs/${output}/layers/${layer}`).then((r) => r.data);
  }

  setLive(output: number, layer: number, assetGuid: string) {
    return this.http.post(`/outputs/${output}/layers/${layer}`, { assetGuid }).then((r) => r.data);
  }

  // Song verse live — the server builds the presentation + resolves the theme.
  setVerseLive(output: number, layer: number, assetGuid: string, index: number) {
    return this.http
      .post(`/outputs/${output}/layers/${layer}/music`, { assetGuid, index })
      .then((r) => r.data);
  }

  clearLayer(output: number, layer: number) {
    return this.http.delete(`/outputs/${output}/layers/${layer}`).then((r) => r.data);
  }

  patchState(output: number, layer: number, patch: Partial<LayerState>) {
    return this.http
      .patch<LayerState>(`/outputs/${output}/layers/${layer}/state`, patch)
      .then((r) => r.data);
  }

  activeSetlist() {
    return this.http.get<ActiveSetlistResponse>('/setlist').then((r) => r.data);
  }

  assets(params: { type?: string; q?: string } = {}) {
    return this.http.get<Asset[]>('/assets', { params }).then((r) => r.data);
  }

  asset(guid: string) {
    return this.http.get<Asset>(`/assets/${guid}`).then((r) => r.data);
  }

  lyrics(guid: string) {
    return this.http.get<Lyrics>(`/assets/${guid}/lyrics`).then((r) => r.data);
  }

  // Thumbnail URL (static, per asset) with the token in the query (for <img>).
  thumbnailUrl(guid: string): string {
    return `${httpBase(this.conn)}/assets/${guid}/thumbnail?token=${encodeURIComponent(this.conn.token)}`;
  }

  /** Thumbnail of a song verse (the server builds the minimal presentation and
   *  reuses the app's cache). Returns a URL ready for <img>. */
  async renderVerseThumbnail(output: number, assetGuid: string, index: number): Promise<string> {
    const { data } = await this.http.post<{ thumbnail: string }>(`/outputs/${output}/music-thumbnail`, {
      assetGuid,
      index,
    });
    return this.resolveMediaUrl(data.thumbnail);
  }

  private resolveMediaUrl(payload: string): string {
    if (payload.startsWith('data:') || payload.startsWith('http')) return payload;
    // Static relative URL (e.g. /thumbnails/previews/...) — without /api/v1.
    return `http://${this.conn.host}:${this.conn.port}${payload}`;
  }
}

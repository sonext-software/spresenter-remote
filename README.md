# Spresenter Remote

Remote controller for **Spresenter**, built with React + TypeScript + axios on
top of the public [`/api/v1`](../spresenter-api) API. Styled with Tailwind CSS.

From any device on the same network it lets you:

- Browse the **active setlist**'s assets in the sidebar (with thumbnails).
- **Send an asset live** to a layer of an output (select the asset → tap *Send*
  on the target layer). Songs expose their verses individually.
- **Control each output's layers**: visibility, opacity and clear.
- Reflect changes made in the app or by other controllers **in real time**
  (WebSocket).

The UI is responsive: on desktop the setlist item list is a fixed sidebar; on mobile it
becomes a slide-in drawer opened from the top bar.

## Requirements

1. Spresenter running on the network, with **Settings → API → external API
   enabled**.
2. A **token** with the scopes: `outputs:read`, `live:read`, `live:write`,
   `assets:read`, `setlists:read` (and optionally `media:*`, `timer:*`).

Tip: enabling **Settings → Remote** in Spresenter serves this controller
automatically and generates a QR code that embeds the host and token, so the
device connects without typing anything.

## Running

```bash
npm install
npm run dev      # http://localhost:5173
```

On first launch, open the **Connection** tab, enter the **host/IP** of the
machine running Spresenter, the port (5050) and paste the **token**. The
settings are saved in the browser (localStorage). If you opened the app from the
QR code, the host and token are read from the URL and stored automatically.

Production build:

```bash
npm run build    # outputs dist/
npm run preview
```

## Structure

```
src/
  api/
    connection.ts   # host/port/token (localStorage) + URL param parsing
    client.ts       # axios client for the /api/v1 API
    music.ts        # song lyrics/verses helpers
    useWs.ts        # WebSocket hook (automatic reconnection)
  components/
    ConnectionForm.tsx
    SetlistSidebar.tsx # active setlist assets (responsive drawer on mobile)
    AssetContent.tsx   # selected asset preview + send action
    MusicView.tsx      # song verses with per-verse thumbnails
    LayerCard.tsx      # single layer control (send/visible/opacity/clear)
  views/
    SetlistView.tsx    # sidebar + asset content
    LayersView.tsx     # per-output layer grid
    SettingsView.tsx   # connection settings
    NeedsConnection.tsx
  state/
    AppContext.tsx     # connection, setlist, outputs, layers, WS status
  App.tsx              # BrowserRouter + tab navigation
  types.ts
```

## How it works

- Every request goes to `http://<host>:<port>/api/v1` with
  `Authorization: Bearer <token>` (via axios).
- The WebSocket connects to `ws://<host>:<port>/api/v1/ws?token=…` and, when it
  receives `refresh.live.*` / `refresh.state.*` for the selected output, reloads
  the layers; `setlist.updated` reloads the sidebar.
- If the token is revoked while connected, the socket closes with code `4401`
  and the status becomes "token revoked".

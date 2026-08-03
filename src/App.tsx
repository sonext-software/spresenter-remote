import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './state/AppContext';
import { SetlistView } from './views/SetlistView';
import { LayersView } from './views/LayersView';
import { SettingsView } from './views/SettingsView';

const STATUS_LABEL: Record<string, string> = {
  open: 'conectado',
  connecting: 'conectando…',
  closed: 'offline',
  revoked: 'token revogado',
};

function StatusDot() {
  const { connection, wsStatus } = useApp();
  if (!connection.token) return null;
  const color = wsStatus === 'open' ? 'bg-ok' : wsStatus === 'connecting' ? 'bg-warn' : 'bg-live';
  return (
    <div className="flex items-center gap-1.5">
      <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
      <span className="text-xs text-dim">{STATUS_LABEL[wsStatus] ?? wsStatus}</span>
    </div>
  );
}

const NAV = [
  { to: '/setlist', label: 'Setlist' },
  { to: '/layers', label: 'Camadas' },
  { to: '/settings', label: 'Conexão' },
];

function Layout() {
  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center gap-3 px-4 py-2.5 border-b border-line bg-elev">
        <h1 className="text-[15px] font-semibold m-0">Spresenter Remote</h1>
        <div className="flex-1" />
        <StatusDot />
      </header>

      <nav className="flex gap-1 px-4 pt-2 bg-elev">
        {NAV.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `px-3.5 py-1.5 rounded-t-lg text-[13px] border border-b-0 transition-colors ${
                isActive ? 'text-text bg-bg border-line' : 'text-dim border-transparent'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <Routes>
        <Route path="/setlist" element={<SetlistView />} />
        <Route path="/layers" element={<LayersView />} />
        <Route path="/settings" element={<SettingsView />} />
        <Route path="*" element={<Navigate to="/setlist" replace />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AppProvider>
  );
}

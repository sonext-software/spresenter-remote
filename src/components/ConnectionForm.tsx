import { useState } from 'react';
import type { Connection } from '../api/connection';
import type { ApiInfo } from '../types';

interface Props {
  connection: Connection;
  info: ApiInfo | null;
  error: string | null;
  onSave: (conn: Connection) => void;
}

export function ConnectionForm({ connection, info, error, onSave }: Props) {
  const [host, setHost] = useState(connection.host);
  const [port, setPort] = useState(String(connection.port));
  const [token, setToken] = useState(connection.token);

  const submit = () => {
    onSave({ host: host.trim() || 'localhost', port: Number(port) || 5050, token: token.trim() });
  };

  return (
    <div className="max-w-[460px]">
      <h2 className="text-sm font-semibold mb-3">Conexão com o Spresenter</h2>

      {info && !error && (
        <div className="text-[13px] px-3 py-2.5 rounded-lg mb-3 bg-[#14321f] text-ok">
          Conectado como <b>{info.token.name || 'token'}</b>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {info.token.scopes.map((s) => (
              <span key={s} className="text-[10px] bg-elev2 text-dim px-1.5 py-0.5 rounded">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}
      {error && <div className="text-[13px] px-3 py-2.5 rounded-lg mb-3 bg-live-dim text-live">{error}</div>}

      <div className="mb-3.5">
        <label className="block text-xs text-dim mb-1.5">Host / IP</label>
        <input
          value={host}
          onChange={(e) => setHost(e.target.value)}
          placeholder="localhost"
          className="w-full px-3 py-2.5 rounded-lg text-[13px] bg-elev border border-line focus:border-accent outline-none"
        />
        <div className="text-[11px] text-faint mt-1">O IP da máquina onde o Spresenter está aberto.</div>
      </div>

      <div className="mb-3.5">
        <label className="block text-xs text-dim mb-1.5">Porta</label>
        <input
          value={port}
          onChange={(e) => setPort(e.target.value)}
          placeholder="5050"
          className="w-full px-3 py-2.5 rounded-lg text-[13px] bg-elev border border-line focus:border-accent outline-none"
        />
      </div>

      <div className="mb-3.5">
        <label className="block text-xs text-dim mb-1.5">Token</label>
        <input
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="spk_…"
          type="password"
          className="w-full px-3 py-2.5 rounded-lg text-[13px] bg-elev border border-line focus:border-accent outline-none font-mono"
        />
        <div className="text-[11px] text-faint mt-1">
          Crie em Configurações → API no Spresenter. Precisa dos escopos: outputs:read, live:read, live:write, assets:read,
          setlists:read.
        </div>
      </div>

      <button
        onClick={submit}
        className="px-4 py-2.5 rounded-lg text-[13px] bg-accent-dim border border-accent text-[#cfe0ff] hover:bg-accent hover:text-white transition-colors"
      >
        Salvar e conectar
      </button>
    </div>
  );
}

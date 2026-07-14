import { Link } from 'react-router-dom';

export function NeedsConnection() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-6">
      <p className="text-dim text-sm">Conecte-se ao Spresenter para começar.</p>
      <Link
        to="/settings"
        className="px-4 py-2.5 rounded-lg text-[13px] bg-accent-dim border border-accent text-[#cfe0ff] hover:bg-accent hover:text-white transition-colors"
      >
        Ir para Conexão
      </Link>
    </div>
  );
}

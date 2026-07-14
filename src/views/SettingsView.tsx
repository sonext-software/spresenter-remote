import { useApp } from '../state/AppContext';
import { ConnectionForm } from '../components/ConnectionForm';

export function SettingsView() {
  const { connection, info, connError, saveAndConnect } = useApp();
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <ConnectionForm connection={connection} info={info} error={connError} onSave={saveAndConnect} />
    </div>
  );
}

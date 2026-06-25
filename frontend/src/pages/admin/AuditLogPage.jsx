import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import AdminLayout from './AdminLayout';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { PageLoader } from '../../components/ui/Loading';
import { ClipboardList } from 'lucide-react';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

const actionVariants = { created: 'success', updated: 'primary', deleted: 'danger' };

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    api.get('/audit-logs?limit=100')
      .then(res => setLogs(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  if (loading) return <AdminLayout><PageLoader /></AdminLayout>;
  if (error) return <AdminLayout><ErrorState message={error} onRetry={load} /></AdminLayout>;

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-sm text-gray-500 mt-0.5">Admin actions on services and content.</p>
      </div>

      {logs.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No audit events yet" message="Admin actions will appear here." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-700">Action</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Resource</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 hidden md:table-cell">Details</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 hidden lg:table-cell">User</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-right">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map(log => {
                  let payload = null;
                  try { payload = log.payload ? JSON.parse(log.payload) : null; } catch {}
                  return (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors duration-100">
                      <td className="px-4 py-3">
                        <Badge variant={actionVariants[log.action] || 'gray'}>
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-700">{log.model_type}</div>
                        {log.model_id && <div className="text-xs text-gray-400">#{log.model_id}</div>}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden md:table-cell">
                        {payload?.title || payload?.name || '—'}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <div className="text-gray-700">{log.user_name || 'System'}</div>
                        <div className="text-xs text-gray-400">{log.user_email || ''}</div>
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400 text-xs whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

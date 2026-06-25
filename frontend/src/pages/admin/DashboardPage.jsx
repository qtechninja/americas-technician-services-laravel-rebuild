import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Wrench, TrendingUp, ClipboardList, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import AdminLayout from './AdminLayout';
import { PageLoader } from '../../components/ui/Loading';
import ErrorState from '../../components/ui/ErrorState';

function StatCard({ label, value, icon: Icon, color, to }) {
  const content = (
    <div className={`card hover:shadow-md transition-all duration-200 ${to ? 'cursor-pointer' : ''}`}>
      <div className="card-body">
        <div className="flex items-center justify-between mb-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          {to && <ArrowRight className="w-4 h-4 text-gray-300" />}
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-0.5">{value}</div>
        <div className="text-sm text-gray-500">{label}</div>
      </div>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    Promise.all([
      api.get('/leads/stats'),
      api.get('/services'),
      api.get('/audit-logs?limit=8'),
    ])
      .then(([statsRes, svcRes, logsRes]) => {
        setData({ stats: statsRes.data, serviceCount: svcRes.data.length });
        setAuditLogs(logsRes.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  if (loading) return <AdminLayout><PageLoader /></AdminLayout>;
  if (error) return <AdminLayout><ErrorState message={error} onRetry={load} /></AdminLayout>;

  const actionLabels = { created: 'Created', updated: 'Updated', deleted: 'Deleted' };
  const actionColors = {
    created: 'badge-success',
    updated: 'badge-primary',
    deleted: 'badge-danger',
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Overview of your services and leads activity.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Leads"
          value={data.stats.total}
          icon={Users}
          color="bg-primary-600"
          to="/admin/leads"
        />
        <StatCard
          label="Leads This Week"
          value={data.stats.thisWeek}
          icon={TrendingUp}
          color="bg-emerald-500"
          to="/admin/leads"
        />
        <StatCard
          label="Active Services"
          value={data.serviceCount}
          icon={Wrench}
          color="bg-violet-500"
          to="/admin/services"
        />
        <StatCard
          label="Recent Actions"
          value={auditLogs.length}
          icon={ClipboardList}
          color="bg-amber-500"
          to="/admin/audit"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top services by leads */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Top Services by Leads</h2>
              <Link to="/admin/leads" className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                View all →
              </Link>
            </div>
            {data.stats.byService.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No leads yet</p>
            ) : (
              <ul className="space-y-3">
                {data.stats.byService.map((item, i) => (
                  <li key={item.title} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-400 w-5 text-center">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{item.title}</div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                        <div
                          className="bg-primary-500 h-1.5 rounded-full"
                          style={{ width: `${Math.min(100, (item.count / data.stats.total) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700 tabular-nums">{item.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent audit log */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Recent Activity</h2>
              <Link to="/admin/audit" className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                View all →
              </Link>
            </div>
            {auditLogs.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">No activity yet</p>
            ) : (
              <ul className="space-y-3">
                {auditLogs.slice(0, 6).map(log => (
                  <li key={log.id} className="flex items-center gap-3">
                    <span className={`badge ${actionColors[log.action] || 'badge-primary'} flex-shrink-0`}>
                      {actionLabels[log.action] || log.action}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm text-gray-700 truncate">
                        {log.model_type}
                        {log.payload ? ` — ${JSON.parse(log.payload)?.title || ''}` : ''}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {log.user_name?.split(' ')[0]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

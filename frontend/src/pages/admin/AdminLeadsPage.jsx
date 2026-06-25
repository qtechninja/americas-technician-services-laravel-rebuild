import { useState, useEffect } from 'react';
import { Search, Mail, Phone, Calendar, Tag } from 'lucide-react';
import { api } from '../../lib/api';
import AdminLayout from './AdminLayout';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { PageLoader } from '../../components/ui/Loading';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    api.get('/leads')
      .then(res => setLeads(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const filtered = leads.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.email.toLowerCase().includes(search.toLowerCase()) ||
    (l.service_title || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <AdminLayout><PageLoader /></AdminLayout>;
  if (error) return <AdminLayout><ErrorState message={error} onRetry={load} /></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contact Leads</h1>
          <p className="text-sm text-gray-500 mt-0.5">{leads.length} total submissions</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          className="input-field pl-9"
          placeholder="Search by name, email, or service…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No leads found" message={search ? 'Try a different search term.' : 'No contact submissions yet.'} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-700">Contact</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 hidden md:table-cell">Service</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 hidden lg:table-cell">Date</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(lead => (
                  <tr key={lead.id} className="hover:bg-gray-50 transition-colors duration-100">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{lead.name}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{lead.email}</div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {lead.service_title
                        ? <span className="badge-primary badge">{lead.service_title}</span>
                        : <span className="text-gray-400 text-xs">—</span>
                      }
                    </td>
                    <td className="px-4 py-3 text-gray-500 hidden lg:table-cell">
                      {formatDate(lead.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelected(lead)}
                        className="text-xs text-primary-600 font-medium hover:text-primary-700 transition-colors duration-150"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lead detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Lead Details" size="md">
        {selected && (
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">Name</div>
                <div className="text-sm font-semibold text-gray-900">{selected.name}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">Submitted</div>
                <div className="text-sm text-gray-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  {formatDate(selected.created_at)}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-gray-500 mb-1">Email</div>
              <div className="text-sm text-gray-700 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gray-400" />
                <a href={`mailto:${selected.email}`} className="text-primary-600 hover:underline">{selected.email}</a>
              </div>
            </div>

            {selected.phone && (
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">Phone</div>
                <div className="text-sm text-gray-700 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  {selected.phone}
                </div>
              </div>
            )}

            {selected.service_title && (
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">Service of Interest</div>
                <div className="text-sm text-gray-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-gray-400" />
                  {selected.service_title}
                </div>
              </div>
            )}

            <div>
              <div className="text-xs font-medium text-gray-500 mb-2">Message</div>
              <div className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 leading-relaxed border border-gray-100">
                {selected.message}
              </div>
            </div>

            <div className="pt-2">
              <a href={`mailto:${selected.email}?subject=Re: Your Inquiry — Americas Technician Services`} className="btn-primary">
                <Mail className="w-4 h-4 mr-2" />
                Reply via Email
              </a>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}

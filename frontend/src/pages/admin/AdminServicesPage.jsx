import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Search } from 'lucide-react';
import { api } from '../../lib/api';
import AdminLayout from './AdminLayout';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { PageLoader, LoadingSpinner } from '../../components/ui/Loading';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { useToast } from '../../components/ui/Toast';

const ICON_OPTIONS = [
  'monitor', 'headphones', 'server', 'network', 'wifi', 'shield',
  'shield-check', 'cloud', 'mail', 'printer', 'package', 'graduation-cap', 'wrench',
];

function ServiceForm({ initial, categories, onSave, onClose }) {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    title: initial?.title || '',
    category_id: initial?.category_id || '',
    description: initial?.description || '',
    icon: initial?.icon || 'wrench',
    is_active: initial?.is_active !== undefined ? Boolean(initial.is_active) : true,
    sort_order: initial?.sort_order || 0,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(field) {
    return (e) => {
      const val = e.target.type === 'checkbox' ? e.target.checked
        : e.target.type === 'number' ? parseInt(e.target.value) || 0
        : e.target.value;
      setForm(f => ({ ...f, [field]: val }));
      if (errors[field]) setErrors(errs => { const n = { ...errs }; delete n[field]; return n; });
    };
  }

  function validate() {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.category_id) errs.category_id = 'Category is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    try {
      if (initial) {
        await api.put(`/services/${initial.id}`, form);
        addToast('Service updated successfully');
      } else {
        await api.post('/services', form);
        addToast('Service created successfully');
      }
      onSave();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <Input label="Title *" id="svc-title" value={form.title} onChange={handleChange('title')} error={errors.title} placeholder="e.g. Cloud Backup & Disaster Recovery" />
      <Select label="Category *" id="svc-category" value={form.category_id} onChange={handleChange('category_id')} error={errors.category_id}>
        <option value="">— Select Category —</option>
        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
      <Textarea label="Description *" id="svc-desc" value={form.description} onChange={handleChange('description')} error={errors.description} rows={4} placeholder="Describe the service and its benefits…" />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Icon" id="svc-icon" value={form.icon} onChange={handleChange('icon')}>
          {ICON_OPTIONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
        </Select>
        <Input label="Sort Order" id="svc-sort" type="number" min="0" value={form.sort_order} onChange={handleChange('sort_order')} />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" checked={form.is_active} onChange={handleChange('is_active')} />
        <span className="text-sm font-medium text-gray-700">Active (visible on public site)</span>
      </label>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <LoadingSpinner size="sm" className="mr-2" /> : null}
          {initial ? 'Save Changes' : 'Create Service'}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

export default function AdminServicesPage() {
  const { addToast } = useToast();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function load() {
    setLoading(true);
    setError(null);
    Promise.all([api.get('/services'), api.get('/services/categories')])
      .then(([svcRes, catRes]) => {
        setServices(svcRes.data);
        setCategories(catRes.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/services/${confirmDelete.id}`);
      addToast('Service deleted');
      setConfirmDelete(null);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  const filtered = services.filter(s =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.category_name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <AdminLayout><PageLoader /></AdminLayout>;
  if (error) return <AdminLayout><ErrorState message={error} onRetry={load} /></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-sm text-gray-500 mt-0.5">{services.length} services total</p>
        </div>
        <button onClick={() => { setEditing(null); setModalOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4 mr-2" /> Add Service
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          className="input-field pl-9"
          placeholder="Search services…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No services found" message={search ? 'Try a different search term.' : 'Create your first service.'} action={
          !search && <button onClick={() => { setEditing(null); setModalOpen(true); }} className="btn-primary"><Plus className="w-4 h-4 mr-2" /> Add Service</button>
        } />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-700">Title</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 hidden md:table-cell">Category</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 hidden lg:table-cell">Status</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(svc => (
                  <tr key={svc.id} className="hover:bg-gray-50 transition-colors duration-100">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{svc.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5 line-clamp-1">{svc.description}</div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="badge-primary badge">{svc.category_name}</span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {svc.is_active
                        ? <Badge variant="success"><Eye className="w-3 h-3 mr-1" />Active</Badge>
                        : <Badge variant="gray"><EyeOff className="w-3 h-3 mr-1" />Hidden</Badge>
                      }
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setEditing(svc); setModalOpen(true); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors duration-150"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(svc)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors duration-150"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Service' : 'Add New Service'}
        size="lg"
      >
        <ServiceForm
          initial={editing}
          categories={categories}
          onSave={() => { setModalOpen(false); load(); }}
          onClose={() => setModalOpen(false)}
        />
      </Modal>

      {/* Delete confirm Modal */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Service" size="sm">
        <div className="p-6">
          <p className="text-sm text-gray-600 mb-6">
            Are you sure you want to delete <strong>{confirmDelete?.title}</strong>? This cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={handleDelete} disabled={deleting} className="btn-danger">
              {deleting ? <LoadingSpinner size="sm" className="mr-2" /> : null}
              Delete
            </button>
            <button onClick={() => setConfirmDelete(null)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}

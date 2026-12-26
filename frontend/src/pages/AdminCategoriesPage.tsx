import { useEffect, useState } from 'react';
import { Edit3, Layers, Plus, Power, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import { focusFirstInvalid } from '../lib/validation';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, Textarea, useToast, type Column } from '../components/ui';

interface CategoryRow {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  subcategories_count: number;
  parts_count: number;
}

export function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<CategoryRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<CategoryRow | null>(null);
  const [toggling, setToggling] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<CategoryRow[]>>('/admin/categories-main', {
        params: { search: search.trim() || undefined },
      });
      setRows(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load categories.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 150);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryRow) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description ?? '');
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (saving) return;
    if (name.trim().length < 2) {
      const errs = { name: 'Category name is required (min 2 characters).' };
      setFieldErrors(errs);
      showToast('error', 'Validation Error', focusFirstInvalid(errs) ?? '');
      return;
    }

    setSaving(true);
    setFieldErrors({});
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing.id}`, {
          name: name.trim(),
          description: description.trim() || null,
        });
        showToast('success', 'Category Updated', name.trim());
      } else {
        await api.post('/admin/categories-main', {
          name: name.trim(),
          description: description.trim() || null,
        });
        showToast('success', 'Category Added', name.trim());
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      const msg = extractApiError(err, 'Could not save category.');
      setFieldErrors({ name: msg });
      showToast('error', 'Save Failed', msg);
    } finally {
      setSaving(false);
    }
  };

  const confirmToggle = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      await api.post(`/admin/categories/${toggleTarget.id}/toggle`);
      showToast('info', toggleTarget.is_active ? 'Category Deactivated' : 'Category Activated', toggleTarget.name);
      setToggleTarget(null);
      await load();
    } catch (err) {
      showToast('error', 'Action Failed', extractApiError(err));
    } finally {
      setToggling(false);
    }
  };

  const columns: Column<CategoryRow>[] = [
    { key: 'name', header: 'Category Name', render: (r) => <span className="font-semibold text-[#102A35]">{r.name}</span> },
    { key: 'desc', header: 'Description', render: (r) => <span className="text-xs text-[#5A6B7C]">{r.description || '—'}</span> },
    { key: 'subs', header: 'Subcategories', render: (r) => <Badge variant="neutral">{r.subcategories_count}</Badge> },
    { key: 'parts', header: 'Parts Using', render: (r) => <Badge variant="champagne">{r.parts_count}</Badge> },
    { key: 'status', header: 'Status', render: (r) => <Badge variant={r.is_active ? 'emerald' : 'danger'} dot>{r.is_active ? 'Active' : 'Inactive'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => openEdit(r)} title="Edit category" leftIcon={<Edit3 className="h-3.5 w-3.5" />} />
          <Button variant="ghost" size="sm" onClick={() => setToggleTarget(r)} title={r.is_active ? 'Deactivate' : 'Activate'} leftIcon={<Power className={`h-3.5 w-3.5 ${r.is_active ? 'text-[#B42318]' : 'text-[#147D72]'}`} />} />
        </div>
      ),
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><Layers className="h-5 w-5 text-[#147D72]" />Categories</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Manage dynamic top-level categories loaded across parts and technician requests.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="primary" size="sm" onClick={openCreate} leftIcon={<Plus className="h-3.5 w-3.5" />}>Add Category</Button>
          </div>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          columns={columns}
          data={rows}
          rowKey={(r) => r.id}
          loading={loading}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search categories..."
          emptyTitle="No categories found"
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Category: ${editing.name}` : 'Add Category'} size="sm"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleSave}>{editing ? 'Save Changes' : 'Create Category'}</Button></>}>
        <div className="space-y-3">
          <Input name="name" label="Category Name" required value={name} error={fieldErrors.name} onChange={(e) => { setName(e.target.value); setFieldErrors({}); }} />
          <Textarea name="description" label="Description (Optional)" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </Modal>

      <Modal
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title={toggleTarget?.is_active ? 'Deactivate Category?' : 'Activate Category?'}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setToggleTarget(null)}>Cancel</Button>
            <Button variant={toggleTarget?.is_active ? 'danger' : 'secondary'} isLoading={toggling} onClick={() => void confirmToggle()}>
              Confirm
            </Button>
          </>
        }
      >
        {toggleTarget && (
          <div className="text-xs text-[#243447] space-y-2">
            <p><strong>Category:</strong> {toggleTarget.name}</p>
            <p><strong>Current Status:</strong> {toggleTarget.is_active ? 'Active' : 'Inactive'}</p>
            <p><strong>New Status:</strong> {toggleTarget.is_active ? 'Inactive' : 'Active'}</p>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}

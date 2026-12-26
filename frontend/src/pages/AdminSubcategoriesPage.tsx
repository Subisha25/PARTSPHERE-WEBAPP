import { useEffect, useState } from 'react';
import { Edit3, FolderTree, Plus, Power, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError } from '../lib/utils';
import { focusFirstInvalid } from '../lib/validation';
import type { ApiResponse } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Badge, Button, DataTable, Input, Modal, Textarea, useToast, type Column } from '../components/ui';
import { SearchableSelect } from '../components/ui/SearchableSelect';

interface CategoryOption { id: number; name: string; is_active: boolean }
interface SubcategoryRow {
  id: number;
  parent_id: number;
  parent_name: string | null;
  name: string;
  description: string | null;
  is_active: boolean;
  parts_count: number;
}

export function AdminSubcategoriesPage() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<SubcategoryRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [filterParent, setFilterParent] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SubcategoryRow | null>(null);
  const [parentId, setParentId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<SubcategoryRow | null>(null);
  const [toggling, setToggling] = useState(false);

  const loadCategories = async () => {
    try {
      const res = await api.get<ApiResponse<CategoryOption[]>>('/admin/categories-main');
      setCategories(res.data.data);
    } catch {
      // Ignore
    }
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<ApiResponse<SubcategoryRow[]>>('/admin/subcategories', {
        params: { search: search.trim() || undefined, parent_id: filterParent || undefined },
      });
      setRows(res.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load subcategories.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadCategories(); }, []);
  useEffect(() => {
    const t = window.setTimeout(() => void load(), 150);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterParent]);

  const openCreate = () => {
    setEditing(null);
    setParentId(filterParent || '');
    setName('');
    setDescription('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (sub: SubcategoryRow) => {
    setEditing(sub);
    setParentId(String(sub.parent_id));
    setName(sub.name);
    setDescription(sub.description ?? '');
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (saving) return;
    const errs: Record<string, string> = {};
    if (!parentId) errs.parent_id = 'Select a parent category.';
    if (name.trim().length < 2) errs.name = 'Subcategory name is required.';
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      showToast('error', 'Validation Error', focusFirstInvalid(errs) ?? '');
      return;
    }

    setSaving(true);
    setFieldErrors({});
    try {
      if (editing) {
        await api.put(`/admin/categories/${editing.id}`, {
          parent_id: Number(parentId),
          name: name.trim(),
          description: description.trim() || null,
        });
        showToast('success', 'Subcategory Updated', name.trim());
      } else {
        await api.post('/admin/subcategories', {
          parent_id: Number(parentId),
          name: name.trim(),
          description: description.trim() || null,
        });
        showToast('success', 'Subcategory Added', name.trim());
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      const msg = extractApiError(err, 'Could not save subcategory.');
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
      showToast('info', toggleTarget.is_active ? 'Subcategory Deactivated' : 'Subcategory Activated', toggleTarget.name);
      setToggleTarget(null);
      await load();
    } catch (err) {
      showToast('error', 'Action Failed', extractApiError(err));
    } finally {
      setToggling(false);
    }
  };

  const columns: Column<SubcategoryRow>[] = [
    { key: 'name', header: 'Subcategory Name', render: (r) => <span className="font-semibold text-[#102A35]">{r.name}</span> },
    { key: 'parent', header: 'Parent Category', render: (r) => <Badge variant="neutral">{r.parent_name || '—'}</Badge> },
    { key: 'parts', header: 'Parts Using', render: (r) => <Badge variant="champagne">{r.parts_count}</Badge> },
    { key: 'status', header: 'Status', render: (r) => <Badge variant={r.is_active ? 'emerald' : 'danger'} dot>{r.is_active ? 'Active' : 'Inactive'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => openEdit(r)} title="Edit subcategory" leftIcon={<Edit3 className="h-3.5 w-3.5" />} />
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
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2"><FolderTree className="h-5 w-5 text-[#147D72]" />Subcategories</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">Manage dependent subcategories linked to parent categories.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>Refresh</Button>
            <Button variant="primary" size="sm" onClick={openCreate} leftIcon={<Plus className="h-3.5 w-3.5" />}>Add Subcategory</Button>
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
          searchPlaceholder="Search subcategories..."
          filters={
            <div className="w-56">
              <SearchableSelect
                placeholder="Filter by parent category..."
                value={filterParent}
                options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
                onChange={setFilterParent}
              />
            </div>
          }
          emptyTitle="No subcategories found"
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Subcategory: ${editing.name}` : 'Add Subcategory'} size="sm"
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button variant="secondary" isLoading={saving} onClick={handleSave}>{editing ? 'Save Changes' : 'Create Subcategory'}</Button></>}>
        <div className="space-y-3">
          <SearchableSelect
            name="parent_id"
            label="Parent Category"
            required
            placeholder="Search parent category..."
            value={parentId}
            error={fieldErrors.parent_id}
            options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
            onChange={(val) => { setParentId(val); setFieldErrors((p) => ({ ...p, parent_id: '' })); }}
          />
          <Input name="name" label="Subcategory Name" required value={name} error={fieldErrors.name} onChange={(e) => { setName(e.target.value); setFieldErrors((p) => ({ ...p, name: '' })); }} />
          <Textarea name="description" label="Description (Optional)" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </Modal>

      <Modal
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        title={toggleTarget?.is_active ? 'Deactivate Subcategory?' : 'Activate Subcategory?'}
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
            <p><strong>Subcategory:</strong> {toggleTarget.name}</p>
            <p><strong>Current Status:</strong> {toggleTarget.is_active ? 'Active' : 'Inactive'}</p>
            <p><strong>New Status:</strong> {toggleTarget.is_active ? 'Inactive' : 'Active'}</p>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}

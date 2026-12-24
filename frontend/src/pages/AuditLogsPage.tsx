import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDateTime } from '../lib/utils';
import type { ApiResponse, AuditLogEntry, PaginationMeta } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  Select,
  StatusBadge,
  type Column,
} from '../components/ui';

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = async (targetPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ApiResponse<AuditLogEntry[]>>('/admin/audit-logs', {
        params: {
          page: targetPage,
          per_page: 20,
          search: search.trim() || undefined,
          module: moduleFilter || undefined,
        },
      });
      setLogs(response.data.data);
      setMeta(response.data.meta ?? null);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load audit logs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLogs(page);
    }, 200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, moduleFilter, page]);

  const columns: Column<AuditLogEntry>[] = [
    {
      key: 'created_at',
      header: 'Timestamp',
      render: (row) => (
        <span className="font-mono text-xs text-[#5A6B7C] whitespace-nowrap">
          {formatDateTime(row.created_at)}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-[#102A35]">
          {row.action}
        </span>
      ),
    },
    {
      key: 'module',
      header: 'Module',
      render: (row) => <Badge variant="neutral">{row.module}</Badge>,
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-[#102A35]">
            {row.user_name ?? 'System'}
          </span>
          {row.user_role && (
            <div>
              <StatusBadge status={row.user_role} />
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (row) => (
        <span className="text-xs text-[#243447] max-w-md block">
          {row.description || '—'}
        </span>
      ),
    },
    {
      key: 'ip',
      header: 'IP Address',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#5A6B7C]">
          {row.ip_address || '—'}
        </span>
      ),
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35]">Audit Logs</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              Immutable backend event trail covering authentication, settings, and operational actions.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadLogs(page)}
            isLoading={loading}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          columns={columns}
          data={logs}
          rowKey={(row) => row.id}
          loading={loading}
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search action, description, or actor..."
          filters={
            <div className="w-44">
              <Select
                options={[
                  { value: 'auth', label: 'Authentication' },
                  { value: 'settings', label: 'Settings' },
                  { value: 'technicians', label: 'Technicians' },
                  { value: 'vendors', label: 'Suppliers' },
                  { value: 'inventory', label: 'Inventory' },
                  { value: 'payments', label: 'Payments' },
                ]}
                placeholder="All Modules"
                value={moduleFilter}
                onChange={(e) => {
                  setModuleFilter(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          }
          emptyTitle="No audit logs found"
          emptyDescription="Events matching your search or module filter will appear here."
          pagination={
            meta
              ? {
                  currentPage: meta.current_page,
                  lastPage: meta.last_page,
                  total: meta.total,
                  from: meta.from,
                  to: meta.to,
                  onPageChange: (next) => setPage(next),
                }
              : undefined
          }
        />
      </div>
    </AppLayout>
  );
}

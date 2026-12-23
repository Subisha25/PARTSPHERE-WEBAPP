import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, RefreshCw, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { extractApiError, formatDate } from '../lib/utils';
import type {
  ApiResponse,
  PaginationMeta,
  TechnicianListItem,
  TechnicianSummaryCounts,
} from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  StatusBadge,
  type Column,
} from '../components/ui';

type FilterTab =
  | ''
  | 'PENDING_QUEUE'
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'MORE_INFO_REQUIRED'
  | 'VERIFIED'
  | 'REJECTED'
  | 'SUSPENDED';

export function AdminTechniciansPage({
  defaultFilter = '',
  title = 'Technician Management',
  description = 'Review registered workshops, verify mandatory documents, and control buyer eligibility.',
}: {
  defaultFilter?: FilterTab;
  title?: string;
  description?: string;
}) {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<FilterTab>(defaultFilter);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<TechnicianListItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [summary, setSummary] = useState<TechnicianSummaryCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatusFilter(defaultFilter);
    setPage(1);
  }, [defaultFilter]);

  const loadTechnicians = async (targetPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        statusFilter === 'PENDING_QUEUE' ? '/admin/technicians/pending' : '/admin/technicians';
      const response = await api.get<
        ApiResponse<TechnicianListItem[]> & { summary?: TechnicianSummaryCounts }
      >(endpoint, {
        params: {
          page: targetPage,
          per_page: 15,
          search: search.trim() || undefined,
          status:
            statusFilter && statusFilter !== 'PENDING_QUEUE' ? statusFilter : undefined,
        },
      });
      setRows(response.data.data);
      setMeta(response.data.meta ?? null);
      setSummary(response.data.summary ?? null);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load technicians.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTechnicians(page);
    }, 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, search, page]);

  const pendingQueueCount = summary
    ? summary.PENDING + summary.UNDER_REVIEW + summary.MORE_INFO_REQUIRED
    : 0;

  const tabs: Array<{ key: FilterTab; label: string; count?: number }> = [
    { key: '', label: 'All', count: summary?.ALL },
    { key: 'PENDING_QUEUE', label: 'Pending Queue', count: pendingQueueCount },
    { key: 'VERIFIED', label: 'Verified', count: summary?.VERIFIED },
    { key: 'REJECTED', label: 'Rejected', count: summary?.REJECTED },
    { key: 'SUSPENDED', label: 'Suspended', count: summary?.SUSPENDED },
  ];

  const columns: Column<TechnicianListItem>[] = [
    {
      key: 'workshop',
      header: 'Technician & Workshop',
      render: (row) => (
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#102A35] truncate">{row.workshop_name}</p>
          <p className="text-xs text-[#5A6B7C] truncate">
            {row.name} • <span className="font-mono">{row.mobile}</span>
          </p>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (row) => (
        <div className="text-xs text-[#243447]">
          <p>{row.city}, {row.state}</p>
          <p className="text-[11px] font-mono text-[#8292A1]">{row.pincode}</p>
        </div>
      ),
    },
    {
      key: 'docs',
      header: 'Documents',
      render: (row) => (
        <div className="flex flex-col gap-1">
          <Badge
            variant={
              row.documents_uploaded_count >= row.documents_required_count
                ? 'emerald'
                : 'champagne'
            }
          >
            {row.documents_uploaded_count}/{row.documents_required_count} uploaded
          </Badge>
          <span className="text-[10px] text-[#5A6B7C]">
            {row.documents_approved_count} approved
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.verification_status} />,
    },
    {
      key: 'created_at',
      header: 'Registered',
      render: (row) => (
        <span className="font-mono text-xs text-[#5A6B7C] whitespace-nowrap">
          {formatDate(row.created_at)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/admin/technicians/${row.id}`);
          }}
          leftIcon={<Eye className="h-3.5 w-3.5" />}
        >
          Review
        </Button>
      ),
    },
  ];

  return (
    <AppLayout badges={{ pending_verifications: pendingQueueCount }}>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35] flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#147D72]" />
              {title}
            </h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">{description}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadTechnicians(page)}
            isLoading={loading}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh
          </Button>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#102A35] text-white border-[#102A35]'
                    : 'bg-white text-[#243447] border-[#E2EAE6] hover:border-[#147D72]/40'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                      active ? 'bg-[#35B7A1] text-[#102A35]' : 'bg-[#F4F7F5] text-[#5A6B7C]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <DataTable
          columns={columns}
          data={rows}
          rowKey={(row) => row.id}
          loading={loading}
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search workshop, name, mobile, email, city..."
          onRowClick={(row) => navigate(`/admin/technicians/${row.id}`)}
          emptyTitle="No technicians found"
          emptyDescription="No registered technicians match the selected status tab or search term."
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

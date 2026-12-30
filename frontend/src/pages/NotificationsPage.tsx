import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ChevronRight, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { cn, extractApiError, formatDateTime, formatStatusLabel } from '../lib/utils';
import type { ApiResponse, AppNotification } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  useToast,
} from '../components/ui';

type FilterTab = 'ALL' | 'UNREAD' | 'READ';

export function NotificationsPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>('ALL');

  const loadNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<ApiResponse<AppNotification[]>>('/notifications');
      setItems(response.data.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load notifications.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadNotifications();
  }, []);

  const resolveNotificationTarget = (n: AppNotification): string => {
    const rawUrl = n.action_url || '';
    const ev = n.event_type || '';
    if (user?.role === 'SUPER_ADMIN') {
      if (ev.includes('SUPPLIER') || ev.includes('VENDOR') || rawUrl.includes('/vendor') || rawUrl.includes('/supplier')) {
        return '/admin/supplier-verifications';
      }
      if (ev.includes('TECHNICIAN') || rawUrl.includes('/technician')) {
        return '/admin/technician-verifications';
      }
      if (ev.includes('ORDER') || ev.includes('DISPATCH') || ev.includes('DELIVERY')) {
        return rawUrl.startsWith('/admin/orders/') ? rawUrl : '/admin/orders';
      }
      if (ev.includes('PARTS_REQUEST') || ev.includes('QUOTATION')) {
        return rawUrl.startsWith('/admin/parts-requests') ? rawUrl : '/admin/parts-requests';
      }
      return rawUrl || '/admin/dashboard';
    }
    return rawUrl || '/technician/dashboard';
  };

  const markRead = async (id: number, silent = false) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, read_at: new Date().toISOString() } : item,
        ),
      );
      await refreshUser();
    } catch (err) {
      if (!silent) showToast('error', 'Update failed', extractApiError(err));
    }
  };

  const handleOpen = async (item: AppNotification) => {
    if (!item.read_at) {
      await markRead(item.id, true);
    }
    navigate(resolveNotificationTarget(item));
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setItems((prev) =>
        prev.map((item) => ({ ...item, read_at: item.read_at ?? new Date().toISOString() })),
      );
      await refreshUser();
      showToast('success', 'All caught up', 'All notifications marked as read.');
    } catch (err) {
      showToast('error', 'Update failed', extractApiError(err));
    }
  };

  const unreadItems = items.filter((n) => !n.read_at);
  const readItems = items.filter((n) => Boolean(n.read_at));
  const unreadCount = unreadItems.length;

  const renderRow = (item: AppNotification) => (
    <li
      key={item.id}
      className={cn(
        'px-3.5 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 transition-colors',
        !item.read_at ? 'bg-[#E8F4F2]/45 hover:bg-[#E8F4F2]/70' : 'bg-white hover:bg-[#F4F7F5]/60',
      )}
    >
      <button
        type="button"
        onClick={() => void handleOpen(item)}
        className="min-w-0 flex-1 text-left flex items-start justify-between gap-2.5 cursor-pointer"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {!item.read_at && (
              <span className="h-2 w-2 rounded-full bg-[#147D72] shrink-0" />
            )}
            <p className="text-sm font-semibold text-[#102A35] break-words">{item.title}</p>
            <Badge variant={item.read_at ? 'neutral' : 'info'}>{formatStatusLabel(item.event_type)}</Badge>
          </div>
          <p className="text-xs text-[#5A6B7C] mt-1 break-words">{item.message}</p>
          <p className="text-[11px] text-[#8292A1] mt-1 font-mono">
            {formatDateTime(item.created_at)}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-[#8292A1] shrink-0 mt-1 sm:hidden" />
      </button>

      {!item.read_at && (
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              void markRead(item.id);
            }}
          >
            Mark read
          </Button>
        </div>
      )}
    </li>
  );

  return (
    <AppLayout badges={{ unread_notifications: unreadCount }}>
      <div className="space-y-4 sm:space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#102A35]">Notifications</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              In-app event alerts for verifications, requests, quotations, payments, and dispatches.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={loadNotifications}
              isLoading={loading}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Refresh
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={markAllRead}
                leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
              >
                Mark all read
              </Button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { key: 'ALL', label: 'All', count: items.length },
              { key: 'UNREAD', label: 'Unread', count: unreadItems.length },
              { key: 'READ', label: 'Read', count: readItems.length },
            ] as Array<{ key: FilterTab; label: string; count: number }>
          ).map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors shrink-0 cursor-pointer',
                  active
                    ? 'bg-[#102A35] text-white border-[#102A35]'
                    : 'bg-white text-[#5A6B7C] border-[#E2EAE6] hover:border-[#147D72]/50',
                )}
              >
                <span>{t.label}</span>
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded-full text-[10px] leading-none tabular-nums',
                    active ? 'bg-[#147D72] text-white' : 'bg-[#F4F7F5] text-[#5A6B7C]',
                  )}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <Card>
            <CardContent className="p-4 sm:p-6 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-14 rounded-lg bg-[#E2EAE6]/60 animate-pulse" />
              ))}
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="p-8 sm:p-10">
              <EmptyState
                icon={<Bell className="h-5 w-5" />}
                title="No notifications"
                description="You're all caught up. Workflow alerts will appear here in real time."
              />
            </CardContent>
          </Card>
        ) : filter === 'UNREAD' ? (
          <Card>
            <CardContent className="p-0">
              {unreadItems.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5A6B7C]">No unread notifications.</div>
              ) : (
                <ul className="divide-y divide-[#E2EAE6]/80">{unreadItems.map(renderRow)}</ul>
              )}
            </CardContent>
          </Card>
        ) : filter === 'READ' ? (
          <Card>
            <CardContent className="p-0">
              {readItems.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#5A6B7C]">No read notifications yet.</div>
              ) : (
                <ul className="divide-y divide-[#E2EAE6]/80">{readItems.map(renderRow)}</ul>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {unreadItems.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#147D72] px-1">
                  Unread ({unreadItems.length})
                </p>
                <Card>
                  <CardContent className="p-0">
                    <ul className="divide-y divide-[#E2EAE6]/80">{unreadItems.map(renderRow)}</ul>
                  </CardContent>
                </Card>
              </div>
            )}
            {readItems.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A6B7C] px-1">
                  Earlier / Read ({readItems.length})
                </p>
                <Card>
                  <CardContent className="p-0">
                    <ul className="divide-y divide-[#E2EAE6]/80">{readItems.map(renderRow)}</ul>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

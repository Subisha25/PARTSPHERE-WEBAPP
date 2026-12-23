import { useEffect, useState } from 'react';
import { Bell, CheckCheck, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { extractApiError, formatDateTime } from '../lib/utils';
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

export function NotificationsPage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const markRead = async (id: number) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, read_at: new Date().toISOString() } : item,
        ),
      );
      await refreshUser();
    } catch (err) {
      showToast('error', 'Update failed', extractApiError(err));
    }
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

  const unreadCount = items.filter((n) => !n.read_at).length;

  return (
    <AppLayout badges={{ unread_notifications: unreadCount }}>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#102A35]">Notifications</h1>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              In-app event alerts for verifications, requests, quotations, payments, and dispatches.
            </p>
          </div>
          <div className="flex items-center gap-2">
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

        {error && <Alert variant="danger">{error}</Alert>}

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-14 rounded-lg bg-[#E2EAE6]/60 animate-pulse" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="p-10">
                <EmptyState
                  icon={<Bell className="h-5 w-5" />}
                  title="No notifications"
                  description="You're all caught up. Workflow alerts will appear here in real time."
                />
              </div>
            ) : (
              <ul className="divide-y divide-[#E2EAE6]/80">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                      !item.read_at ? 'bg-[#E8F4F2]/40' : 'bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {!item.read_at && (
                          <span className="h-2 w-2 rounded-full bg-[#147D72] shrink-0" />
                        )}
                        <p className="text-sm font-semibold text-[#102A35]">{item.title}</p>
                        <Badge variant="neutral">{item.event_type}</Badge>
                      </div>
                      <p className="text-xs text-[#5A6B7C] mt-1">{item.message}</p>
                      <p className="text-[11px] text-[#8292A1] mt-1 font-mono">
                        {formatDateTime(item.created_at)}
                      </p>
                    </div>
                    {!item.read_at && (
                      <Button variant="outline" size="sm" onClick={() => markRead(item.id)}>
                        Mark read
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Maximize2, MessageCircle, Minus, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import type { ApiResponse } from '../../types';
import type { ChatUnreadSummary } from '../../types/chat';
import { ChatWorkspace } from './ChatWorkspace';

/**
 * Floating bottom-right communication widget available across all authenticated pages.
 * Provides Direct & Group quick tabs, unread badge, minimize, close, and expand-to-full-page.
 */
export function FloatingChatWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [tab, setTab] = useState<'DIRECT' | 'GROUP'>('DIRECT');
  const [unread, setUnread] = useState<ChatUnreadSummary>({
    total_unread: 0,
    direct_unread: 0,
    group_unread: 0,
  });

  const isAdmin = user?.role === 'SUPER_ADMIN';
  const onChatFullPage = location.pathname.includes('/chat/');

  const refreshUnread = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get<ApiResponse<ChatUnreadSummary>>('/chat/unread-summary');
      setUnread(res.data.data);
    } catch {
      // Ignore transient poll errors
    }
  }, [user]);

  useEffect(() => {
    void refreshUnread();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshUnread();
      }
    }, 10000);
    return () => window.clearInterval(timer);
  }, [refreshUnread]);

  if (!user || onChatFullPage) return null;

  const fullPageUrl = isAdmin
    ? tab === 'GROUP' ? '/admin/chat/group' : '/admin/chat/direct'
    : tab === 'GROUP' ? '/technician/chat/group' : '/technician/chat/direct';

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
      {open && !minimized && (
        <div className="pointer-events-auto w-[calc(100vw-1.5rem)] sm:w-[420px] h-[min(640px,calc(100dvh-5.5rem))] max-h-[calc(100dvh-5.5rem)] rounded-2xl border border-[#CBD8D2] bg-white shadow-[0_20px_50px_-14px_rgba(16,42,53,0.38)] flex flex-col overflow-hidden animate-fade-in">
          {/* Widget Header */}
          <div className="bg-[#102A35] text-white px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTab('DIRECT')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  tab === 'DIRECT' ? 'bg-[#147D72] text-white' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <MessageCircle className="h-3 w-3" />
                Direct
                {unread.direct_unread > 0 && (
                  <span className="px-1 rounded-full bg-[#D9B77E] text-[#102A35] text-[9px] font-bold">
                    {unread.direct_unread}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab('GROUP')}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  tab === 'GROUP' ? 'bg-[#147D72] text-white' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <Users className="h-3 w-3" />
                Group
                {unread.group_unread > 0 && (
                  <span className="px-1 rounded-full bg-[#D9B77E] text-[#102A35] text-[9px] font-bold">
                    {unread.group_unread}
                  </span>
                )}
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => { setOpen(false); navigate(fullPageUrl); }}
                title="Expand to full page"
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setMinimized(true)}
                title="Minimize"
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => { setOpen(false); setMinimized(false); }}
                title="Close"
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <ChatWorkspace mode={tab} compact onUnreadChanged={refreshUnread} />
          </div>
        </div>
      )}

      {/* Floating Launcher / Minimized Pill */}
      <button
        type="button"
        onClick={() => {
          if (open && minimized) {
            setMinimized(false);
          } else {
            setOpen((v) => !v);
            setMinimized(false);
          }
        }}
        aria-label="Open VRepair Communication"
        className="pointer-events-auto relative h-13 w-13 rounded-full bg-[#102A35] hover:bg-[#147D72] text-white border-2 border-[#35B7A1]/70 shadow-[0_10px_28px_-6px_rgba(16,42,53,0.45)] flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
      >
        {open && !minimized ? (
          <X className="h-5 w-5" />
        ) : (
          <MessageCircle className="h-5.5 w-5.5" />
        )}
        {unread.total_unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#D9B77E] text-[#102A35] text-[10px] font-bold flex items-center justify-center shadow">
            {unread.total_unread > 99 ? '99+' : unread.total_unread}
          </span>
        )}
      </button>
    </div>
  );
}

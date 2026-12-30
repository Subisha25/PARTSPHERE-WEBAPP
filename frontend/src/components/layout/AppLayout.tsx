import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  KeyRound,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Search,
  ShieldCheck,
  Store,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_NAVIGATION, TECHNICIAN_NAVIGATION, type NavItem } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { cn, formatDateTime, formatStatusLabel } from '../../lib/utils';
import type { ApiResponse, AppNotification } from '../../types';
import { BrandLogo } from './BrandLogo';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { FloatingChatWidget } from '../chat/FloatingChatWidget';

export interface SidebarBadges {
  pending_verifications?: number;
  pending_parts_requests?: number;
  pending_payments?: number;
  unread_notifications?: number;
}

const SIDEBAR_SCROLL_KEY = 'partsphere_sidebar_scroll_top';
const SIDEBAR_OPEN_KEY = 'partsphere_sidebar_open_groups';

export function AppLayout({
  children,
  badges,
}: {
  children: ReactNode;
  badges?: SidebarBadges;
}) {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(SIDEBAR_OPEN_KEY) || '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(user?.unread_notifications_count ?? 0);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const navScrollRef = useRef<HTMLElement>(null);

  const profilePath = user?.role === 'SUPER_ADMIN' ? '/admin/profile' : '/technician/profile';
  const isTech = user?.role === 'TECHNICIAN';
  const isAdmin = user?.role === 'SUPER_ADMIN';
  const isMobileApp = isTech || isAdmin;
  const isChatRoute = location.pathname.includes('/chat');
  const isMobileChatRoute = isMobileApp && isChatRoute;
  const isAdminManageActive =
    isAdmin &&
    [
      '/admin/manage',
      '/admin/technicians',
      '/admin/technician-verifications',
      '/admin/suppliers',
      '/admin/supplier-verifications',
      '/admin/categories',
      '/admin/sphere-parts',
      '/admin/parts',
      '/admin/stock',
      '/admin/parts-requests',
      '/admin/orders',
      '/admin/reports',
      '/admin/settings',
      '/admin/audit-logs',
      '/admin/quotations',
      '/admin/invoices',
      '/admin/payments',
    ].some((prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`));
  const mobileTitle = location.pathname.includes('/chat/group')
    ? 'Group Chat'
    : location.pathname.includes('/chat')
      ? 'Chat'
      : location.pathname.startsWith('/admin/manage')
        ? 'Manage'
        : location.pathname.includes('/notifications')
          ? 'Alerts'
          : location.pathname.includes('/profile')
            ? 'Profile'
            : location.pathname.includes('/orders')
              ? 'Orders'
              : location.pathname.includes('/quotations')
                ? 'Quotations'
                : location.pathname.includes('/parts-requests')
                  ? 'Requests'
                  : location.pathname.includes('/technician-verification') || location.pathname.includes('/technicians')
                    ? 'Technicians'
                    : location.pathname.includes('/supplier')
                      ? 'Suppliers'
                      : location.pathname.includes('/categories')
                        ? 'Categories'
                        : location.pathname.includes('/sphere-parts') || location.pathname.includes('/parts')
                            ? 'Parts Catalogue'
                            : location.pathname.includes('/stock')
                              ? 'Stock'
                              : location.pathname.includes('/reports')
                                ? 'Reports'
                                : location.pathname.includes('/settings')
                                  ? 'Settings'
                                  : location.pathname.includes('/audit-logs')
                                    ? 'Audit Logs'
                                    : 'Home';

  // Restore sidebar scroll position cleanly on mount & keep it unchanged across route transitions
  useEffect(() => {
    const el = navScrollRef.current;
    if (!el) return;
    const saved = Number(sessionStorage.getItem(SIDEBAR_SCROLL_KEY) || '0');
    if (saved > 0) {
      el.scrollTop = saved;
    }
  }, []);

  useEffect(() => {
    setUnreadCount(badges?.unread_notifications ?? user?.unread_notifications_count ?? 0);
  }, [badges?.unread_notifications, user?.unread_notifications_count]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    let active = true;
    let url: string | null = null;
    if (!user?.has_profile_photo) {
      setAvatarUrl(null);
      return;
    }
    api.get<Blob>('/profile/photo', { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        url = URL.createObjectURL(res.data);
        setAvatarUrl(url);
      })
      .catch(() => {
        if (active) setAvatarUrl(null);
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [user?.has_profile_photo, user?.id]);

  const loadNotifications = async () => {
    setLoadingNotifs(true);
    try {
      const res = await api.get<ApiResponse<AppNotification[]>>('/notifications', { params: { per_page: 25 } });
      setNotifications(res.data.data);
      const unread = res.data.data.filter((n) => !n.read_at).length;
      setUnreadCount(unread);
      updateUser({ unread_notifications_count: unread });
    } catch {
      // Keep current list on transient error
    } finally {
      setLoadingNotifs(false);
    }
  };

  const handleToggleBell = () => {
    const next = !bellOpen;
    setBellOpen(next);
    if (next) void loadNotifications();
  };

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
        return '/admin/orders';
      }
      if (ev.includes('PARTS_REQUEST')) {
        return '/admin/parts-requests';
      }
      return rawUrl || '/admin/dashboard';
    }
    return rawUrl || '/technician/dashboard';
  };

  const handleNotificationClick = async (n: AppNotification) => {
    if (!n.read_at) {
      try {
        await api.post(`/notifications/${n.id}/read`);
        setNotifications((prev) =>
          prev.map((row) => (row.id === n.id ? { ...row, read_at: new Date().toISOString() } : row)),
        );
        const nextUnread = Math.max(0, unreadCount - 1);
        setUnreadCount(nextUnread);
        updateUser({ unread_notifications_count: nextUnread });
      } catch {
        // Proceed with navigation even if read call fails
      }
    }
    setBellOpen(false);
    navigate(resolveNotificationTarget(n));
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
      setUnreadCount(0);
      updateUser({ unread_notifications_count: 0 });
    } catch {
      // Ignore
    }
  };

  const getNotifSourceTag = (n: AppNotification): { label: string; isSupplier: boolean; isTech: boolean } | null => {
    const t = `${n.event_type} ${n.title} ${n.message}`.toLowerCase();
    if (t.includes('supplier') || t.includes('vendor')) return { label: 'Supplier', isSupplier: true, isTech: false };
    if (t.includes('technician')) return { label: 'Technician', isSupplier: false, isTech: true };
    return null;
  };

  const initials = (user?.name ?? 'PS')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const navItems: NavItem[] =
    user?.role === 'SUPER_ADMIN' ? ADMIN_NAVIGATION : TECHNICIAN_NAVIGATION;

  const isTargetActive = (targetPath?: string): boolean => {
    if (!targetPath) return false;
    const [base, query] = targetPath.split('?');
    if (location.pathname !== base) return false;
    if (!query) return location.search === '' || location.search === '?';
    const targetParams = new URLSearchParams(query);
    const currentParams = new URLSearchParams(location.search);
    for (const [k, v] of targetParams.entries()) {
      if (currentParams.get(k) !== v) return false;
    }
    return true;
  };

  const isGroupActive = (item: NavItem): boolean =>
    Boolean(item.children?.some((c) => location.pathname === c.path.split('?')[0]));

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        sessionStorage.setItem(SIDEBAR_OPEN_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  // Auto-expand the parent menu matching the current route
  useEffect(() => {
    const activeParent = navItems.find((it) => isGroupActive(it));
    if (activeParent && !openGroups[activeParent.id]) {
      setOpenGroups((prev) => {
        const next = { ...prev, [activeParent.id]: true };
        try {
          sessionStorage.setItem(SIDEBAR_OPEN_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const navQuery = navSearch.trim().toLowerCase();
  const visibleNavItems = navQuery
    ? navItems
        .map((item) => {
          if (!item.children) {
            return item.label.toLowerCase().includes(navQuery) ? item : null;
          }
          const matchedChildren = item.children.filter((c) => c.label.toLowerCase().includes(navQuery));
          if (item.label.toLowerCase().includes(navQuery)) return item;
          if (matchedChildren.length > 0) return { ...item, children: matchedChildren };
          return null;
        })
        .filter((x): x is NavItem => x !== null)
    : navItems;

  const resolvedBadges: SidebarBadges = {
    ...badges,
    unread_notifications: unreadCount,
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
    setConfirmLogout(false);
    navigate('/login', { replace: true });
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#102A35] text-white border-r border-[#183B4A]">
      <div
        className={cn(
          'flex items-center h-16 px-4 border-b border-white/10 shrink-0',
          collapsed && !isMobile ? 'justify-center px-2' : 'justify-between',
        )}
      >
        <BrandLogo inverted compact={collapsed && !isMobile} />
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {(!collapsed || isMobile) && (
        <div className="px-2.5 pt-2.5 shrink-0">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-white/45 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search menu..."
              className="w-full rounded-lg bg-white/8 border border-white/10 pl-8 pr-2.5 py-1.5 text-[11px] text-white placeholder:text-white/45 focus:outline-none focus:border-[#35B7A1]/60"
            />
          </div>
        </div>
      )}

      <nav
        ref={isMobile ? undefined : navScrollRef}
        onScroll={(e) => {
          if (!isMobile) {
            sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(e.currentTarget.scrollTop));
          }
        }}
        className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1 overscroll-contain"
      >
        <ul className="space-y-0.5">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const badgeCount = item.badgeKey ? resolvedBadges[item.badgeKey] ?? 0 : 0;
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const groupActive = isGroupActive(item);
            const isOpen = navQuery ? true : Boolean(openGroups[item.id] ?? groupActive);

            if (!hasChildren && item.path) {
              return (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
                        collapsed && !isMobile && 'justify-center px-2',
                        isActive
                          ? 'bg-[#147D72] text-white shadow-xs'
                          : 'text-[#DCE6EA]/85 hover:bg-white/8 hover:text-white',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {(!collapsed || isMobile) && (
                      <>
                        <span className="truncate flex-1">{item.label}</span>
                        {badgeCount > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#D9B77E] text-[#102A35] leading-none">
                            {badgeCount > 99 ? '99+' : badgeCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            }

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (collapsed && !isMobile && item.children?.[0]) {
                      navigate(item.children[0].path);
                      return;
                    }
                    toggleGroup(item.id);
                  }}
                  title={collapsed && !isMobile ? item.label : undefined}
                  aria-expanded={isOpen}
                  className={cn(
                    'w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 cursor-pointer',
                    collapsed && !isMobile && 'justify-center px-2',
                    groupActive
                      ? 'bg-white/10 text-white'
                      : 'text-[#DCE6EA]/85 hover:bg-white/8 hover:text-white',
                  )}
                >
                  <Icon className={cn('h-4 w-4 shrink-0', groupActive && 'text-[#35B7A1]')} />
                  {(!collapsed || isMobile) && (
                    <>
                      <span className="truncate flex-1 text-left">{item.label}</span>
                      {badgeCount > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#D9B77E] text-[#102A35] leading-none">
                          {badgeCount > 99 ? '99+' : badgeCount}
                        </span>
                      )}
                      <ChevronDown
                        className={cn('h-3.5 w-3.5 text-white/55 transition-transform duration-150', isOpen && 'rotate-180')}
                      />
                    </>
                  )}
                </button>
                {(!collapsed || isMobile) && isOpen && item.children && (
                  <ul className="mt-0.5 ml-4 pl-2.5 border-l border-white/15 space-y-0.5 pb-1">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const active = isTargetActive(child.path);
                      return (
                        <li key={child.path}>
                          <NavLink
                            to={child.path}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors duration-150',
                              active
                                ? 'bg-[#147D72] text-white'
                                : 'text-[#DCE6EA]/75 hover:bg-white/8 hover:text-white',
                            )}
                          >
                            <ChildIcon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{child.label}</span>
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-3 shrink-0">
        {(!collapsed || isMobile) && user && (
          <div className="flex items-center gap-2.5 px-2 py-2 mb-2 rounded-lg bg-white/6">
            <div className="h-8 w-8 rounded-full bg-[#147D72] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-[#35B7A1] truncate">
                {formatStatusLabel(user.role)}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setConfirmLogout(true)}
          className={cn(
            'w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#DCE6EA]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer',
            collapsed && !isMobile && 'justify-center px-2',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        'min-h-screen flex bg-[#F4F7F5]',
        isChatRoute && 'min-h-0 h-screen h-[100dvh] overflow-hidden',
      )}
    >
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200 z-30',
          collapsed ? 'w-[72px]' : 'w-[264px]',
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#102A35]/55 backdrop-blur-[1px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="w-[272px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div
        className={cn(
          'flex-1 min-w-0 flex flex-col',
          isChatRoute
            ? 'min-h-0 h-screen h-[100dvh] overflow-hidden'
            : isMobileApp && 'max-md:h-screen max-md:h-[100dvh] max-md:overflow-hidden',
        )}
      >
        <header
          className={cn(
            'sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E2EAE6] px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0',
            isMobileApp ? 'h-14 md:h-16 pt-[env(safe-area-inset-top)]' : 'h-16',
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger menu kept for tablet (md..lg); mobile (< md) uses dedicated app shell + bottom nav */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className={cn(
                'lg:hidden p-2 rounded-lg text-[#243447] hover:bg-[#F4F7F5] cursor-pointer',
                isMobileApp && 'hidden md:inline-flex',
              )}
            >
              <Menu className="h-5 w-5" />
            </button>
            {/* Compact Mobile App Header for both Technician and Super Admin */}
            {isMobileApp && (
              <div className="flex md:hidden items-center gap-2.5 min-w-0">
                <BrandLogo compact />
                <span className="text-sm font-bold text-[#102A35] truncate">{mobileTitle}</span>
              </div>
            )}
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#5A6B7C]">
              <ShieldCheck className="h-4 w-4 text-[#147D72]" />
              <span className="font-medium text-[#102A35]">
                {user?.role === 'SUPER_ADMIN'
                  ? 'Super Admin Control Console'
                  : 'Technician Buyer Workspace'}
              </span>
              <span className="text-[#CBD8D2]">•</span>
              <span className="truncate">Verified B2B Supply Platform</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Notification Bell Dropdown Panel — desktop/tablet only (mobile uses dedicated Alerts tab / Home updates to prevent viewport clipping) */}
            <div className="relative hidden md:block" ref={bellRef}>
              <button
                type="button"
                onClick={handleToggleBell}
                aria-label="Notifications"
                aria-expanded={bellOpen}
                className="relative p-2 rounded-lg border border-[#E2EAE6] bg-white text-[#243447] hover:bg-[#F4F7F5] hover:border-[#CBD8D2] transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#147D72] text-white text-[10px] font-semibold flex items-center justify-center">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-[#E2EAE6] bg-white shadow-[0_14px_34px_-8px_rgba(16,42,53,0.22)] z-40 overflow-hidden animate-fade-in">
                  <div className="px-4 py-3 border-b border-[#E2EAE6] flex items-center justify-between bg-[#F4F7F5]/60">
                    <div>
                      <p className="text-xs font-semibold text-[#102A35]">Notifications</p>
                      <p className="text-[10px] text-[#5A6B7C]">{unreadCount} unread</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleMarkAllRead()}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#147D72] hover:underline cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto divide-y divide-[#E2EAE6]/80">
                    {loadingNotifs ? (
                      <p className="px-4 py-8 text-center text-xs text-[#8292A1]">Loading notifications...</p>
                    ) : notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-xs text-[#8292A1]">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => {
                        const tag = getNotifSourceTag(n);
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => void handleNotificationClick(n)}
                            className={cn(
                              'w-full text-left px-4 py-3 hover:bg-[#F4F7F5] transition-colors cursor-pointer',
                              !n.read_at && 'bg-[#E8F4F2]/40',
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {!n.read_at && <span className="h-1.5 w-1.5 rounded-full bg-[#147D72] shrink-0" />}
                                <span className="text-xs font-semibold text-[#102A35]">{n.title}</span>
                                {tag && (
                                  <span
                                    className={cn(
                                      'inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-full',
                                      tag.isSupplier
                                        ? 'bg-[#FBF6EC] text-[#8A611C] border border-[#D9B77E]/60'
                                        : 'bg-[#E8F4F2] text-[#147D72] border border-[#147D72]/25',
                                    )}
                                  >
                                    {tag.isSupplier ? <Store className="h-2.5 w-2.5" /> : <Users className="h-2.5 w-2.5" />}
                                    {tag.label}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="text-[11px] text-[#5A6B7C] mt-1 line-clamp-2">{n.message}</p>
                            <p className="text-[10px] font-mono text-[#8292A1] mt-1">{formatDateTime(n.created_at)}</p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative md:pl-2.5 md:border-l md:border-[#E2EAE6]" ref={menuRef}>
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 768) {
                    navigate(profilePath);
                    return;
                  }
                  setMenuOpen((prev) => !prev);
                }}
                className="flex items-center gap-2.5 rounded-lg p-1 md:px-2 md:py-1 hover:bg-[#F4F7F5] transition-colors cursor-pointer"
                aria-expanded={menuOpen}
                aria-label="Profile"
              >
                <div className="h-8 w-8 rounded-full bg-[#102A35] text-white text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={user?.name} className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-[#102A35]">{user?.name}</p>
                  <p className="text-[10px] text-[#5A6B7C] font-mono">{user?.email}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#8292A1] hidden md:block" />
              </button>

              {menuOpen && (
                <div className="hidden md:block absolute right-0 mt-2 w-60 rounded-xl border border-[#E2EAE6] bg-white shadow-[0_12px_32px_-8px_rgba(16,42,53,0.18)] py-1.5 z-40 animate-fade-in">
                  <div className="px-3.5 py-2 border-b border-[#E2EAE6]">
                    <p className="text-xs font-semibold text-[#102A35] truncate">{user?.name}</p>
                    <p className="text-[11px] font-mono text-[#5A6B7C] truncate">{user?.email}</p>
                    {user?.mobile && <p className="text-[10px] font-mono text-[#8292A1] mt-0.5">{user.mobile}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); navigate(profilePath); }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#243447] hover:bg-[#F4F7F5] cursor-pointer"
                  >
                    <UserCheck className="h-3.5 w-3.5 text-[#147D72]" />
                    My Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMenuOpen(false); navigate(`${profilePath}#change-password`); }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#243447] hover:bg-[#F4F7F5] cursor-pointer"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[#147D72]" />
                    Change Password
                  </button>
                  <div className="border-t border-[#E2EAE6] mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => { setMenuOpen(false); setConfirmLogout(true); }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          className={cn(
            'flex-1 w-full max-w-[1440px] mx-auto',
            isMobileChatRoute || isChatRoute
              ? 'p-0 md:p-4 lg:p-6 min-h-0 flex flex-col overflow-hidden max-md:pb-[calc(4rem+env(safe-area-inset-bottom))]'
              : cn(
                  'p-3.5 sm:p-6 overflow-x-hidden',
                  isMobileApp && 'max-md:overflow-y-auto max-md:pb-[calc(5.25rem+env(safe-area-inset-bottom))]',
                ),
          )}
        >
          {children}
        </main>
      </div>

      {/* Dedicated Mobile 3-Tab App Bottom Navigation (TECHNICIAN ONLY, < 768px) */}
      {isTech && (
        <nav
          aria-label="Technician mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2EAE6] shadow-[0_-6px_24px_-10px_rgba(16,42,53,0.16)] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-3 h-16">
            {[
              { label: 'Home', to: '/technician/dashboard', icon: Home, active: location.pathname === '/technician/dashboard' },
              { label: 'Chat', to: '/technician/chat/direct', icon: MessageCircle, active: location.pathname.includes('/chat') },
              { label: 'Profile', to: '/technician/profile', icon: User, active: location.pathname.includes('/profile') },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                    tab.active ? 'text-[#147D72]' : 'text-[#5A6B7C]',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex items-center justify-center h-7 w-12 rounded-full transition-colors',
                      tab.active && 'bg-[#E8F4F2]',
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>{tab.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}

      {/* Dedicated Mobile 5-Tab App Bottom Navigation (SUPER_ADMIN ONLY, < 768px) */}
      {isAdmin && (
        <nav
          aria-label="Super Admin mobile navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2EAE6] shadow-[0_-6px_24px_-10px_rgba(16,42,53,0.16)] pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5 h-16">
            {[
              { label: 'Home', to: '/admin/dashboard', icon: Home, active: location.pathname === '/admin/dashboard', badge: 0 },
              { label: 'Chat', to: '/admin/chat/direct', icon: MessageCircle, active: location.pathname.includes('/chat'), badge: 0 },
              { label: 'Manage', to: '/admin/manage', icon: LayoutGrid, active: isAdminManageActive, badge: 0 },
              { label: 'Alerts', to: '/admin/notifications', icon: Bell, active: location.pathname.includes('/notifications'), badge: unreadCount },
              { label: 'Profile', to: '/admin/profile', icon: User, active: location.pathname.includes('/profile'), badge: 0 },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={cn(
                    'flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors min-w-0',
                    tab.active ? 'text-[#147D72]' : 'text-[#5A6B7C]',
                  )}
                >
                  <span
                    className={cn(
                      'relative inline-flex items-center justify-center h-7 w-10 rounded-full transition-colors',
                      tab.active && 'bg-[#E8F4F2]',
                    )}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {tab.badge > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-[#147D72] text-white text-[9px] font-bold flex items-center justify-center leading-none">
                        {tab.badge > 99 ? '99+' : tab.badge}
                      </span>
                    )}
                  </span>
                  <span className="truncate max-w-full px-0.5">{tab.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Sign out of VRepair?"
        description="Your current API access token will be revoked immediately on the server."
        confirmLabel="Sign out"
        variant="primary"
        isLoading={loggingOut}
      />

      {/* Floating Bottom-Right Communication Widget (Desktop/Tablet only; hidden on mobile since Chat is a primary bottom tab for both roles) */}
      <div className={cn(isMobileApp && 'hidden md:block')}>
        <FloatingChatWidget />
      </div>
    </div>
  );
}

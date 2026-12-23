import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  LogOut,
  Menu,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { ADMIN_NAVIGATION, TECHNICIAN_NAVIGATION, type NavGroup } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { cn, formatStatusLabel } from '../../lib/utils';
import { BrandLogo } from './BrandLogo';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export interface SidebarBadges {
  pending_verifications?: number;
  pending_parts_requests?: number;
  pending_payments?: number;
  unread_notifications?: number;
}

export function AppLayout({
  children,
  badges,
}: {
  children: ReactNode;
  badges?: SidebarBadges;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const profilePath = user?.role === 'SUPER_ADMIN' ? '/admin/profile' : '/technician/profile';

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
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

  const initials = (user?.name ?? 'PS')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const navGroups: NavGroup[] =
    user?.role === 'SUPER_ADMIN' ? ADMIN_NAVIGATION : TECHNICIAN_NAVIGATION;

  const resolvedBadges: SidebarBadges = {
    ...badges,
    unread_notifications:
      badges?.unread_notifications ?? user?.unread_notifications_count ?? 0,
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

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#D9B77E]/80">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const badgeCount = item.badgeKey ? resolvedBadges[item.badgeKey] ?? 0 : 0;
                return (
                  <li key={item.path}>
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
                          {badgeCount > 0 ? (
                            <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#D9B77E] text-[#102A35] leading-none">
                              {badgeCount > 99 ? '99+' : badgeCount}
                            </span>
                          ) : item.phase > 1 ? (
                            <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-white/10 text-white/55 leading-none">
                              P{item.phase}
                            </span>
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3 shrink-0">
        {(!collapsed || isMobile) && user && (
          <div className="flex items-center gap-2.5 px-2 py-2 mb-2 rounded-lg bg-white/6">
            <div className="h-8 w-8 rounded-full bg-[#147D72] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {user.name
                .split(' ')
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase()}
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
    <div className="min-h-screen flex bg-[#F4F7F5]">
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
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2EAE6] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-[#243447] hover:bg-[#F4F7F5] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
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
            <button
              type="button"
              onClick={() => navigate('/notifications')}
              aria-label="Notifications"
              className="relative p-2 rounded-lg border border-[#E2EAE6] bg-white text-[#243447] hover:bg-[#F4F7F5] hover:border-[#CBD8D2] transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {(resolvedBadges.unread_notifications ?? 0) > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#147D72] text-white text-[10px] font-semibold flex items-center justify-center">
                  {resolvedBadges.unread_notifications! > 9
                    ? '9+'
                    : resolvedBadges.unread_notifications}
                </span>
              )}
            </button>
            <div className="relative pl-2.5 border-l border-[#E2EAE6]" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-[#F4F7F5] transition-colors cursor-pointer"
                aria-expanded={menuOpen}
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
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E2EAE6] bg-white shadow-[0_12px_32px_-8px_rgba(16,42,53,0.18)] py-1.5 z-40 animate-fade-in">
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

        {user?.must_change_password && (
          <div className="bg-[#FBF6EC] border-b border-[#D9B77E] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F4E17]">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-[#B5822E]" />
              <span><strong>Action Required:</strong> You are signed in with a temporary password. Please change it now to secure your account.</span>
            </div>
            <button
              type="button"
              onClick={() => navigate(`${profilePath}#change-password`)}
              className="font-semibold text-[#102A35] underline cursor-pointer"
            >
              Change Password →
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Sign out of PARTSPHERE?"
        description="Your current API access token will be revoked immediately on the server."
        confirmLabel="Sign out"
        variant="primary"
        isLoading={loggingOut}
      />
    </div>
  );
}

import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Bell,
  ClipboardList,
  Database,
  FileSpreadsheet,
  FileText,
  FolderTree,
  Layers,
  LayoutDashboard,
  MessageCircle,
  MessageSquare,
  Settings,
  ShoppingCart,
  Store,
  UserCheck,
  Users,
  Warehouse,
  Wrench,
} from 'lucide-react';

export interface NavChildItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

export interface NavItem {
  id: string;
  label: string;
  path?: string;
  icon: LucideIcon;
  badgeKey?: 'pending_verifications' | 'pending_parts_requests' | 'pending_payments' | 'unread_notifications';
  children?: NavChildItem[];
}

export const ADMIN_NAVIGATION: NavItem[] = [
  { id: 'admin-dashboard', label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  {
    id: 'admin-master',
    label: 'Master Management',
    icon: Database,
    children: [
      { label: 'Categories', path: '/admin/categories', icon: Layers },
      { label: 'Subcategories', path: '/admin/subcategories', icon: FolderTree },
      { label: 'Parts Catalogue', path: '/admin/sphere-parts', icon: Wrench },
      { label: 'Suppliers', path: '/admin/suppliers', icon: Store },
      { label: 'Technician Management', path: '/admin/technicians', icon: Users },
    ],
  },
  { id: 'admin-our-spare-parts', label: 'Our Spare Parts', path: '/admin/our-spare-parts', icon: Wrench },
  { id: 'admin-stock', label: 'Stock Management', path: '/admin/stock', icon: Warehouse },
  {
    id: 'admin-requests',
    label: 'Parts Requests',
    path: '/admin/parts-requests',
    icon: ClipboardList,
    badgeKey: 'pending_parts_requests',
  },
  { id: 'admin-orders', label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { id: 'admin-reports', label: 'Reports', path: '/admin/reports', icon: FileSpreadsheet },
  {
    id: 'admin-communication',
    label: 'Communication',
    icon: MessageCircle,
    children: [
      { label: 'Direct Messages', path: '/admin/chat/direct', icon: MessageSquare },
      { label: 'Group Chat', path: '/admin/chat/group', icon: Users },
    ],
  },
  {
    id: 'admin-notifications',
    label: 'Notifications',
    path: '/admin/notifications',
    icon: Bell,
    badgeKey: 'unread_notifications',
  },
  { id: 'admin-audit', label: 'Audit Logs', path: '/admin/audit-logs', icon: Activity },
  { id: 'admin-settings', label: 'Settings', path: '/admin/settings', icon: Settings },
  { id: 'admin-profile', label: 'My Profile', path: '/admin/profile', icon: UserCheck },
];

export const TECHNICIAN_NAVIGATION: NavItem[] = [
  { id: 'tech-dashboard', label: 'Dashboard', path: '/technician/dashboard', icon: LayoutDashboard },
  { id: 'tech-our-spare-parts', label: 'Our Spare Parts', path: '/technician/our-spare-parts', icon: Wrench },
  { id: 'tech-requests', label: 'My Parts Requests', path: '/technician/parts-requests', icon: ClipboardList },
  { id: 'tech-quotations', label: 'My Quotations', path: '/technician/quotations', icon: FileText },
  { id: 'tech-orders', label: 'My Orders', path: '/technician/orders', icon: ShoppingCart },
  {
    id: 'tech-communication',
    label: 'Communication',
    icon: MessageCircle,
    children: [
      { label: 'Direct Messages', path: '/technician/chat/direct', icon: MessageSquare },
      { label: 'Group Chat', path: '/technician/chat/group', icon: Users },
    ],
  },
  {
    id: 'tech-notifications',
    label: 'Notifications',
    path: '/technician/notifications',
    icon: Bell,
    badgeKey: 'unread_notifications',
  },
  { id: 'tech-profile', label: 'My Profile', path: '/technician/profile', icon: UserCheck },
];

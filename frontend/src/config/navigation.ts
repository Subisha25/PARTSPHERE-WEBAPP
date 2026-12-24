import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  AlertTriangle,
  Boxes,
  Building2,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FileText,
  FolderTree,
  Layers,
  LayoutDashboard,
  PackageCheck,
  Palette,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  UserCheck,
  Users,
  Video,
  Warehouse,
  Wrench,
} from 'lucide-react';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  phase: number;
  moduleKey?: string;
  badgeKey?: 'pending_verifications' | 'pending_parts_requests' | 'pending_payments' | 'unread_notifications';
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const ADMIN_NAVIGATION: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Admin Dashboard', path: '/admin/dashboard', icon: LayoutDashboard, phase: 1 },
      { label: 'Reports', path: '/admin/reports', icon: FileSpreadsheet, phase: 1, moduleKey: 'reports' },
    ],
  },
  {
    label: 'Technicians & Suppliers',
    items: [
      { label: 'Technician Management', path: '/admin/technicians', icon: Users, phase: 1, moduleKey: 'technicians' },
      {
        label: 'Technician Verification',
        path: '/admin/technician-verifications',
        icon: UserCheck,
        phase: 1,
        moduleKey: 'technician-verifications',
        badgeKey: 'pending_verifications',
      },
      { label: 'Supplier Management', path: '/admin/suppliers', icon: Store, phase: 1, moduleKey: 'vendors' },
      {
        label: 'Supplier Verification',
        path: '/admin/supplier-verifications',
        icon: ShieldCheck,
        phase: 1,
        moduleKey: 'vendor-verifications',
      },
    ],
  },
  {
    label: 'SPHERE PARTS',
    items: [
      { label: 'Parts Catalogue', path: '/admin/sphere-parts', icon: Wrench, phase: 1, moduleKey: 'parts' },
      { label: 'Categories', path: '/admin/categories', icon: Layers, phase: 1 },
      { label: 'Subcategories', path: '/admin/subcategories', icon: FolderTree, phase: 1 },
    ],
  },
  {
    label: 'Stock Management',
    items: [
      { label: 'Our Stock', path: '/admin/warehouse-inventory', icon: Warehouse, phase: 1, moduleKey: 'warehouse-inventory' },
      { label: 'Supplier Stock', path: '/admin/supplier-stock', icon: Boxes, phase: 1, moduleKey: 'vendor-stock' },
    ],
  },
  {
    label: 'Requests & Orders',
    items: [
      {
        label: 'Parts Requests',
        path: '/admin/parts-requests',
        icon: ClipboardList,
        phase: 1,
        moduleKey: 'parts-requests',
        badgeKey: 'pending_parts_requests',
      },
      { label: 'Orders', path: '/admin/orders', icon: ShoppingCart, phase: 1, moduleKey: 'orders' },
      { label: 'Supplier Procurement', path: '/admin/procurement', icon: Building2, phase: 1, moduleKey: 'procurement' },
      { label: 'Supplier Purchases', path: '/admin/supplier-purchases', icon: Receipt, phase: 1, moduleKey: 'vendor-purchases' },
      { label: 'Invoices', path: '/admin/invoices', icon: FileText, phase: 1, moduleKey: 'invoices' },
    ],
  },
  {
    label: 'Fulfilment & Claims',
    items: [
      { label: 'Packing Evidence', path: '/admin/packing-evidence', icon: Video, phase: 1, moduleKey: 'packing-evidence' },
      { label: 'Courier & Shipments', path: '/admin/shipments', icon: Truck, phase: 1, moduleKey: 'shipments' },
      { label: 'Delivery Evidence', path: '/admin/delivery-evidence', icon: PackageCheck, phase: 1, moduleKey: 'delivery-evidence' },
      { label: 'Dispute Management', path: '/admin/disputes', icon: AlertTriangle, phase: 1, moduleKey: 'disputes' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Audit Logs', path: '/admin/audit-logs', icon: Activity, phase: 1 },
      { label: 'My Profile', path: '/admin/profile', icon: UserCheck, phase: 1 },
      { label: 'Theme Settings', path: '/admin/settings', icon: Palette, phase: 1 },
    ],
  },
];

export const TECHNICIAN_NAVIGATION: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Technician Dashboard', path: '/technician/dashboard', icon: LayoutDashboard, phase: 1 },
      { label: 'My Profile', path: '/technician/profile', icon: UserCheck, phase: 1 },
    ],
  },
  {
    label: 'Verification & Requests',
    items: [
      { label: 'My Verification', path: '/technician/verification', icon: ClipboardCheck, phase: 1, moduleKey: 'technician-verification' },
      { label: 'Parts Requests', path: '/technician/parts-requests', icon: ClipboardList, phase: 1, moduleKey: 'technician-requests' },
    ],
  },
  {
    label: 'Orders & Delivery',
    items: [
      { label: 'My Orders', path: '/technician/orders', icon: ShoppingCart, phase: 1, moduleKey: 'technician-orders' },
      { label: 'Invoices & Payments', path: '/technician/payments', icon: CreditCard, phase: 1, moduleKey: 'technician-payments' },
      { label: 'Deliveries & Unboxing', path: '/technician/deliveries', icon: PackageCheck, phase: 1, moduleKey: 'technician-deliveries' },
      { label: 'Discrepancy Claims', path: '/technician/disputes', icon: AlertTriangle, phase: 1, moduleKey: 'technician-disputes' },
    ],
  },
];

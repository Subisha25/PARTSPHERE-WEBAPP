import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  AlertTriangle,
  Archive,
  BadgeCheck,
  Bell,
  Boxes,
  Building2,
  Car,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  FileText,
  Layers,
  LayoutDashboard,
  Link2,
  PackageCheck,
  Palette,
  Receipt,
  Settings,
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
      {
        label: 'Notifications',
        path: '/notifications',
        icon: Bell,
        phase: 1,
        badgeKey: 'unread_notifications',
      },
    ],
  },
  {
    label: 'Technicians & Vendors',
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
      { label: 'Vendor Management', path: '/admin/vendors', icon: Store, phase: 1, moduleKey: 'vendors' },
      {
        label: 'Vendor Verification',
        path: '/admin/vendor-verifications',
        icon: ShieldCheck,
        phase: 1,
        moduleKey: 'vendor-verifications',
      },
    ],
  },
  {
    label: 'Catalogue & Compatibility',
    items: [
      { label: 'Parts Catalogue', path: '/admin/parts', icon: Wrench, phase: 1, moduleKey: 'parts' },
      { label: 'Vehicle Brands', path: '/admin/vehicle-brands', icon: Car, phase: 1, moduleKey: 'vehicle-brands' },
      { label: 'Vehicle Models', path: '/admin/vehicle-models', icon: Layers, phase: 1, moduleKey: 'vehicle-models' },
      { label: 'Years / Variants', path: '/admin/vehicle-variants', icon: Archive, phase: 1, moduleKey: 'vehicle-variants' },
      { label: 'Part Compatibility', path: '/admin/compatibilities', icon: Link2, phase: 1, moduleKey: 'compatibilities' },
    ],
  },
  {
    label: 'Dual Inventory',
    items: [
      { label: 'Warehouse Inventory', path: '/admin/warehouse-inventory', icon: Warehouse, phase: 1, moduleKey: 'warehouse-inventory' },
      { label: 'Vendor Stock', path: '/admin/vendor-stock', icon: Boxes, phase: 1, moduleKey: 'vendor-stock' },
    ],
  },
  {
    label: 'Requests, Quotes & Orders',
    items: [
      {
        label: 'Parts Requests',
        path: '/admin/parts-requests',
        icon: ClipboardList,
        phase: 1,
        moduleKey: 'parts-requests',
        badgeKey: 'pending_parts_requests',
      },
      { label: 'Quotations', path: '/admin/quotations', icon: FileText, phase: 1, moduleKey: 'quotations' },
      { label: 'Order Management', path: '/admin/orders', icon: ShoppingCart, phase: 1, moduleKey: 'orders' },
      { label: 'Vendor Procurement', path: '/admin/procurement', icon: Building2, phase: 1, moduleKey: 'procurement' },
      { label: 'Vendor Purchases', path: '/admin/vendor-purchases', icon: Receipt, phase: 1, moduleKey: 'vendor-purchases' },
    ],
  },
  {
    label: 'Payments & Invoices',
    items: [
      {
        label: 'Payment Verification',
        path: '/admin/payments',
        icon: CreditCard,
        phase: 1,
        moduleKey: 'payments',
        badgeKey: 'pending_payments',
      },
      { label: 'Proforma Invoices', path: '/admin/proforma-invoices', icon: FileText, phase: 1, moduleKey: 'proforma-invoices' },
      { label: 'Final Invoices', path: '/admin/final-invoices', icon: BadgeCheck, phase: 1, moduleKey: 'final-invoices' },
    ],
  },
  {
    label: 'Fulfilment & Evidence',
    items: [
      { label: 'Packing Evidence', path: '/admin/packing-evidence', icon: Video, phase: 1, moduleKey: 'packing-evidence' },
      { label: 'Courier & Shipments', path: '/admin/shipments', icon: Truck, phase: 1, moduleKey: 'shipments' },
      { label: 'Delivery Evidence', path: '/admin/delivery-evidence', icon: PackageCheck, phase: 1, moduleKey: 'delivery-evidence' },
      { label: 'Dispute Management', path: '/admin/disputes', icon: AlertTriangle, phase: 1, moduleKey: 'disputes' },
    ],
  },
  {
    label: 'System & Governance',
    items: [
      { label: 'Audit Logs', path: '/admin/audit-logs', icon: Activity, phase: 1 },
      { label: 'My Profile', path: '/admin/profile', icon: UserCheck, phase: 1 },
      { label: 'Settings', path: '/admin/settings', icon: Settings, phase: 1 },
      { label: 'Design System', path: '/admin/design-system', icon: Palette, phase: 1 },
    ],
  },
];

export const TECHNICIAN_NAVIGATION: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Technician Dashboard', path: '/technician/dashboard', icon: LayoutDashboard, phase: 1 },
      { label: 'My Profile', path: '/technician/profile', icon: UserCheck, phase: 1 },
      { label: 'Notifications', path: '/notifications', icon: Bell, phase: 1, badgeKey: 'unread_notifications' },
    ],
  },
  {
    label: 'Verification & Requests',
    items: [
      { label: 'My Verification', path: '/technician/verification', icon: ClipboardCheck, phase: 1, moduleKey: 'technician-verification' },
      { label: 'Parts Requests', path: '/technician/parts-requests', icon: ClipboardList, phase: 1, moduleKey: 'technician-requests' },
      { label: 'Quotations', path: '/technician/quotations', icon: FileText, phase: 1, moduleKey: 'technician-quotations' },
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

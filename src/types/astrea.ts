/**
 * Astrea IoT Platform — Domain Types
 *
 * Mirrors the backend models from iot-hub.
 * All timestamps are ISO 8601 strings.
 */

// ── Core ────────────────────────────────────────────────────────────────

export interface Organization {
  id: number;
  name: string;
  slug: string;
}

export interface Site {
  id: number;
  name: string;
  address: string | null;
  timezone: string;
  status: string;
  kpis: SiteKPIs;
}

export interface SiteDetail extends Site {
  zones: ZoneSummary[];
  active_alerts: AlertSummary[];
}

export interface ZoneSummary {
  name: string;
  device_count: number;
  online_count: number;
  devices: DeviceSummary[];
}

export interface ZoneDetail {
  zone: string;
  site: { id: number; name: string };
  device_count: number;
  online_count: number;
  devices: DeviceListItem[];
}

export interface SiteKPIs {
  total_devices: number;
  online_devices: number;
  online_pct: number;
  active_alerts: number;
  open_work_orders: number;
}

// ── Devices ─────────────────────────────────────────────────────────────

export interface DeviceSummary {
  id: number;
  name: string;
  model: string;
  status: DeviceStatus;
  battery_pct: number | null;
  rssi: number | null;
  last_reading_at: string | null;
  online: boolean;
}

export interface DeviceListItem extends DeviceSummary {
  dev_eui: string;
  gateway: { id: number; name: string; status: string } | null;
  recipe: { id: number; name: string } | null;
}

export interface DeviceDetail extends DeviceListItem {
  zone: string | null;
  installed_at: string | null;
  latest_readings: Record<string, { value: number; unit: string; time: string }> | null;
  site: { id: number; name: string } | null;
}

export type DeviceStatus = 'pending' | 'provisioned' | 'active' | 'inactive' | 'maintenance';

// ── Alerts ──────────────────────────────────────────────────────────────

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved' | 'dismissed';

export interface AlertSummary {
  id: number;
  severity: AlertSeverity;
  status: AlertStatus;
  triggered_at: string;
  device_name?: string;
}

export interface AlertListItem {
  id: number;
  severity: AlertSeverity;
  status: AlertStatus;
  triggered_at: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
  data: Record<string, unknown> | null;
  device: { id: number; name: string; model: string; zone: string | null } | null;
  site: { id: number; name: string };
}

export interface AlertDetail extends AlertListItem {
  resolution_type: string | null;
  resolved_by: { id: number; name: string } | null;
  rule: {
    id: number;
    name: string;
    type: string;
    conditions: Record<string, unknown>;
  } | null;
  notifications: AlertNotificationItem[];
}

export interface AlertNotificationItem {
  id: number;
  channel: 'push' | 'whatsapp' | 'email' | 'sms';
  status: string;
  sent_at: string;
  delivered_at: string | null;
  user: { id: number; name: string } | null;
}

// ── Work Orders ─────────────────────────────────────────────────────────

export type WOType = 'battery_replace' | 'sensor_replace' | 'maintenance' | 'inspection' | 'install';
export type WOPriority = 'urgent' | 'high' | 'medium' | 'low';
export type WOStatus = 'open' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

export interface WorkOrderListItem {
  id: number;
  title: string;
  type: WOType;
  status: WOStatus;
  priority: WOPriority;
  created_at: string;
  site: { id: number; name: string };
  device: { id: number; name: string; model: string } | null;
  assigned_to: { id: number; name: string } | null;
}

export interface WorkOrderDetail extends WorkOrderListItem {
  description: string | null;
  updated_at: string;
  created_by: { id: number; name: string } | null;
  photos: WorkOrderPhoto[];
  notes: WorkOrderNote[];
}

export interface WorkOrderPhoto {
  id: number;
  photo_path: string;
  caption: string | null;
  uploaded_at: string | null;
}

export interface WorkOrderNote {
  id: number;
  note: string;
  created_at: string;
  user: { id: number; name: string } | null;
}

// ── Notifications ──────────────────────────────────────────────────

export interface NotificationItem {
  id: string;
  type: string;
  data: {
    type?: string;
    alert_id?: number;
    work_order_id?: number;
    title?: string;
    body?: string;
    [key: string]: unknown;
  };
  read_at: string | null;
  created_at: string;
}

// ── Dashboard ───────────────────────────────────────────────────────────

export interface DashboardResponse {
  kpis: SiteKPIs;
  sites: SiteSummaryItem[];
}

export interface SiteSummaryItem {
  id: number;
  name: string;
  address: string | null;
  total_devices: number;
  online_devices: number;
  online_pct: number;
  active_alerts: number;
  open_work_orders: number;
}

// ── Auth ────────────────────────────────────────────────────────────────

export interface AstreaUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  org_id: number | null;
  organization: Organization | null;
  roles: string[];
  permissions: string[];
  sites: { id: number; name: string }[];
  has_app_access: boolean;
}

export interface AstreaLoginResponse {
  token: string;
  user: AstreaUser;
}

// ── Helpers ─────────────────────────────────────────────────────────────

export type UserRole = 'super_admin' | 'org_admin' | 'site_manager' | 'site_viewer' | 'technician';

export function getPrimaryRole(roles: string[]): UserRole {
  const priority: UserRole[] = ['super_admin', 'org_admin', 'site_manager', 'technician', 'site_viewer'];
  return (priority.find((r) => roles.includes(r)) as UserRole) ?? 'site_viewer';
}

export function canAcknowledgeAlerts(roles: string[]): boolean {
  return roles.some((r) => ['site_manager', 'technician', 'org_admin', 'super_admin'].includes(r));
}

export function canCreateWorkOrders(roles: string[]): boolean {
  return roles.some((r) => ['site_manager', 'org_admin', 'super_admin'].includes(r));
}

export const SEVERITY_COLORS = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#d97706',
  low: '#0d9488',
} as const;

export const STATUS_COLORS = {
  active: '#dc2626',
  acknowledged: '#d97706',
  resolved: '#059669',
  dismissed: '#78716c',
} as const;

export const PRIORITY_COLORS = {
  urgent: '#dc2626',
  high: '#ea580c',
  medium: '#d97706',
  low: '#0d9488',
} as const;

export const WO_STATUS_COLORS = {
  open: '#0d9488',
  assigned: '#2563eb',
  in_progress: '#d97706',
  completed: '#059669',
  cancelled: '#78716c',
} as const;

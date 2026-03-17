/**
 * Astrea API Service
 *
 * All calls to the iot-hub backend.
 * Uses the existing api client which handles auth tokens,
 * retry logic, and error wrapping.
 */

import api from './api';
import type {
  AlertDetail,
  AlertListItem,
  AstreaLoginResponse,
  AstreaUser,
  DashboardResponse,
  DeviceDetail,
  NotificationItem,
  SiteDetail,
  Site,
  WorkOrderDetail,
  WorkOrderListItem,
  WorkOrderNote,
  WorkOrderPhoto,
  ZoneDetail,
} from '../types/astrea';
import type { PaginatedResponse } from '../types/models';

// ── Auth ────────────────────────────────────────────────────────────────

export async function login(
  email: string,
  password: string,
  deviceName: string,
): Promise<AstreaLoginResponse> {
  const res = await api.post<{ data: AstreaLoginResponse }>('/auth/login', {
    email,
    password,
    device_name: deviceName,
  });
  return res.data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function getCurrentUser(): Promise<AstreaUser> {
  const res = await api.get<{ data: AstreaUser }>('/auth/user');
  return res.data;
}

// ── Dashboard ───────────────────────────────────────────────────────────

export async function getDashboard(): Promise<DashboardResponse> {
  const res = await api.get<{ data: DashboardResponse }>('/dashboard');
  return res.data;
}

// ── Sites ───────────────────────────────────────────────────────────────

export async function getSites(): Promise<Site[]> {
  const res = await api.get<{ data: Site[] }>('/sites');
  return res.data;
}

export async function getSite(siteId: number): Promise<SiteDetail> {
  const res = await api.get<{ data: SiteDetail }>(`/sites/${siteId}`);
  return res.data;
}

export async function getZone(siteId: number, zoneName: string): Promise<ZoneDetail> {
  const res = await api.get<{ data: ZoneDetail }>(`/sites/${siteId}/zones/${encodeURIComponent(zoneName)}`);
  return res.data;
}

// ── Devices ─────────────────────────────────────────────────────────────

export async function getDevice(deviceId: number): Promise<DeviceDetail> {
  const res = await api.get<{ data: DeviceDetail }>(`/devices/${deviceId}`);
  return res.data;
}

export async function getDeviceReadings(
  deviceId: number,
  from: string,
  to: string,
  metric = 'temperature',
  resolution?: string,
): Promise<unknown[]> {
  const params = new URLSearchParams({ from, to, metric });
  if (resolution) params.set('resolution', resolution);
  const res = await api.get<{ data: unknown[] }>(`/devices/${deviceId}/readings?${params}`);
  return res.data;
}

// ── Alerts ──────────────────────────────────────────────────────────────

interface AlertFilters {
  severity?: string;
  status?: string;
  site_id?: number;
  per_page?: number;
  page?: number;
}

export async function getAlerts(filters: AlertFilters = {}): Promise<PaginatedResponse<AlertListItem>> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null) params.set(k, String(v));
  });
  return api.get<PaginatedResponse<AlertListItem>>(`/alerts?${params}`);
}

export async function getAlert(alertId: number): Promise<AlertDetail> {
  const res = await api.get<{ data: AlertDetail }>(`/alerts/${alertId}`);
  return res.data;
}

export async function acknowledgeAlert(alertId: number): Promise<void> {
  await api.post(`/alerts/${alertId}/acknowledge`);
}

export async function resolveAlert(alertId: number): Promise<void> {
  await api.post(`/alerts/${alertId}/resolve`);
}

// ── Work Orders ─────────────────────────────────────────────────────────

interface WOFilters {
  status?: string;
  priority?: string;
  site_id?: number;
  assigned_to?: string;
  per_page?: number;
  page?: number;
}

export async function getWorkOrders(filters: WOFilters = {}): Promise<PaginatedResponse<WorkOrderListItem>> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null) params.set(k, String(v));
  });
  return api.get<PaginatedResponse<WorkOrderListItem>>(`/work-orders?${params}`);
}

export async function getWorkOrder(workOrderId: number): Promise<WorkOrderDetail> {
  const res = await api.get<{ data: WorkOrderDetail }>(`/work-orders/${workOrderId}`);
  return res.data;
}

export async function createWorkOrder(
  siteId: number,
  data: {
    title: string;
    type: string;
    priority: string;
    description?: string;
    device_id?: number;
    assigned_to?: number;
  },
): Promise<WorkOrderListItem> {
  const res = await api.post<{ data: WorkOrderListItem }>(`/sites/${siteId}/work-orders`, data);
  return res.data;
}

export async function updateWorkOrderStatus(
  workOrderId: number,
  status: string,
): Promise<{ id: number; status: string }> {
  const res = await api.put<{ data: { id: number; status: string } }>(
    `/work-orders/${workOrderId}/status`,
    { status },
  );
  return res.data;
}

export async function addWorkOrderNote(workOrderId: number, note: string): Promise<WorkOrderNote> {
  const res = await api.post<{ data: WorkOrderNote }>(`/work-orders/${workOrderId}/notes`, { note });
  return res.data;
}

export async function uploadWorkOrderPhoto(workOrderId: number, uri: string, caption?: string): Promise<WorkOrderPhoto> {
  const SecureStore = await import('expo-secure-store');
  const token = await SecureStore.getItemAsync('auth_token');

  const formData = new FormData();
  formData.append('photo', {
    uri,
    name: 'photo.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);
  if (caption) formData.append('caption', caption);

  const { API_URL: baseUrl } = await import('../config');
  const res = await fetch(`${baseUrl}/work-orders/${workOrderId}/photos`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Upload failed (${res.status})`);
  }

  const data = await res.json();
  return data.data;
}

// ── Notifications ───────────────────────────────────────────────────────

export async function getNotifications(page = 1): Promise<PaginatedResponse<NotificationItem>> {
  return api.get<PaginatedResponse<NotificationItem>>(`/notifications?page=${page}`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.post('/notifications/mark-all-read');
}

// ── Push Tokens ─────────────────────────────────────────────────────────

export async function registerPushToken(
  token: string,
  deviceName: string,
  platform: 'ios' | 'android',
): Promise<void> {
  await api.post('/push-tokens', { token, device_name: deviceName, platform });
}

export async function unregisterPushToken(token: string): Promise<void> {
  await api.delete(`/push-tokens/${encodeURIComponent(token)}`);
}

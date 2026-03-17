/**
 * Offline Write Queue
 *
 * Queues mutations (alert ack/resolve, WO status updates, WO notes)
 * in AsyncStorage when offline. Synced on network recovery or app foreground.
 */

import { appStorage } from './storage';
import { acknowledgeAlert, resolveAlert, updateWorkOrderStatus, addWorkOrderNote } from '../services/astrea';

const QUEUE_KEY = 'offline_queue';

export interface QueuedAction {
  id: string;
  type: 'alert:ack' | 'alert:resolve' | 'wo:status' | 'wo:note';
  payload: Record<string, unknown>;
  createdAt: string;
}

/**
 * Get all queued actions
 */
export function getQueue(): QueuedAction[] {
  return appStorage.getObject<QueuedAction[]>(QUEUE_KEY) ?? [];
}

/**
 * Get count of pending actions
 */
export function getQueueCount(): number {
  return getQueue().length;
}

/**
 * Add an action to the offline queue
 */
export function enqueue(type: QueuedAction['type'], payload: Record<string, unknown>): void {
  const queue = getQueue();
  queue.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
  });
  appStorage.setObject(QUEUE_KEY, queue);
  console.log(`📤 [Offline] Queued ${type}`, payload);
}

/**
 * Remove a specific action from the queue
 */
function dequeue(actionId: string): void {
  const queue = getQueue().filter((a) => a.id !== actionId);
  appStorage.setObject(QUEUE_KEY, queue);
}

/**
 * Process all queued actions
 * Returns the number of successfully synced actions
 */
export async function syncQueue(): Promise<number> {
  const queue = getQueue();
  if (queue.length === 0) return 0;

  console.log(`🔄 [Offline] Syncing ${queue.length} queued actions...`);
  let synced = 0;

  for (const action of queue) {
    try {
      await processAction(action);
      dequeue(action.id);
      synced++;
    } catch (error) {
      console.warn(`❌ [Offline] Failed to sync ${action.type}:`, error);
      // Leave in queue for retry
    }
  }

  if (synced > 0) {
    console.log(`✅ [Offline] Synced ${synced}/${queue.length} actions`);
  }

  return synced;
}

/**
 * Process a single queued action
 */
async function processAction(action: QueuedAction): Promise<void> {
  switch (action.type) {
    case 'alert:ack':
      await acknowledgeAlert(action.payload.alertId as number);
      break;
    case 'alert:resolve':
      await resolveAlert(action.payload.alertId as number);
      break;
    case 'wo:status':
      await updateWorkOrderStatus(
        action.payload.workOrderId as number,
        action.payload.status as string,
      );
      break;
    case 'wo:note':
      await addWorkOrderNote(
        action.payload.workOrderId as number,
        action.payload.note as string,
      );
      break;
    default:
      console.warn(`Unknown queue action type: ${action.type}`);
  }
}

/**
 * Clear the entire queue (e.g., on logout)
 */
export function clearQueue(): void {
  appStorage.remove(QUEUE_KEY);
}

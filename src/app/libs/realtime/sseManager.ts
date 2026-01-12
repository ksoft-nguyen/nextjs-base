import { Notification } from '@/app/models/Notification';

// Lưu trữ các kết nối SSE
const clients = new Set<{
  id: string;
  send: (data: string) => void;
}>();

/**
 * Thêm client mới vào danh sách kết nối
 */
export function addClient(clientId: string, send: (data: string) => void) {
  const client = { id: clientId, send };
  clients.add(client);

  return () => {
    clients.delete(client);
  };
}

/**
 * Gửi thông báo đến tất cả clients đang kết nối
 */
export async function broadcastNotifications(notifications: Notification[]) {
  if (!clients.size) {
    console.log('No connected clients to send notifications to');
    return;
  }
  console.log(`Broadcasting ${notifications.length} notifications to ${clients.size} clients`);
  const message = JSON.stringify({
    type: 'notification',
    data: notifications,
  });

  // Gửi thông báo đến tất cả clients
  for (const client of clients) {
    try {
      client.send(message);
      console.log(`Notification sent to client ${client.id}`);
    } catch (error) {
      console.error(`Error sending notification to client ${client.id}:`, error);
    }
  }
}
export function getConnectedClients() {
  return {
    count: clients.size,
    ids: Array.from(clients).map(client => client.id)
  };
}
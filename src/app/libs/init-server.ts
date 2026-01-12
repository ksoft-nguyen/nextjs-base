import { schedulerService } from '../services/schedulerService';

let isInitialized = false;

/**
 * Khởi tạo các dịch vụ server-side khi ứng dụng khởi động
 */
export function initializeServer() {
  // Chỉ chạy trên server, không chạy trên client
  if (typeof window === 'undefined') {
    // Kiểm tra xem đã khởi tạo chưa
    if (isInitialized) {
      return;
    }

    // Đánh dấu đã khởi tạo
    isInitialized = true;

    console.log('[Server] Initializing server-side services...');

    // Lên lịch lại các đơn hàng chưa xử lý
    schedulerService.rescheduleAllPendingOrders().catch(err => {
      console.error('[Server] Failed to reschedule orders:', err);
    });

    console.log('[Server] Server-side services initialized');
  }
}
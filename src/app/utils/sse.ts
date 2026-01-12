'use client';

// Định nghĩa các kiểu dữ liệu cơ bản cho SSE messages
export interface SSEBaseMessage {
  type: string;
  [key: string]: unknown;
}

// Các kiểu tin nhắn cụ thể mà ứng dụng sẽ nhận
export interface SSEConnectedMessage extends SSEBaseMessage {
  type: 'connected';
  clientId: string;
}

export interface SSENotificationMessage extends SSEBaseMessage {
  type: 'notification';
  data: Notification[];
}
export interface SSEHeartbeatMessage extends SSEBaseMessage {
  type: 'heartbeat';
  timestamp: string;
}

export type SSEMessage = SSEConnectedMessage | SSENotificationMessage | SSEBaseMessage | SSEHeartbeatMessage;

//  callback cho event listeners
export type SSEEventCallback = (data: SSEMessage) => void;

export class SSEClient {
  private eventSource: EventSource | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private heartbeatTimeout: NodeJS.Timeout | null = null;
  private url: string;
  private listeners: Map<string, Set<SSEEventCallback>> = new Map();
  private lastHeartbeat: number = 0;
  private isVisible: boolean = true;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 10;

  constructor(url: string) {
    this.url = url;
    this.setupVisibilityHandlers();
  }

  // Thêm xử lý khi tab active/inactive
  private setupVisibilityHandlers(): void {
    if (typeof document !== 'undefined') {
      let lastResetTime = 0;
      const MIN_RESET_INTERVAL = 60000; // 60 giây

      document.addEventListener('visibilitychange', () => {
        this.isVisible = !document.hidden;

        if (this.isVisible) {
          const now = Date.now();
          // Chỉ reset nếu đã qua đủ thời gian từ lần reset trước
          if (now - lastResetTime > MIN_RESET_INTERVAL) {
            if (!this.eventSource || this.eventSource.readyState !== EventSource.OPEN) {
              lastResetTime = now;
              this.resetConnection();
            }
          }
        }
      });

      window.addEventListener('focus', () => {
        if (Date.now() - this.lastHeartbeat > 120000) { // Chỉ kiểm tra nếu đã lâu không nhận heartbeat
          this.checkConnectionHealth();
        }
      });

      window.addEventListener('beforeunload', () => {
        this.close();
      });
    }
  }
  // Kiểm tra sức khỏe kết nối
  private checkConnectionHealth(): void {
    if (!this.eventSource) {
      this.connect();
      return;
    }

    const timeSinceLastHeartbeat = Date.now() - this.lastHeartbeat;

    // Nếu quá lâu không có heartbeat (2 phút), reconnect
    if (timeSinceLastHeartbeat > 120000) {
      this.resetConnection();
    }
  }

  connect(): void {
    if (this.eventSource && this.eventSource.readyState === EventSource.OPEN) {
      return;
    }

    // Đóng kết nối cũ nếu có
    if (this.eventSource) {
      this.eventSource.close();
    }

    this.eventSource = new EventSource(this.url);
    this.lastHeartbeat = Date.now();

    this.eventSource.onopen = () => {
      this.reconnectAttempts = 0; // Reset counter khi connect thành công
      this.startHeartbeatCheck();
    };

    this.eventSource.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data) as SSEMessage;
        const type = data.type || 'message';

        // Cập nhật thời gian heartbeat gần nhất
        if (type === 'heartbeat') {
          this.lastHeartbeat = Date.now();
          return;
        }

        if (type === 'connected') {
          return;
        }


        // Gọi tất cả listeners cho type này
        const typeListeners = this.listeners.get(type);
        if (typeListeners) {
          typeListeners.forEach(listener => listener(data));
        }

        // Gọi tất cả listeners cho 'all'
        const allListeners = this.listeners.get('all');
        if (allListeners) {
          allListeners.forEach(listener => listener(data));
        }
      } catch (error) {
        console.error('[SSE] Error parsing message:', error);
      }
    };

    this.eventSource.onerror = (error) => {
      console.error('[SSE] Connection error:', error);
      console.log('[SSE] EventSource readyState:', this.eventSource?.readyState);

      if (this.eventSource?.readyState === EventSource.CLOSED) {
        console.log('[SSE] Connection was closed by server');
      }

      this.resetConnection();
    };
  }

  // Kiểm tra heartbeat định kỳ
  private startHeartbeatCheck(): void {
    if (this.heartbeatTimeout) {
      clearInterval(this.heartbeatTimeout);
    }

    this.heartbeatTimeout = setInterval(() => {
      // Chỉ check khi tab visible
      if (!this.isVisible) {
        return;
      }

      const now = Date.now();
      const timeSinceHeartbeat = now - this.lastHeartbeat;

      // Nếu không nhận được heartbeat trong 3 phút và tab đang visible
      if (timeSinceHeartbeat > 180000) {
        console.warn(`[SSE] No heartbeat received for ${timeSinceHeartbeat}ms, reconnecting...`);
        this.resetConnection();
      }
    }, 240000); // 4 phút
  }

  // Đóng kết nối hiện tại và kết nối lại với exponential backoff
  private resetConnection(): void {

    this.close();

    // Tăng số lần thử reconnect
    this.reconnectAttempts++;

    // Nếu đã thử quá nhiều lần, dừng lại
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[SSE] Max reconnection attempts reached, giving up');
      return;
    }

    const baseDelay = 2000;
    const exponentialDelay = Math.min(baseDelay * Math.pow(2, this.reconnectAttempts - 1), 60000);
    const jitter = Math.random() * 1000; // Thêm random để tránh thundering herd
    const reconnectDelay = exponentialDelay + jitter;


    this.reconnectTimeout = setTimeout(() => {
      // Chỉ reconnect nếu tab đang visible hoặc chưa quá lâu
      if (this.isVisible || Date.now() - this.lastHeartbeat < 300000) { // 5 phút
        this.connect();
      } else {
      }
    }, reconnectDelay);
  }

  on(type: string, callback: SSEEventCallback): () => void {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }

    this.listeners.get(type)!.add(callback);

    return () => {
      const typeListeners = this.listeners.get(type);
      if (typeListeners) {
        typeListeners.delete(callback);
        if (typeListeners.size === 0) {
          this.listeners.delete(type);
        }
      }
    };
  }

  close(): void {

    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    if (this.heartbeatTimeout) {
      clearInterval(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  // Public method để force reconnect
  forceReconnect(): void {
    console.log('[SSE] Force reconnecting...');
    this.reconnectAttempts = 0; // Reset counter
    this.resetConnection();
  }

  // Getter để check trạng thái
  get isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }
}
// Tạo instance 
let sseClient: SSEClient | null = null;
export class NullSSEClient implements Partial<SSEClient> {
  connect(): void { }
  on(): () => void { return () => { }; }
  close(): void { }
  forceReconnect(): void { }
  get isConnected(): boolean { return false; }
}
export function getSSEClient(): SSEClient {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('embedded') === 'true' || urlParams.get('preview') === 'true') {
    // Trả về null client
    return new NullSSEClient() as unknown as SSEClient;
  }
  if (!sseClient) {
    // Sử dụng full URL trong production
    const baseUrl = window.location.origin;
    const sseUrl = `${baseUrl}/api/notification/realtime`;
    sseClient = new SSEClient(sseUrl);
  }
  return sseClient;
}
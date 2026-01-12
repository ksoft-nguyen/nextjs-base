/**
 * Base API Client cho các API calls
 */
export class ApiClient {
  private baseURL: string;

  constructor(baseURL = '/api') {
    this.baseURL = baseURL;
  }

  /**
   * Thực hiện request tới API
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      // Đọc response body trước
      const data = await response.json();

      // Nếu response không OK, throw một error object với toàn bộ data
      if (!response.ok) {
        // Quan trọng: Trả về một object chứa đầy đủ thông tin lỗi thay vì chỉ message
        const errorObj = {
          status: response.status,
          statusText: response.statusText,
          data: data,
          message: data.message || `API Error: ${response.status}`
        };

        throw errorObj;
      }

      return data;
    } catch (error) {
      console.error(`API Request Failed: ${url}`, error);
      throw error;
    }
  }
  /**
   * Thực hiện GET request
   */
  async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    let url = endpoint;

    if (params && Object.keys(params).length > 0) {
      // Lọc bỏ các params undefined/null
      const filteredParams = Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== undefined && value !== null)
      );

      if (Object.keys(filteredParams).length > 0) {
        const searchParams = new URLSearchParams();

        Object.entries(filteredParams).forEach(([key, value]) => {
          searchParams.append(key, String(value));
        });

        url = `${endpoint}?${searchParams.toString()}`;
      }
    }

    return this.request<T>(url, { method: 'GET' });
  }

  /**
   * Thực hiện POST request
   */
  async post<T, D = unknown>(endpoint: string, data?: D): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Thực hiện PUT request
   */
  async put<T, D = unknown>(endpoint: string, data?: D): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
  /**
  * Thực hiện PATCH request
  */
  async patch<T, D = unknown>(endpoint: string, data?: D): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
  /**
   * Thực hiện DELETE request
   */
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Khởi tạo single instance để sử dụng trong toàn bộ ứng dụng
export const apiClient = new ApiClient();
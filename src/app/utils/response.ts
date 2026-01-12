/* eslint-disable @typescript-eslint/no-explicit-any */
export class SuccessResponse {
    public statusCode: number;
    public body: any;
    public headers: any;
  
    constructor(bodyData: any, statusCode = 200) {
      const body = JSON.stringify(bodyData);
      this.statusCode = statusCode;
      this.headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods':
          'GET, POST, PUT,  DELETE, PATCH,  OPTIONS',
      };
      this.body = body;
    }
  }
  
  export class ErrorResponse {
    public statusCode: number;
    public body: any;
    public headers: any;
  
    constructor(message: string, data?: any, statusCode = 500) {
      const body = JSON.stringify({ message, data });
      if (data?.statusCode) {
        this.statusCode = data.statusCode;
      } else {
        this.statusCode = statusCode;
      }
      this.headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods':
          'GET, POST, PUT,  DELETE, PATCH,  OPTIONS',
      };
      this.body = body;
    }
  }
  
  export class UnauthorizedError extends Error {
    public statusCode: number;
    constructor(message: string) {
      super(message);
      this.statusCode = 401;
    }
  }
  
  export class ForbiddenError extends Error {
    public statusCode: number;
    constructor(message: string) {
      super(message);
      this.statusCode = 403;
    }
  }
  
  export class NotFoundError extends Error {
    public statusCode: number;
    constructor(message?: string) {
      super(message);
      this.statusCode = 404;
    }
  }
  export class InternalServerError extends Error {
    public statusCode: number;
    constructor(message: string) {
      super(message);
      this.statusCode = 500;
    }
  }
  
  export const ErrorWithName = (
    name: string,
    errorData?: any,
    message?: string
  ) => {
    const error = new Error(errorData);
    error.name = name;
    error.message = message ?? '';
    throw error;
  };
  
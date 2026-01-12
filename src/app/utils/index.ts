'use client';

import { FormInstance } from 'antd';
import { useCallback, useState } from 'react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ColumnsType } from 'antd/es/table';
import dayjs, { Dayjs } from 'dayjs';
export const formatMoney = (value: string): string => {
  const numericValue = value.replace(/[^\d]/g, '');
  return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};
export const formatCurrency = (value: number) => value?.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
export const generateRandomBarcode = (length = 12): string => {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
};
export const roundMoney = (value: number): number => {
  if (isNaN(value)) return 0;
  return value % 1 >= 0.5 ? Math.ceil(value) : Math.floor(value);
};
export const getRegion = () => {
  const region = process.env.NEXT_PUBLIC_REGION;
  if (!region) throw new Error('Missing REGION env variable');
  return region;
};

export const getImageUploadBucket = () => {
  const bucket = process.env.NEXT_PUBLIC_IMAGE_UPLOAD_BUCKET;
  if (!bucket) throw new Error('Missing IMAGE_UPLOAD_BUCKET env variable');
  return bucket;
};
export const getFilePath = () => {
  return `https://${getImageUploadBucket()}.s3.${getRegion()}.amazonaws.com`;
};
export const formatNumberFinal = (value: number): string => {
  const formatMoneyMax3Decimal = (value: number | string): string => {
    const stringValue = value.toString();
    const [intPart, decimalPart = ''] = stringValue.split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const truncatedDecimal = decimalPart.slice(0, 3);

    return truncatedDecimal ? `${formattedInt}.${truncatedDecimal}` : formattedInt;
  };

  return formatMoneyMax3Decimal(value);
};
export const formatMoneyMax0Decimal = (value: number): string => {
  const stringValue = Math.floor(value).toString();
  return stringValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const formatMoneyVND = (value: string): string => {
  if (typeof value !== 'string' && typeof value !== 'number') return '0';

  const cleanedValue = value.replace(/[^\d.]/g, '');
  const numberValue = parseFloat(cleanedValue);
  if (isNaN(numberValue)) return '0';
  const rounded = roundMoney(numberValue);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};
function generateCodeLocally(prefix: string): string {
  const key = `code_counter_${prefix}`;
  const current = parseInt(localStorage.getItem(key) || '0', 10);
  const next = current + 1;
  localStorage.setItem(key, next.toString());

  return `${prefix}${next.toString().padStart(6, '0')}`;
}

export const useBarcodeUtils = ({ form, code: initialCode }: { form?: FormInstance; code: string }) => {
  const [code, setCode] = useState(initialCode);
  const [barcode, setBarcode] = useState(initialCode);

  const handleCreateCode = useCallback(() => {
    try {
      const res = generateCodeLocally(initialCode);
      if (form) {
        form.setFieldValue('code', res);
      }
      setCode(res); // cập nhật state code
    } catch (err) {
      console.error('Barcode creation failed:', err);
    }
  }, [initialCode, form]);

  const handleBarcode = useCallback(() => {
    const randomBarcode = generateRandomBarcode();
    if (form) {
      form.setFieldValue('barcode', randomBarcode);
    }
    setBarcode(randomBarcode);
  }, [form]);

  return {
    setBarcode,
    setCode,
    handleCreateCode,
    handleBarcode,
    code,
    barcode,
  };
};
export const formatDate = (date: Date | string | undefined | null): string => {
  if (!date) return "";
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "dd/MM/yyyy", { locale: vi });
};
export const formatDateNoTime = (date: Date | string | undefined | null): string => {
  if (!date) return '';
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'dd/MM/yyyy', { locale: vi });
};
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US').format(price);
};
export const isDateBeforeToday = (date: Date | string | undefined | null): boolean => {
  if (!date) return false;
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const dateOnly = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return dateOnly < todayOnly;
};
export const calculateRentalDays = (
  start?: Date | null,
  end?: Date | null
): number => {
  if (!start || !end) return 0;

  const startDate = typeof start === 'string' ? new Date(start) : start;
  const endDate = typeof end === 'string' ? new Date(end) : end;

  const startOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const endOnly = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());

  const diffTime = endOnly.getTime() - startOnly.getTime();

  if (diffTime < 0) return 0;

  const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return Math.max(days, 1);
};
export const getFilteredColumns = <T>(columns: ColumnsType<T>, checkedList: (React.Key | undefined)[]) => {
  return columns.filter((item) => checkedList.includes(item.key));
};

export const getQueryParams = (data: { [key: string]: string | number | string[] | undefined }) => {
  const query = Object.keys(data)
    .filter((k) => data[k] !== undefined && data[k] !== null && data[k] !== '')
    .map((k) => {
      const value = data[k];
      let encodedValue: string;

      // Handle arrays by JSON stringifying them
      if (Array.isArray(value)) {
        encodedValue = encodeURIComponent(JSON.stringify(value));
      } else {
        encodedValue = encodeURIComponent(String(value ?? ''));
      }

      return encodeURIComponent(k) + '=' + encodedValue;
    })
    .join('&');

  return query;
};
export const formatDateTime = (date: Date | undefined | null) => {
  if (!date) return '';
  return `${format(new Date(date), 'dd/M/yyyy')} ${format(new Date(date), 'HH:mm')}`;
};
export interface ConfirmationModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  subtitle: React.ReactNode;
  icon?: 'warning' | 'success' | 'error' | 'info' | 'delete';
  confirmText?: string;
  cancelText?: string;
  confirmLoading?: boolean;
  showReasonInput?: boolean;
  onConfirmReason?: (reason?: string) => void;
}

export const formatCurrencyShort = (amount: number): string => {
  if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1)}T`;
  }
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(2)}Tr`;
  }
  if (amount >= 1_000) {
    return `${(amount / 1_000).toFixed(0)}K`;
  }
  return amount.toString();
};
export const calculatePercentage = (value: number, total: number): number => {
  return total > 0 ? parseFloat(((value / total) * 100).toFixed(1)) : 0;
};
export const getParamsFromUrl = <T extends Record<string, string>>(
  allowedKeys: (keyof T)[]
): Partial<T> => {
  if (typeof window === 'undefined') return {};
  const url = new URL(window.location.href);
  const searchParams = url.searchParams;
  const result: Partial<T> = {};
  for (const key of allowedKeys) {
    let value: string | null | undefined | Dayjs = searchParams.get(key as string);
    switch(key) {
      case 'rentalStartDate':
        value = value ? dayjs(value) : null;
        break;
      case 'createdAt':
        value = value ? dayjs(value) : null;
        break;
      default:
        break;
    }
    if (value !== null) {
      result[key] = value as T[keyof T];
    }
  }
  return result;
};
export const getCurrentDatePath = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

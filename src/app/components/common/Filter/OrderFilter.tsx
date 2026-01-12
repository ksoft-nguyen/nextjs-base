'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Select, DatePicker, Slider, Form, Input } from 'antd';
import { ButtonCommon } from '@/app/components/common/Button/ButtonCommon';
import { CaretDown, CalendarBlank, Funnel, XCircle, SpinnerGap } from '@phosphor-icons/react';
import { formatPrice } from '@/app/utils';
import { OrderFilterProps, OrderFilterValues, ProcessedFilterValues } from '@/app/types';
import { useStaffService } from '@/app/hooks/useStaffService';
import { useCustomerService } from '@/app/hooks/useCustomerService';
import { useDebouncedCallback } from 'use-debounce';
import { useStatusService } from '@/app/hooks/useStatusService';
import { Dayjs } from 'dayjs';
import { useSearchParams } from 'next/navigation';
import { useSessionReady } from '@/app/hooks/useSessionReady';

// Define processed filter values type

// Define form values type
interface FormValues {
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  code?: string;
  createdAt?: Dayjs | null;
  rentalStartDate?: Dayjs | null;
  statusId?: string;
  staffId?: string;
  description?: string;
}

const OrderFilter: React.FC<OrderFilterProps> = ({
  initialFilter,
  onApplyFilter,
  onClearFilter,
  isManagement = false,
  isLargeScreen = true,
}) => {
  const [form] = Form.useForm<FormValues>();
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 150000000]);

  // States to control when to load staff and customers
  const [staffSearchQuery, setStaffSearchQuery] = useState<string>('');
  const [customerSearchQuery, setCustomerSearchQuery] = useState<string>('');
  const [shouldLoadStaffs, setShouldLoadStaffs] = useState<boolean>(false);
  const [shouldLoadCustomers, setShouldLoadCustomers] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const type = searchParams.get('type');
  // Debounced search functions
  const debouncedStaffSearch = useDebouncedCallback((value: string) => {
    if (value.length >= 1) {
      setStaffSearchQuery(value);
      setShouldLoadStaffs(true);
    }
  }, 300);

  const debouncedCustomerSearch = useDebouncedCallback((value: string) => {
    if (value.length >= 1) {
      setCustomerSearchQuery(value);
      setShouldLoadCustomers(true);
    }
  }, 300);

  // Load staff and customers only when needed
  const { useGetStaffs } = useStaffService();
  const { useGetCustomers } = useCustomerService();
  const { useGetStatuses } = useStatusService();
  const { data: statusesData } = useGetStatuses();
  const { getIdFilter, role } = useSessionReady();
  const { data: staffsData, isLoading: isStaffsLoading } = useGetStaffs(
    {
      include: 'BaseUser',
      limit: 20,
      ...(staffSearchQuery
        ? {
            searchKey: staffSearchQuery,
            searchBy: ['BaseUser.name', 'BaseUser.phoneNumber'],
          }
        : {}),
    },
    { enabled: shouldLoadStaffs }
  );

  const { data: customersData, isLoading: isCustomersLoading } = useGetCustomers(
    {
      include: 'BaseUser',
      limit: 20,
      ...(customerSearchQuery
        ? {
            searchKey: customerSearchQuery,
            searchBy: ['BaseUser.name', 'BaseUser.phoneNumber'],
          }
        : {}),
      ...getIdFilter({ fieldName: 'createdById' }),
    },
    { enabled: shouldLoadCustomers }
  );

  const staffs = staffsData?.rows || [];
  const customers = customersData?.rows || [];

  const handleClearFilter = useCallback(async () => {
    // Reset form fields
    form.setFieldsValue({
      customerId: undefined,
      customerName: undefined,
      customerPhone: undefined,
      code: undefined,
      createdAt: null,
      statusId: undefined,
      staffId: undefined,
    });
    // Reset price range
    setPriceRange([0, 150000000]);

    // Reset search states
    setStaffSearchQuery('');
    setCustomerSearchQuery('');

    setShouldLoadStaffs(false);
    setShouldLoadCustomers(false);

    // Wait for next tick to ensure all state updates are processed
    await new Promise((resolve) => setTimeout(resolve, 0));

    // Now call the parent clear function to trigger API call
    onClearFilter();
  }, [form, onClearFilter]);

  const handleApplyFilter = useCallback(() => {
    const values = form.getFieldsValue();

    // Process form values and map them to API parameters
    const processedValues: ProcessedFilterValues = {};

    // Map customer selection to customerId
    if (values.customerName) {
      processedValues.customerId = values.customerName;
    }
    if (values.customerPhone) {
      processedValues.customerId = values.customerPhone;
    }
    if (values.customerId) {
      processedValues.customerId = values.customerId;
    }

    // Map code directly with wildcard search
    if (values.code) {
      processedValues.code = '*' + values.code + '*';
    }

    // Map code directly with wildcard search
    if (values.description) {
      processedValues.description = '*' + values.description + '*';
    }

    // Map rental date
    if (values.createdAt) {
      processedValues.createdAt = values.createdAt;
    }

    // Map rental date
    if (values.rentalStartDate) {
      processedValues.rentalStartDate = values.rentalStartDate;
    }

    // Map status directly
    if (values.statusId && values.statusId !== '') {
      processedValues.statusId = values.statusId;
    }

    // Map staff directly
    if (values.staffId) {
      processedValues.staffId = values.staffId;
    }

    // Map price range to total filters
    if (priceRange[0] > 0 || priceRange[1] < 150000000) {
      processedValues.priceRange = priceRange;

      // Also add individual range filters for API
      if (priceRange[0] > 0) {
        processedValues['total[gte]'] = priceRange[0];
      }
      if (priceRange[1] < 150000000) {
        processedValues['total[lte]'] = priceRange[1];
      }
    }

    if (values.customerAddress) {
      processedValues.customerAddress = '*' + values.customerAddress + '*';
    }

    // Type-safe call to parent
    onApplyFilter(processedValues as OrderFilterValues);
  }, [form, priceRange, onApplyFilter]);

  // Handle customer phone search with debounce
  const handleCustomerPhoneSearch = useCallback(
    (value: string) => {
      debouncedCustomerSearch(value);
    },
    [debouncedCustomerSearch]
  );

  // Handle staff search with debounce
  const handleStaffSearch = useCallback(
    (value: string) => {
      debouncedStaffSearch(value);
    },
    [debouncedStaffSearch]
  );

  // Handle price range change
  const handlePriceRangeChange = useCallback((value: number | number[]) => {
    if (Array.isArray(value) && value.length === 2) {
      setPriceRange([value[0], value[1]]);
    }
  }, []);
  useEffect(() => {
    if (initialFilter) {
      onApplyFilter(initialFilter as OrderFilterValues);
    }
  }, []);
  return (
    <div className='bg-white rounded-lg overflow-hidden h-full w-full'>
      <h2
        className={
          'text-xl font-bold  px-6 py-3 ' +
          (!isManagement ? 'pt-4 text-[var(--textBlack56)]' : ' text-[var(--textBlack100)]')
        }
      >
        {type === 'SALE' ? 'ĐƠN BÁN HÀNG' : 'ĐƠN THUÊ'}
      </h2>
      <div
        className={
          'px-6 pt-1 pb-1 gap-2 flex flex-col  overflow-y-auto justify-between ' +
          (!isLargeScreen ? 'h-[calc(100vh-150px)]' : isManagement ? 'h-[calc(100vh-230px)]' : 'h-[calc(100vh-80px)]')
        }
      >
        <Form form={form} layout='vertical' initialValues={initialFilter} className='filter-form !z-59'>
          <div className='flex flex-col gap-2'>
            {/* Phone number */}
            <Form.Item
              label={
                <span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>Khách hàng</span>
              }
              name='customerId'
            >
              <Select<string>
                placeholder='Nhập số điện thoại hoặc tên '
                className='w-full'
                suffixIcon={<CaretDown color='black' size={18} />}
                allowClear={{
                  clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                }}
                showSearch
                filterOption={false}
                onSearch={handleCustomerPhoneSearch}
                loading={shouldLoadCustomers && isCustomersLoading}
                options={customers.map((customer) => ({
                  value: customer.id,
                  label: `${customer.BaseUser?.phoneNumber || 'N/A'} - ${customer.BaseUser?.name || 'N/A'}`,
                }))}
                onFocus={() => {
                  setShouldLoadCustomers(true);
                }}
                notFoundContent={
                  shouldLoadCustomers && isCustomersLoading ? (
                    <div className='flex justify-start items-center'>
                      <SpinnerGap size={18} weight='bold' className='text-[var(--primaryColor500)] animate-spin' />
                      <span className='ml-2'>Đang tải...</span>
                    </div>
                  ) : (
                    'Không có dữ liệu'
                  )
                }
              />
            </Form.Item>

            {/* Order code */}
            <Form.Item
              label={
                <span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>Mã phiếu thuê</span>
              }
              name='code'
            >
              <Input
                placeholder='Nhập mã phiếu thuê'
                allowClear={{
                  clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                }}
                className='w-full'
              />
            </Form.Item>

            {/* Order customer address */}
            <Form.Item
              label={<span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>Địa chỉ</span>}
              name='customerAddress'
            >
              <Input
                placeholder='Nhập địa chỉ'
                allowClear={{
                  clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                }}
                className='w-full'
              />
            </Form.Item>

            {/* Order description */}
            <Form.Item
              label={<span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>Mô tả</span>}
              name='description'
            >
              <Input
                placeholder='Nhập mô tả'
                allowClear={{
                  clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                }}
                className='w-full'
              />
            </Form.Item>

            {/* Rental date */}
            <Form.Item
              label={
                <span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>Ngày tạo</span>
              }
              name='createdAt'
            >
              <DatePicker
                className='w-full'
                placeholder='Chọn ngày tạo'
                format='DD/MM/YYYY'
                suffixIcon={<CalendarBlank size={18} className='text-[var(--textBlank100)]' />}
                allowClear={{
                  clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                }}
              />
            </Form.Item>
            <Form.Item
              label={
                <span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>Ngày thuê</span>
              }
              name='rentalStartDate'
            >
              <DatePicker
                className='w-full'
                placeholder='Chọn ngày thuê'
                format='DD/MM/YYYY'
                suffixIcon={<CalendarBlank size={18} className='text-[var(--textBlank100)]' />}
                allowClear={{
                  clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                }}
              />
            </Form.Item>

            {/* Status */}
            <Form.Item
              label={
                <span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>Trạng thái</span>
              }
              name='statusId'
            >
              <Select<string>
                placeholder='Tất cả trạng thái'
                className='w-full'
                suffixIcon={<CaretDown color='black' size={18} />}
                allowClear={{
                  clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                }}
                options={[
                  { value: '', label: 'Tất cả trạng thái' },
                  ...(statusesData?.rows || []).map((status) => ({
                    value: status.id,
                    label: status.name,
                  })),
                ]}
              />
            </Form.Item>

            {/* Price range slider */}
            <div className='mb-[16px]'>
              <p className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)] mb-2'>Khoảng giá</p>
              <Slider
                range
                min={0}
                max={15000000}
                value={priceRange}
                onChange={handlePriceRangeChange}
                className='my-2 mb-0'
                trackStyle={[{ backgroundColor: 'var(--primaryColor500)' }]}
                handleStyle={[
                  {
                    borderColor: 'var(--primaryColor500)',
                    backgroundColor: 'var(--primaryColor500)',
                    boxShadow: '0px 2px 5px rgba(38, 51, 77, 0.03)',
                  },
                  {
                    borderColor: 'var(--primaryColor500)',
                    backgroundColor: 'var(--primaryColor500)',
                    boxShadow: '0px 2px 5px rgba(38, 51, 77, 0.03)',
                  },
                ]}
                railStyle={{ backgroundColor: 'var(--primaryColor50)' }}
              />
              <div className='flex justify-between'>
                <div>
                  <span className='text-[12px] leading-[16px] font-medium text-[var(--primaryColor500)]'>
                    {formatPrice(priceRange[0])}
                  </span>
                  <span className='text-[12px] leading-[16px] font-medium text-[var(--primaryColor300)] ml-1'>VND</span>
                </div>
                <div>
                  <span className='text-[12px] leading-[16px] font-medium text-[var(--primaryColor500)]'>
                    {formatPrice(priceRange[1])}
                  </span>
                  <span className='text-[12px] leading-[16px] font-medium text-[var(--primaryColor300)] ml-1'>VND</span>
                </div>
              </div>
            </div>

            {/* Staff */}
            {role === 'admin' && (
              <Form.Item
                label={
                  <span className='text-[14px] leading-[20px] font-medium text-[var(--textBlack100)]'>
                    Nhân viên cho thuê
                  </span>
                }
                name='staffId'
              >
                <Select<string>
                  placeholder='Chọn nhân viên cho thuê'
                  className='w-full'
                  allowClear={{
                    clearIcon: <XCircle color='black' weight='fill' size={18} className='!-mt-0.5 !-ml-1.5' />,
                  }}
                  suffixIcon={<CaretDown color='black' size={18} />}
                  options={staffs.map((staff) => ({
                    value: staff.id,
                    label: staff.BaseUser?.name || 'N/A',
                  }))}
                  showSearch
                  filterOption={false}
                  onSearch={handleStaffSearch}
                  loading={shouldLoadStaffs && isStaffsLoading}
                  onFocus={() => {
                    setShouldLoadStaffs(true);
                  }}
                  notFoundContent={
                    shouldLoadStaffs && isStaffsLoading ? (
                      <div className='flex justify-start items-center'>
                        <SpinnerGap size={18} weight='bold' className='text-[var(--primaryColor500)] animate-spin' />
                        <span className='ml-2'>Đang tải...</span>
                      </div>
                    ) : (
                      'Không có dữ liệu'
                    )
                  }
                />
              </Form.Item>
            )}
          </div>
        </Form>

        <div className='flex gap-6 '>
          <ButtonCommon
            color='none'
            size='xs'
            radius='rounded'
            className='text-[var(--textBlack100)] '
            onClick={handleClearFilter}
          >
            Xóa bộ lọc
          </ButtonCommon>
          <ButtonCommon
            color='primary'
            size='xs'
            radius='rounded'
            onClick={handleApplyFilter}
            icon={<Funnel size={16} />}
            iconPosition='right'
            className='flex-1'
          >
            Áp dụng bộ lọc
          </ButtonCommon>
        </div>
      </div>
    </div>
  );
};

export default OrderFilter;

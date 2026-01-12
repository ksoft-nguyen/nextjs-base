'use client';

import React, { useState } from 'react';
import { OrderWithRelations, ReceiveMethod } from '@/app/types/order';
import { calculateRentalDays, formatDateNoTime, formatDate } from '@/app/utils';
import { Checkbox, DatePicker, Input, Modal } from 'antd';
import { checkDelayedRental } from '@/app/utils/order';
import { OrderStatusEnum } from '@/app/types/status';
import { useMediaQuery } from 'react-responsive';
import { PencilSimple, Calendar } from '@phosphor-icons/react';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';
import PaymentListCard from '../Card/PaymentListCard';
import { ButtonCommon } from '../Button/ButtonCommon';
interface InfoFieldProps {
  label: string;
  value: React.ReactNode;
  isHighlight?: boolean;
  isDelayed?: boolean;
  className?: string;
  isEditDate?: boolean;
  dateValue?: Date | null;
  minDate?: Date;
  maxDate?: Date;
  onDateChange?: (date: Date) => void;
  disabled?: boolean;
}

const InfoField: React.FC<InfoFieldProps> = ({
  label,
  value,
  isHighlight = false,
  isDelayed,
  className,
  isEditDate = false,
  dateValue = null,
  minDate,
  maxDate,
  onDateChange,
  disabled = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(dateValue);
  const [error, setError] = useState<string | null>(null);
  const handleEditClick = () => {
    setIsEditing(true);
    setSelectedDate(dateValue);
    setError(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSelectedDate(dateValue);
    setError(null);
  };

  const handleDateChange = (date: dayjs.Dayjs | null) => {
    if (!date) {
      setSelectedDate(null);
      return;
    }

    const newDate = date.hour(12).minute(0).second(0).millisecond(0).toDate();
    let hasError = false;

    // Kiểm tra ngày tối thiểu
    if (minDate && newDate < minDate) {
      setError(`Ngày phải sau ${formatDate(minDate)}`);
      hasError = true;
    }

    // Kiểm tra ngày tối đa
    if (maxDate && newDate > maxDate) {
      setError(`Ngày phải trước ${formatDate(maxDate)}`);
      hasError = true;
    }

    if (!hasError) {
      setError(null);
    }

    setSelectedDate(newDate);
  };

  const handleSave = () => {
    if (error || !selectedDate) {
      toast.error(error || 'Vui lòng chọn ngày');
      return;
    }

    if (onDateChange) {
      onDateChange(selectedDate);
    }

    setIsEditing(false);
  };
  return (
    <div className={className}>
      <div className='flex items-center justify-start'>
        <div className={'text-gray-500 mb-1 text-sm'}>{label}</div>
        {isEditDate && !isEditing && !disabled && (
          <PencilSimple
            size={28}
            weight='bold'
            className='ml-4 text-[var(--textBlack56)] cursor-pointer hover:text-[var(--textBlack100)] bg-gray-100 rounded-full p-1'
            onClick={handleEditClick}
          />
        )}
      </div>

      {isEditing ? (
        <div className='flex flex-col gap-2'>
          <DatePicker
            className='w-full'
            value={selectedDate ? dayjs(selectedDate) : null}
            format='DD/MM/YYYY'
            onChange={handleDateChange}
            allowClear={false}
            disabledDate={(current) => {
              if (minDate && current && current < dayjs(minDate)) {
                return true;
              }
              if (maxDate && current && current > dayjs(maxDate)) {
                return true;
              }
              return false;
            }}
            suffixIcon={<Calendar size={16} />}
          />

          {error && <div className='text-red-500 text-xs'>{error}</div>}

          <div className='flex gap-2 mt-1'>
            <button
              onClick={handleCancel}
              className='text-gray-500 px-2 py-1 bg-gray-100 rounded text-xs font-semibold cursor-pointer'
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              className='text-blue-500 px-2 py-1 bg-blue-100 rounded text-xs font-semibold cursor-pointer hover:text-blue-700'
              disabled={!!error}
            >
              Lưu
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`${
            isHighlight ? 'text-blue-500 !font-bold ' : isDelayed ? 'text-red-500 !font-bold ' : ''
          } font-medium`}
        >
          {value}
        </div>
      )}
    </div>
  );
};
const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <h2 className='text-lg font-bold text-[var(--textBlack100)] mb-4'>{title}</h2>
);

const OrderInfoPanel: React.FC<{
  order: OrderWithRelations;
  staffDisplay?: boolean;
  onUpdateDescription?: (orderId: string, description: string) => void;
  onUpdateCustomerAddress?: (orderId: string, customerAddress: string) => void;
  onUpdateDate?: (field: 'rentalStartDate' | 'rentalEndDate' | 'overdueReturnDate', date: Date) => void;
}> = ({ order, staffDisplay = false, onUpdateDescription, onUpdateCustomerAddress, onUpdateDate }) => {
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  const isDelayed = checkDelayedRental(order);
  const defaultString = '---';
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionValue, setDescriptionValue] = useState(order.description || '');
  const [isEditingCustomerAddress, setIsEditingCustomerAddress] = useState(false);
  const [customerAddressValue, setCustomerAddressValue] = useState(order.customerAddress || '');
  const [isOpen, setIsOpen] = useState(false);

  const handleEditDescription = () => {
    setDescriptionValue(order.description || '');
    setIsEditingDescription(true);
  };

  const handleEditCustomerAddress = () => {
    setCustomerAddressValue(order.customerAddress || '');
    setIsEditingCustomerAddress(true);
  };
  const handleViewPaymentHistory = () => {
    setIsOpen(true);
  };
  // Hàm xử lý khi lưu mô tả
  const handleSaveDescription = async () => {
    if (onUpdateDescription) {
      try {
        await onUpdateDescription(order.id, descriptionValue);
        setIsEditingDescription(false);
        toast.success('Cập nhật mô tả thành công');
      } catch (error) {
        toast.error('Không thể cập nhật mô tả');
        console.error(error);
      }
    } else {
      setIsEditingDescription(false);
    }
  };

  const handleSaveCustomerAddress = async () => {
    if (onUpdateCustomerAddress) {
      try {
        await onUpdateCustomerAddress(order.id, customerAddressValue);
        setIsEditingCustomerAddress(false);
        toast.success('Cập nhật địa chỉ thành công');
      } catch (error) {
        toast.error('Không thể cập nhật địa chỉ');
        console.error(error);
      }
    } else {
      setIsEditingCustomerAddress(false);
    }
  };

  // Hàm xử lý khi hủy chỉnh sửa
  const handleCancelEdit = () => {
    setIsEditingDescription(false);
    setDescriptionValue(order.description || '');
  };
  const handleCancelEditAddress = () => {
    setIsEditingCustomerAddress(false);
    setCustomerAddressValue(order.customerAddress || '');
  };
  return (
    <div
      className={
        'bg-white  rounded-lg scrollbar-hide overflow-y-auto ' +
        (staffDisplay ? 'h-[calc(100vh-230px)] shadow-sm border border-gray-100' : 'flex-1')
      }
    >
      {/* Customer Information */}
      <div
        className={staffDisplay ? (isDesktop ? ' !py-4 p-6' : ' !py-2 p-4') : isDesktop ? ' !py-2 p-4' : ' !py-2 px-0'}
      >
        {staffDisplay && <SectionHeader title={'Thông tin đơn hàng'} />}

        <div
          className={
            'grid   px-2 ' +
            (staffDisplay
              ? isDesktop
                ? 'grid-cols-4 mb-4 gap-3'
                : 'grid-cols-3 mb-2 gap-2'
              : isDesktop
              ? ' grid-cols-3 mb-4 gap-3'
              : 'grid-cols-2 mb-2 gap-2')
          }
        >
          <InfoField
            label={isDesktop ? 'Họ và tên' : 'Họ tên'}
            value={order.Customer?.BaseUser?.name || defaultString}
          />
          <InfoField
            label={isDesktop ? 'Mã khách hàng' : 'Mã KH'}
            value={order.Customer?.BaseUser?.code || defaultString}
          />
          <InfoField label={'Số điện thoại'} value={order.Customer?.BaseUser?.phoneNumber || defaultString} />
          <div className={'md:col-span-2 lg:col-span-1'}>
            <InfoField label={'Email'} value={order.Customer?.BaseUser?.email || defaultString} isHighlight={true} />
          </div>
        </div>
        {/* <div className='mb-4 px-2'>
          <InfoField label={'Địa chỉ'} value={order.Customer?.BaseUser?.address || defaultString} />
        </div> */}

        <div className={'px-2 ' + (staffDisplay ? ' mb-6 ' : ' mb-3')}>
          {isEditingCustomerAddress ? (
            <div className='flex flex-col gap-2'>
              <div className='flex justify-between items-center mb-1'>
                <span className='text-gray-500 text-sm'>Địa chỉ</span>
              </div>
              <Input.TextArea
                value={customerAddressValue}
                onChange={(e) => setCustomerAddressValue(e.target.value)}
                rows={3}
                placeholder='Nhập địa chỉ...'
                className='w-full !max-w-[300px]'
              />
              <div className='flex gap-2'>
                <button
                  onClick={handleCancelEdit}
                  className='text-gray-500 px-2 py-1 bg-gray-100 rounded font-semibold cursor-pointer text-md '
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveCustomerAddress}
                  className='text-blue-500 px-2 py-1 bg-blue-100 rounded text-md font-semibold cursor-pointer hover:text-blue-700'
                >
                  Lưu
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className='flex items-center mb-1'>
                <span className='text-gray-500 text-sm'>Địa chỉ</span>
                {staffDisplay && (
                  <PencilSimple
                    size={28}
                    weight='bold'
                    className='ml-4 text-[var(--textBlack56)] cursor-pointer hover:text-[var(--textBlack100)] bg-gray-100 rounded-full p-1'
                    onClick={handleEditCustomerAddress}
                  />
                )}
              </div>
              <div className='font-medium'>{order.customerAddress || defaultString}</div>
            </div>
          )}
        </div>

        <div className={'px-2 ' + (staffDisplay ? ' mb-6 ' : ' mb-3')}>
          {isEditingDescription ? (
            <div className='flex flex-col gap-2'>
              <div className='flex justify-between items-center mb-1'>
                <span className='text-gray-500 text-sm'>Mô tả</span>
              </div>
              <Input.TextArea
                value={descriptionValue}
                onChange={(e) => setDescriptionValue(e.target.value)}
                rows={3}
                placeholder='Nhập mô tả...'
                className='w-full !max-w-[300px]'
              />
              <div className='flex gap-2'>
                <button
                  onClick={handleCancelEdit}
                  className='text-gray-500 px-2 py-1 bg-gray-100 rounded font-semibold cursor-pointer text-md '
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveDescription}
                  className='text-blue-500 px-2 py-1 bg-blue-100 rounded text-md font-semibold cursor-pointer hover:text-blue-700'
                >
                  Lưu
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className='flex items-center mb-1'>
                <span className='text-gray-500 text-sm'>Mô tả</span>
                {staffDisplay && (
                  <PencilSimple
                    size={28}
                    weight='bold'
                    className='ml-4 text-[var(--textBlack56)] cursor-pointer hover:text-[var(--textBlack100)] bg-gray-100 rounded-full p-1'
                    onClick={handleEditDescription}
                  />
                )}
              </div>
              <div className='font-medium'>{order.description || defaultString}</div>
            </div>
          )}
        </div>

        {order.customerId && (
          <div
            className={
              'px-2 ' +
              (staffDisplay ? ' mb-6 ' : ' mb-3 ') +
              (order.Status?.code === OrderStatusEnum.PURCHASED ? ' !mb-0 ' : '')
            }
          >
            <label className='flex items-center'>
              <Checkbox checked={order.customerId !== null} className='mr-2 checkbox-disabled cursor-not-allowed' />
              <span className='ml-2 text-sm text-gray-700'>
                {isDesktop ? 'Lưu thông tin khách hàng' : 'Lưu thông tin '}
              </span>
            </label>
          </div>
        )}

        <div
          className={
            'grid  gap-4  px-2  ' +
            (staffDisplay
              ? isDesktop
                ? ' grid-cols-4 mb-4'
                : 'grid-cols-3 mb-2'
              : isDesktop
              ? ' grid-cols-3 mb-4'
              : 'grid-cols-2 mb-2')
          }
        >
          {order.type === 'RENT' && (
            <>
              <InfoField
                label='Ngày thuê'
                value={formatDate(order.rentalStartDate) || defaultString}
                isEditDate={staffDisplay}
                dateValue={order.rentalStartDate}
                maxDate={order.rentalEndDate || undefined}
                onDateChange={(newDate) => {
                  if (onUpdateDate) {
                    onUpdateDate('rentalStartDate', newDate);
                  }
                }}
                disabled={
                  (order.Status?.code !== OrderStatusEnum.DEPOSITED &&
                    order.Status?.code !== OrderStatusEnum.RENTING) ||
                  (order.Status?.code === OrderStatusEnum.RENTING && order.overdueReturnDate !== null)
                }
              />
              <InfoField
                label='Ngày trả'
                value={formatDate(order.rentalEndDate) || defaultString}
                isEditDate={staffDisplay}
                dateValue={order.rentalEndDate}
                minDate={order.rentalStartDate || undefined} // Ngày trả phải sau ngày thuê
                maxDate={order.overdueReturnDate || undefined} // Nếu có gia hạn, ngày trả phải trước ngày gia hạn
                onDateChange={(newDate) => {
                  if (onUpdateDate) {
                    onUpdateDate('rentalEndDate', newDate);
                  }
                }}
                disabled={
                  (order.Status?.code !== OrderStatusEnum.DEPOSITED &&
                    order.Status?.code !== OrderStatusEnum.RENTING) ||
                  (order.Status?.code === OrderStatusEnum.RENTING && order.overdueReturnDate !== null)
                }
              />
              <InfoField
                label='Thời gian thuê'
                value={`${calculateRentalDays(order.rentalStartDate, order.rentalEndDate)} ngày ` || defaultString}
              />
            </>
          )}

          {order.type === 'SALE' && (
            <InfoField
              className='col-span-2 mt-2'
              label='Ngày mua'
              value={formatDate(order.createdAt) || defaultString}
            />
          )}
          {isDelayed && (
            <InfoField
              label='Thời gian trễ'
              isDelayed
              value={`${calculateRentalDays(order.rentalEndDate, new Date())} ngày ` || defaultString}
            />
          )}
        </div>

        {order.overdueReturnDate !== null && (
          <div
            className={
              'grid  gap-4  px-2  ' +
              (staffDisplay
                ? isDesktop
                  ? ' grid-cols-4 mb-4'
                  : 'grid-cols-3 mb-2'
                : isDesktop
                ? ' grid-cols-3 mb-4'
                : 'grid-cols-2 mb-2')
            }
          >
            {order.type === 'RENT' && (
              <>
                <InfoField
                  label='Gia hạn tới'
                  value={formatDate(order.overdueReturnDate) || defaultString}
                  isEditDate={staffDisplay}
                  dateValue={order.overdueReturnDate}
                  minDate={order.rentalEndDate || undefined}
                  onDateChange={(newDate) => {
                    if (onUpdateDate) {
                      onUpdateDate('overdueReturnDate', newDate);
                    }
                  }}
                  disabled={true} // Disable if order is cancelled
                />
                <InfoField
                  label='Gia hạn thêm'
                  value={`${calculateRentalDays(order.rentalEndDate, order.overdueReturnDate)} ngày ` || defaultString}
                />
              </>
            )}
            {isDelayed && (
              <InfoField
                label='Thời gian trễ'
                isDelayed
                value={`${calculateRentalDays(order.rentalEndDate, new Date())} ngày ` || defaultString}
              />
            )}
          </div>
        )}
        {order.Status?.code === OrderStatusEnum.CANCELLED_ORDER && (
          <div
            className={
              'grid  gap-4  px-2  ' +
              (staffDisplay
                ? isDesktop
                  ? ' grid-cols-4 mb-4'
                  : 'grid-cols-3 mb-2'
                : isDesktop
                ? ' grid-cols-3 mb-4'
                : 'grid-cols-2 mb-2')
            }
          >
            <InfoField label='Ngày hủy' isDelayed={true} value={formatDate(order.updatedAt) || defaultString} />
            <InfoField
              label='Lý do hủy đơn'
              value={order.cancelReason || defaultString}
              className='lg:col-span-3 md:col-span-2 col-span-1'
              isDelayed={true}
            />
          </div>
        )}
        {/* {order.isNotify && (
          <div className={'mb-2 px-2'}>
            <label className='flex items-center'>
              <Checkbox checked={order.isNotify} className='mr-2 checkbox-disabled cursor-not-allowed' />
              <span className='ml-2 text-sm text-gray-700'>Thông báo nhắc trả hàng trước 1 ngày qua Zalo</span>
            </label>
          </div>
        )} */}
        <div className='px-2'>
          <InfoField
            label='Phương thức nhận hàng'
            isHighlight={true}
            value={order.receiveMethod === ReceiveMethod.DELIVERY ? 'Giao hàng' : 'Nhận tại cửa hàng'}
          />
        </div>

        {order.OrderPayments && order.OrderPayments.length > 0 && (
          <div className='px-2'>
            <ButtonCommon
              color='none'
              size='md'
              className='max-w-fit !p-0 font-bold text-[var(--sematicErrorColor500)] '
              onClick={handleViewPaymentHistory}
              disabled={!order.OrderPayments || order.OrderPayments.length === 0}
            >
              Xem lịch sử thanh toán
            </ButtonCommon>
          </div>
        )}
      </div>

      {staffDisplay === true && (
        <>
          <div className='w-full h-[10px] bg-[var(--bgGrey)]' />
          <div className='mt-8 px-4 pb-6 bg-white'>
            <SectionHeader title='Thông tin nhân viên tạo đơn' />

            <div className='grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 xl:gap-4 md:gap-2 mb-4 px-2'>
              <InfoField label='Họ và tên' value={order.Staff?.BaseUser.name || defaultString} />
              <InfoField label='Mã nhân viên' value={order.Staff?.BaseUser.code || defaultString} />
              <InfoField label='Số điện thoại' value={order.Staff?.BaseUser.phoneNumber || defaultString} />
            </div>

            <div className='grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 xl:gap-4 md:gap-2 px-2'>
              <InfoField label='Ca' value={defaultString} />
              <InfoField
                label='Thời gian'
                value={isDesktop ? formatDate(order.createdAt) : formatDateNoTime(order.createdAt) || defaultString}
              />
            </div>
          </div>
        </>
      )}
      <Modal open={isOpen} centered onCancel={() => setIsOpen(false)} width={isDesktop ? 800 : '100%'} footer={null}>
        <PaymentListCard payments={order.OrderPayments || []} className='max-h-[95vh] overflow-y-auto' />
      </Modal>
    </div>
  );
};

export default OrderInfoPanel;

'use client';

import React, { useMemo } from 'react';
import { OrderWithRelations, OrderTypeEnum } from '@/app/types/order';
import { OrderStatusEnum, OrderStatusColorMap, OrderStatusNameMap } from '@/app/types/status';
import { Info, CalendarBlank } from '@phosphor-icons/react';
import { tv } from 'tailwind-variants';

import { ButtonCommon } from '../Button/ButtonCommon';
import { calculateRentalDays, formatDate, formatDateNoTime, formatPrice } from '@/app/utils';
import { checkDelayedRental } from '@/app/utils/order';
import { useMediaQuery } from 'react-responsive';
import { OrderPaymentTypeEnum } from '@/app/types/orderPayment';
// import { subDays } from 'date-fns';
// import { useRouter } from 'next/navigation';
export const statusBar = tv({
  base: 'w-2 self-stretch rounded',
  variants: {
    status: {
      [OrderStatusEnum.DEPOSITED]: 'bg-[var(--primaryColor500)]',
      [OrderStatusEnum.RENTING]: 'bg-[var(--tealColor700)]',
      [OrderStatusEnum.RETURNED]: 'bg-[var(--textBlack56)]',
      [OrderStatusEnum.CANCELLED_DEPOSIT]: 'bg-[var(--sematicErrorColor500)]',
      [OrderStatusEnum.PURCHASED]: 'bg-[var(--secondaryColor500)]',
      [OrderStatusEnum.CANCELLED_ORDER]: 'bg-[var(--sematicErrorColor500)]',
      delayed: 'bg-[var(--sematicErrorColor500)]',
    },
  },
  defaultVariants: {
    status: OrderStatusEnum.RENTING,
  },
});

export const statusDot = tv({
  base: 'w-1.5 h-1.5 rounded-full',
  variants: {
    status: {
      [OrderStatusEnum.DEPOSITED]: 'bg-[var(--primaryColor500)]',
      [OrderStatusEnum.RENTING]: 'bg-[var(--tealColor700)]',
      [OrderStatusEnum.RETURNED]: 'bg-[var(--textBlack56)]',
      [OrderStatusEnum.CANCELLED_DEPOSIT]: 'bg-[var(--sematicErrorColor500)]',
      [OrderStatusEnum.PURCHASED]: 'bg-[var(--secondaryColor500)]',
      [OrderStatusEnum.CANCELLED_ORDER]: 'bg-[var(--sematicErrorColor500)]',
      delayed: 'bg-[var(--sematicErrorColor500)]',
    },
  },
  defaultVariants: {
    status: OrderStatusEnum.RENTING,
  },
});

export const statusText = tv({
  base: 'text-sm font-bold',
  variants: {
    status: {
      [OrderStatusEnum.DEPOSITED]: 'text-[var(--primaryColor500)]',
      [OrderStatusEnum.RENTING]: 'text-[var(--tealColor700)]',
      [OrderStatusEnum.RETURNED]: 'text-[var(--textBlack56)]',
      [OrderStatusEnum.CANCELLED_DEPOSIT]: 'text-[var(--sematicErrorColor500)]',
      [OrderStatusEnum.PURCHASED]: 'text-[var(--secondaryColor500)]',
      [OrderStatusEnum.CANCELLED_ORDER]: 'text-[var(--sematicErrorColor500)]',
      delayed: 'text-[var(--sematicErrorColor500)]',
    },
  },
  defaultVariants: {
    status: OrderStatusEnum.RENTING,
  },
});
export const dateDisplay = tv({
  base: 'h-8 px-4 py-2.5 rounded-full flex items-center gap-2',
  variants: {
    variant: {
      default: 'bg-black/5',
      error: 'bg-rose-50',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export const dateIcon = tv({
  base: 'text-xl',
  variants: {
    variant: {
      default: 'text-black',
      error: 'text-[var(--sematicErrorColor500)]',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export const dateText = tv({
  base: 'text-center text-sm leading-tight',
  variants: {
    variant: {
      default: 'text-black',
      error: 'text-[var(--sematicErrorColor500)]',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Chip styling for consistent appearance
export const chipStyle = 'h-8 px-4 py-2.5 bg-black/5 rounded-full flex items-center justify-center';
export const chipText = 'text-center text-black text-sm leading-tight';

export interface OrderCardProps {
  order: OrderWithRelations;
  onCancelDepoisit?: () => void;
  onReceiveAndPay?: () => void;
  onRemind?: () => void;
  onReturnConfirm?: () => void;
  productCount?: number;
  className?: string;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  // onCancelDepoisit,
  // onReceiveAndPay,
  // onRemind,
  onReturnConfirm,
  productCount = 0,
  className = '',
}) => {
  const isDelayed = checkDelayedRental(order);
  const effectiveStatus = isDelayed ? 'delayed' : order.Status?.code || OrderStatusEnum.RENTING;
  const isLargeScreen = useMediaQuery({ minWidth: 1280 });
  const rentalDays = calculateRentalDays(order.rentalStartDate, order.rentalEndDate);
  const depositPayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.COC) || [];
  }, [order?.OrderPayments]);
  const extraFeePayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.PHU_THU) || [];
  }, [order?.OrderPayments]);
  const refundPayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.HOAN_TIEN) || [];
  }, [order?.OrderPayments]);
  const salePayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.BAN_HANG) || [];
  }, [order?.OrderPayments]);
  const totalDeposit = useMemo(() => {
    return depositPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [depositPayments]);

  const totalExtraFee = useMemo(() => {
    return extraFeePayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [extraFeePayments]);
  const totalRefund = useMemo(() => {
    return refundPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [refundPayments]);
  const totalSale = useMemo(() => {
    return salePayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [salePayments]);

  productCount = order.OrderItems?.reduce((count, item) => count + (item.quantity || 0), 0) || productCount;
  return (
    <div className={'w-full px-6 py-3 rounded-lg flex flex-col gap-3 ' + (className || '')}>
      {/* Header */}
      <div className='flex justify-between items-start'>
        <div className='flex items-center gap-4'>
          {/* Status bar */}
          <div
            className={statusBar({
              status: effectiveStatus as OrderStatusEnum,
            })}
          ></div>

          <div className='flex flex-col gap-2'>
            {/* Order code and customer name */}
            <div className='flex items-center gap-2'>
              <span className='text-black text-base font-bold'>{order.code}</span>
              <span className='text-black text-base font-bold'>-</span>
              <span className='text-black text-base font-bold'>{order.customerName}</span>

              {/* Status indicator */}
              <div className='flex items-center gap-2 ml-2'>
                <div
                  className='w-3 h-3 p-[3px] rounded-md flex items-center'
                  style={{
                    background: isDelayed
                      ? 'radial-gradient(ellipse 50% 50% at 50% 50%, #FF5454 0%, rgba(59, 130, 246, 0) 100%)'
                      : `radial-gradient(ellipse 50% 50% at 50% 50%, ${
                          OrderStatusColorMap[order.Status?.code || '']
                        } 0%, rgba(59, 130, 246, 0) 100%)`,
                  }}
                >
                  <div
                    className={statusDot({
                      status: effectiveStatus as OrderStatusEnum,
                    })}
                  ></div>
                </div>
                <span
                  className={statusText({
                    status: effectiveStatus as OrderStatusEnum,
                  })}
                >
                  {isDelayed ? 'Đơn thuê trễ hẹn' : OrderStatusNameMap[order.Status?.code || '']}
                </span>
              </div>
            </div>

            <div className='flex items-start gap-2'>
              {/* Rental days */}
              {order.type === OrderTypeEnum.RENT && (
                <div className={chipStyle}>
                  <span className={chipText}>Thuê {rentalDays} ngày</span>
                </div>
              )}

              {/* Product count */}
              <div className={chipStyle}>
                <span className={chipText}>{productCount} sản phẩm</span>
              </div>

              {/* Total price */}
              <div className={chipStyle}>
                <span className={chipText}>
                  Tổng:{' '}
                  {formatPrice(
                    Number(totalSale) +
                      Number(totalDeposit || 0) +
                      Number(totalExtraFee || 0) -
                      Number(totalRefund || 0)
                  )}{' '}
                  VND
                </span>
              </div>

              {totalDeposit > 0 && (
                <div className={chipStyle}>
                  <span className={chipText}>Cọc: {formatPrice(Number(totalDeposit || 0))} VND</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detail button */}

        <ButtonCommon
          as='a'
          href={`/management/list-order/return?orderId=${order.id}`}
          // target='_blank'
          color='none'
          size='md'
          radius='rounded'
          icon={<Info size={16} />}
          iconPosition='right'
          onClick={onReturnConfirm}
          className='text-black '
        >
          Chi tiết
        </ButtonCommon>
      </div>

      {/* Divider */}
      <div className='h-0 border-t border-black/10'></div>

      {/* Footer */}
      <div className='flex justify-between items-center'>
        <div className='flex items-center gap-6'>
          {/* Start date */}
          {order.type === OrderTypeEnum.RENT ? (
            <>
              <div className='flex items-center gap-2'>
                <span className='text-black/60 text-sm leading-tight'>Thuê từ ngày</span>
                <div className={dateDisplay()}>
                  <CalendarBlank size={20} className={dateIcon()} />
                  <span className={dateText()}>
                    {isLargeScreen ? formatDate(order.rentalStartDate) : formatDateNoTime(order.rentalStartDate)}
                  </span>
                </div>
              </div>

              {/* End date */}
              <div className='flex items-center gap-2'>
                <span className='text-black/60 text-sm leading-tight'>Đến ngày</span>
                <div
                  className={dateDisplay({
                    variant: isDelayed ? 'error' : 'default',
                  })}
                >
                  <CalendarBlank
                    size={20}
                    className={dateIcon({
                      variant: isDelayed ? 'error' : 'default',
                    })}
                  />
                  <span
                    className={dateText({
                      variant: isDelayed ? 'error' : 'default',
                    })}
                  >
                    {isLargeScreen ? formatDate(order.rentalEndDate) : formatDateNoTime(order.rentalEndDate)}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className='flex items-center gap-2'>
              <span className='text-black/60 text-sm leading-tight'>Mua ngày</span>
              <div className={dateDisplay()}>
                <CalendarBlank size={20} className={dateIcon()} />
                <span className={dateText()}>
                  {isLargeScreen ? formatDate(order.createdAt) : formatDate(order.createdAt)}
                </span>
              </div>
            </div>
          )}
        </div>
        {/* Action buttons */}
        <div className='flex items-center gap-6'>
          {order.Status?.code === OrderStatusEnum.RENTING && (
            <>
              <ButtonCommon
                as='a'
                href={`/management/list-order/return?orderId=${order.id}`}
                color='primary'
                size='md'
                radius='rounded'
                onClick={onReturnConfirm}
                className='2xl:w-56 w-fit w-fit'
              >
                Xác nhận trả đồ
              </ButtonCommon>
            </>
          )}
          {order.Status?.code === OrderStatusEnum.DEPOSITED && (
            <ButtonCommon
              as='a'
              href={`/management/list-order/return?orderId=${order.id}`}
              color='primary'
              size='md'
              radius='rounded'
              onClick={onReturnConfirm}
              // isDisabled={!isDateBeforeToday(subDays(order.rentalStartDate || new Date(), 1))}
              className='2xl:w-56 w-fit w-fit !bg-[var(--sematicSuccessColor500)]'
            >
              Nhận hàng & thanh toán
            </ButtonCommon>
          )}

          {/* {isDelayed && (
            <ButtonCommon
              color='soft'
              size='md'
              radius='rounded'
              onClick={onRemind}
              className='font-medium !bg-[var(--primaryColor50)] text-[var(--primaryColor500)]'
            >
              Nhắc trả đồ
            </ButtonCommon>
          )} */}
          {/* {isDelayedDeposit && (
            <ButtonCommon
              color='soft'
              size='md'
              radius='rounded'
              onClick={onCancelDepoisit}
              className='font-medium !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)]'
            >
              Bỏ cọc
            </ButtonCommon>
          )} */}
        </div>
      </div>
      {(order?.customerAddress || '').length > 0 && <div className='gap-2 italic'>Địa chỉ: {order.customerAddress}</div>}
      {(order?.description || '').length > 0 && <div className='gap-2 italic'>Ghi chú: {order.description}</div>}
    </div>
  );
};

export default OrderCard;

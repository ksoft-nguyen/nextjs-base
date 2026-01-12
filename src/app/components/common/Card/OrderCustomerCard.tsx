import { OrderTypeEnum, OrderWithRelations } from '@/app/types/order';
import { calculateRentalDays, formatDate, formatPrice, isDateBeforeToday } from '@/app/utils';
import { dateDisplay, dateIcon, dateText, statusDot, statusText, statusBar, chipStyle, chipText } from './OderCard';
import { CalendarBlank, Info } from '@phosphor-icons/react';
import { OrderStatusColorMap, OrderStatusEnum, OrderStatusNameMap } from '@/app/types/status';
import { checkDelayedRental } from '@/app/utils/order';
import { ButtonCommon } from '../Button/ButtonCommon';

export interface OrderCardCustomerProps {
  order: OrderWithRelations;
  productCount?: number;
  className?: string;
  onReturnConfirm?: () => void;
}
const OrderCardCustomer: React.FC<OrderCardCustomerProps> = ({ order, productCount = 0, className = '', onReturnConfirm }) => {
  const isDelayed = checkDelayedRental(order);
  const isDelayedDeposit = order.Status?.code === OrderStatusEnum.DEPOSITED && isDateBeforeToday(order.pickupDate);
  const effectiveStatus = isDelayed || isDelayedDeposit ? 'delayed' : order.Status?.code || OrderStatusEnum.RENTING;
  const rentalDays = calculateRentalDays(order.rentalStartDate, order.rentalEndDate);
  
  return (
    <>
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
                      background:
                        isDelayed || isDelayedDeposit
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
                    {isDelayed
                      ? 'Đơn thuê trễ hẹn'
                      : isDelayedDeposit
                      ? 'Đơn cọc bị trễ'
                      : OrderStatusNameMap[order.Status?.code || '']}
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
                  <span className={chipText}>{formatPrice(order.total)} VND</span>
                </div>
                <div className='flex justify-between items-center'>
                  <div className='flex items-center gap-6'>
                    {/* Start date */}
                    <div className='flex items-center gap-2'>
                      <span className='text-black/60 text-sm leading-tight'>Thuê từ ngày</span>
                      <div className={dateDisplay()}>
                        <CalendarBlank size={20} className={dateIcon()} />
                        <span className={dateText()}>{formatDate(order.rentalStartDate)}</span>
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
                          {formatDate(order.rentalEndDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Detail button */}
          <ButtonCommon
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
      </div>
    </>
  );
};

export default OrderCardCustomer;

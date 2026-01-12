'use client';

import React, { useState } from 'react';
import { Printer, ShoppingCartIcon } from '@phosphor-icons/react';
import MemberRankBadge from '../Badge/MembershipTierBadge';
import { OrderWithRelations } from '@/app/types/order';
import { formatPrice } from '@/app/utils';
import { OrderStatusColorMap, OrderStatusEnum, OrderStatusNameMap } from '@/app/types/status';
import { ButtonCommon } from '../Button/ButtonCommon';
import Invoice from '../Invoice/InvoiceOrder';
import { checkDelayedRental } from '@/app/utils/order';
import { useMediaQuery } from 'react-responsive';
import { useRouter } from 'next/navigation';
import { useCart } from '@/app/context/cartContext';
import { useSessionReady } from '@/app/hooks/useSessionReady';
import { ROLE } from '@/app/types';
interface OrderHeaderProps {
  order: OrderWithRelations;
  onPrintInvoice?: () => void;
}

const OrderHeader: React.FC<OrderHeaderProps> = ({ order }) => {
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  const statusCode = order.Status?.code || '';
  const isDelayed = checkDelayedRental(order);
  const router = useRouter();
  const { createNewCartWithOrder } = useCart();
  const {id, role} = useSessionReady();
  // Get customer details and render correctly even if there's no customer
  const customerName = order.Customer?.BaseUser?.name || order.customerName || '';
  const points = order.Customer?.points || 0; // Example points, should come from API

  const memberRank = order.Customer?.MemberRank;
  const tierName = memberRank?.name;

  // Get status color and name from the maps
  const statusColor = isDelayed
    ? 'var(--sematicErrorColor500)'
    : OrderStatusColorMap[statusCode] || 'var(--textBlack56)';
  const statusName = isDelayed
    ? isDesktop
      ? 'Đang thuê trễ hạn'
      : 'Trễ hạn'
    : OrderStatusNameMap[statusCode] || order.Status?.name || '';
  const [showInvoice, setShowInvoice] = useState(false);

  const onChangeOrder = () => {
    // navigate to shop
    createNewCartWithOrder(order);
    router.push('/shop');
  };

  return (
    <header className='h-16 px-6 bg-white shadow-[1px_1px_10px_0px_rgba(0,0,0,0.15)] flex justify-between items-center'>
      {/* Left side - Order information */}
      <div className={isDesktop ? 'flex items-center gap-4 text-sm' : 'flex items-center gap-3 text-xs'}>
        {/* Order Code */}
        <div className='flex items-center xl:gap-3 gap-1 '>
          <span className='text-black/60  font-normal'>{isDesktop ? 'Mã đơn hàng:' : 'MĐH:'}</span>
          <span className='text-black/80  font-medium'>{order.code}</span>
        </div>

        {/* Customer Name */}
        {customerName && (
          <div className='flex items-center xl:gap-3 gap-1 '>
            <span className='text-black/60  font-normal'>{isDesktop ? 'Tên khách hàng:' : 'TKH:'}</span>
            <span className='text-black/80  font-medium'>{customerName}</span>
          </div>
        )}

        {/* Points */}
        {order.Customer && order.Customer.points && (
          <div className='flex items-center xl:gap-3 gap-1 '>
            <span className='text-black/60  font-normal'>{isDesktop ? 'Điểm tích luỹ:' : 'Tích lũy:'}</span>
            <span className='text-black/80  font-medium'>
              {formatPrice(Math.round(points))} {isDesktop ? 'VNĐ' : 'đ'}
            </span>
          </div>
        )}

        {/* Member Rank Badge */}
        {memberRank && (
          <MemberRankBadge color={memberRank?.color} type={memberRank?.key} name={tierName || 'chưa cập nhật'} />
        )}

        {/* Order Status Badge */}
        <div
          className={
            'h-8  rounded-full flex justify-center items-center ' + (isDesktop ? ' px-3 text-sm' : ' px-2 text-xs')
          }
          style={{ backgroundColor: statusColor }}
        >
          <span className='text-white font-medium'>{statusName}</span>
        </div>
      </div>

      {/* Right side - Print invoice button */}
      <div hidden={(id !== order.staffId && role === ROLE.STAFF)}>
        {statusCode === OrderStatusEnum.DEPOSITED && (
          <ButtonCommon
            className='mr-2'
            color=''
            radius='rounded'
            size='sm'
            onClick={() => onChangeOrder()}
            icon={<ShoppingCartIcon weight='duotone' size={20} />}
          >
            Chỉnh sửa giỏ hàng
          </ButtonCommon>
        )}
        <ButtonCommon
          color='soft'
          radius='rounded'
          size='sm'
          onClick={() => setShowInvoice(true)}
          icon={<Printer size={20} className='text-black' />}
        >
          In hoá đơn
        </ButtonCommon>
      </div>
      <Invoice
        order={order}
        open={showInvoice}
        onClose={() => setShowInvoice(false)}
        onPrint={() => setShowInvoice(false)}
      />
    </header>
  );
};

export default OrderHeader;

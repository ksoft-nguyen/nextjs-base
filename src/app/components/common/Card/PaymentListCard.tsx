'use client';

import { ClockCounterClockwise, Money, Bank } from '@phosphor-icons/react';
import React from 'react';
import { OrderPayment, OrderPaymentTypeEnum } from '@/app/types/orderPayment';
import { PaymentMethodEnum } from '@/app/types/payment';
import { formatDate, formatPrice } from '@/app/utils';

interface PaymentListCardProps {
  payments: OrderPayment[];
  className?: string;
}

// Helper function để lấy icon phù hợp với từng loại thanh toán
// const getPaymentIcon = (paymentType: OrderPaymentTypeEnum) => {
//   switch (paymentType) {
//     case OrderPaymentTypeEnum.BAN_HANG:
//       return <ShoppingBag size={20} weight='fill' className='text-emerald-500' />;
//     case OrderPaymentTypeEnum.COC:
//       return <Wallet size={20} weight='fill' className='text-amber-500' />;
//     case OrderPaymentTypeEnum.PHU_THU:
//       return <Receipt size={20} weight='fill' className='text-rose-500' />;
//     default:
//       return <CreditCard size={20} weight='fill' className='text-gray-500' />;
//   }
// };

// Helper function để lấy màu badge phù hợp với từng loại thanh toán
const getPaymentTagColor = (paymentType: OrderPaymentTypeEnum) => {
  switch (paymentType) {
    case OrderPaymentTypeEnum.BAN_HANG:
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case OrderPaymentTypeEnum.COC:
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case OrderPaymentTypeEnum.PHU_THU:
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case OrderPaymentTypeEnum.HOAN_TIEN:
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

const getPaymentTitle = (payment: OrderPayment): string => {
  switch (payment.type) {
    case OrderPaymentTypeEnum.BAN_HANG:
      return 'Thanh toán nhận hàng';
    case OrderPaymentTypeEnum.COC:
      return `Thanh toán cọc`;
    case OrderPaymentTypeEnum.PHU_THU:
      return 'Thanh toán phụ thu';
    case OrderPaymentTypeEnum.HOAN_TIEN:
      return 'Thanh toán hoàn tiền';
    default:
      return `Thanh toán`;
  }
};

const PaymentListCard: React.FC<PaymentListCardProps> = ({ payments, className = '' }) => {
  const sortedPayments = [...payments].sort((a, b) => {
    return new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime();
  });

  return (
    <section className={`p-3 bg-white rounded-2xl ${className}`}>
      {/* Header */}
      <header className='px-2 py-2.5 bg-black/5 rounded-lg flex items-center gap-2.5 mb-3 max-w-fit'>
        <ClockCounterClockwise size={20} weight='bold' className='text-blue-500' />
        <h3 className='text-blue-500 text-sm font-bold leading-tight'>Lịch sử thanh toán của đơn hàng</h3>
      </header>

      {/* Payment list */}
      {sortedPayments.length === 0 ? (
        <p className='text-center py-4 text-gray-500'>Chưa có thanh toán nào</p>
      ) : (
        <ul className='space-y-3'>
          {sortedPayments.map((payment) => (
            <li key={payment.id} className='px-6 py-3 border-b border-black/5'>
              <div className='grid grid-cols-[1fr_auto] gap-2.5'>
                {/* Left side: Title and payment method */}
                <div>
                  <div className='flex items-center gap-2 mb-2'>
                    <h4 className='text-black text-sm font-bold leading-tight'>{getPaymentTitle(payment)}</h4>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${getPaymentTagColor(payment.type)}`}>
                      {payment.type === OrderPaymentTypeEnum.BAN_HANG && 'Tiền hàng'}
                      {payment.type === OrderPaymentTypeEnum.COC && 'Cọc'}
                      {payment.type === OrderPaymentTypeEnum.PHU_THU && 'Phụ thu'}
                      {payment.type === OrderPaymentTypeEnum.HOAN_TIEN && 'Hoàn tiền'}
                    </span>
                  </div>

                  <div className='flex items-center gap-2'>
                    <span className='text-blue-500 text-sm flex items-center gap-1 bg-[var(--textBlack4)] px-2 py-1 rounded-lg text-[12px] font-semibold'>
                      {payment.PaymentType?.code === PaymentMethodEnum.CASH ? (
                        <Money size={16} weight='fill' />
                      ) : (
                        <Bank size={16} weight='fill' />
                      )}
                      {payment.PaymentType?.code === PaymentMethodEnum.CASH ? 'Tiền mặt' : 'Chuyển khoản'}
                    </span>
                  </div>
                </div>

                {/* Right side: Amount and date */}
                <div className='text-right'>
                  <p
                    className={
                      'text-sm font-medium mb-2' +
                      (payment.type === OrderPaymentTypeEnum.HOAN_TIEN ? ' text-red-500' : ' text-green-500')
                    }
                  >
                    {payment.type === OrderPaymentTypeEnum.HOAN_TIEN ? '-' : '+'}
                    {formatPrice(payment.amount)} VNĐ
                  </p>
                  <p className='text-black/60 text-sm'>{formatDate(payment.createdAt)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PaymentListCard;

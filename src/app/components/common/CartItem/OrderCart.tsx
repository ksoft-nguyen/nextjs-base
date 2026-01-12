'use client';

import React, { useState } from 'react';
import { OrderItemWithRelations } from '@/app/types/orderItem';
import { OrderWithRelations } from '@/app/types/order';
import ProductCard from '../Card/ProductCard';
import { Package, FilmScript, X } from '@phosphor-icons/react';
import { ButtonCommon } from '../Button/ButtonCommon';
import OrderSummary from '../Panel/OderSumary';
import SelectProductModal from '../Modal/SelectProductModal';
import { logo } from '@/app/utils/importFile';
import { OrderStatusEnum } from '@/app/types/status';
import { getFilePath, isDateBeforeToday } from '@/app/utils';
import { useMediaQuery } from 'react-responsive';
import ConfirmationModal from '../Modal/ConfirmationModal';
import { subDays } from 'date-fns';
import { PaymentMethods } from '@/app/types/payment';
import { useSessionReady } from '@/app/hooks/useSessionReady';
import { ROLE } from '@/app/types';
interface OrderCartProps {
  order: OrderWithRelations;
  orderItems: OrderItemWithRelations[];
  onReturnOrder?: () => void;
  onCancelDeposit?: (orderId: string) => Promise<void>;
  onCancelOrder?: (orderId: string, reason: string) => Promise<void>; // Optional callback for canceling order
  onReceiveAndPay?: (orderId: string) => Promise<void>; // Optional callback for canceling deposit
  isDelayed?: boolean;
  hasCompensation?: boolean;
  isReadOnly?: boolean; // Readonly mode
  lateFeeValue?: number;
  onLateFeeChange?: (lateFee: number) => void;
  onAddOverdue?: (overdueDate: Date) => Promise<void>; // Callback for adding overdue
  onSaveLateFee?: (newLateFee: number, paymentTypeId: string, type: 'lateFee' | 'refund') => void;
  onSaveDeposit?: (amount: number, paymentTypeId: string) => void; // Callback for saving deposit
  paymentMethods?: PaymentMethods[]; // Optional payment methods for deposit
}

const OrderCart: React.FC<OrderCartProps> = ({
  order,
  orderItems = [],
  onReturnOrder,
  onCancelOrder,
  onReceiveAndPay,
  onCancelDeposit,
  isReadOnly = false,
  lateFeeValue = 0,
  onLateFeeChange,
  onAddOverdue,
  onSaveLateFee = () => {},
  onSaveDeposit = () => {},
  paymentMethods = [],
}) => {
  const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);
  const isDeposited = order.Status?.code === OrderStatusEnum.DEPOSITED;
  const isReturned = order.Status?.code === OrderStatusEnum.RETURNED;
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [confirmCancelOrderOpen, setConfirmCancelOrderOpen] = useState(false);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const { id, role } = useSessionReady();
  isReadOnly =
    order.Status?.code === OrderStatusEnum.RETURNED ||
    order.Status?.code === OrderStatusEnum.PURCHASED ||
    order.Status?.code === OrderStatusEnum.CANCELLED_DEPOSIT ||
    order.Status?.code === OrderStatusEnum.CANCELLED_ORDER ||
    isReadOnly;
  const handleCancelDepositClick = () => {
    setConfirmCancelOpen(true);
  };
  const handleCancelOrderClick = () => {
    setConfirmCancelOrderOpen(true);
  };
  const handleConfirmCancelDeposit = async () => {
    setConfirmCancelOpen(false);
    if (onCancelDeposit) {
      await onCancelDeposit(order.id);
    }
  };
  const handleConfirmCancelOrder = async (reason?: string) => {
    setConfirmCancelOrderOpen(false);
    if (onCancelOrder) {
      await onCancelOrder(order.id, reason || '');
    }
  };
  const handlePartialReturn = (
    selectedItems: OrderItemWithRelations[],
    returnDate?: Date,
    updatedPrices?: Record<string, number>
  ) => {
    sessionStorage.removeItem('selectedReturnItems');
    sessionStorage.setItem(
      'selectedReturnItems',
      JSON.stringify({
        items: selectedItems,
        returnDate: returnDate,
        isPartialReturn: true,
        updatedPrices: updatedPrices,
      })
    );

    const url = new URL(window.location.href);
    url.searchParams.set('step', '2');
    window.history.pushState({}, '', url.toString());

    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const handleFullReturn = () => {
    sessionStorage.removeItem('selectedReturnItems');

    if (onReturnOrder) {
      onReturnOrder();
    }
  };
  const handleAddOverdue = (overdueDate: Date) => {
    if (onAddOverdue) {
      onAddOverdue(overdueDate);
    }
  };
  const handleSaveLateFee = (newLateFee: number, paymentTypeId: string, type: 'lateFee' | 'refund') => {
    onSaveLateFee(newLateFee, paymentTypeId, type);
    if (onLateFeeChange && newLateFee !== lateFeeValue) {
      onLateFeeChange(newLateFee);
    }
  };
  return (
    <div className='w-full bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col gap-2 h-full 2xl:px-4 p-2 justify-between'>
      <div
        className={`flex flex-col overflow-y-auto bg-[var(--textBlack2)] rounded-lg shadow-sm border border-gray-100 transition-all duration-300 flex-1`}
      >
        {orderItems.map((item) => (
          <ProductCard
            key={item.id}
            id={item.id}
            imageUrl={
              item.Product?.ProductImages?.[0]?.Image?.filePath
                ? getFilePath() + '/' + item.Product?.ProductImages[0].Image.filePath
                : logo.src
            }
            name={item.Product?.name || ''}
            sku={item.Product?.code || ''}
            size={item.Size}
            quantity={item.quantity}
            price={item.price}
          />
        ))}
        {order.ReturnOrderItems?.map((item) => (
          <ProductCard
            key={item.id}
            id={item.id}
            imageUrl={
              item.Product?.ProductImages?.[0]?.Image?.filePath
                ? getFilePath() + '/' + item.Product?.ProductImages[0].Image.filePath
                : logo.src
            }
            name={item.Product?.name || ''}
            sku={item.Product?.code || ''}
            size={item.Size}
            quantity={item.quantity}
            price={item.price || 0}
            returned={true}
          />
        ))}
      </div>
      {/* Thông tin tổng hợp  */}
      <OrderSummary
        done={order.Status?.code === OrderStatusEnum.RETURNED}
        order={order}
        showDepositSection={true}
        showLateFeeSection={true}
        isReadOnly={isReadOnly}
        onSummaryChange={(summary) => {
          if (onLateFeeChange && summary.lateFee !== lateFeeValue) {
            onLateFeeChange(summary.lateFee);
          }
        }}
        orderItems={orderItems}
        lateFeeValue={lateFeeValue}
        onSaveLateFee={handleSaveLateFee}
        onSaveDeposit={onSaveDeposit}
        paymentMethods={paymentMethods}
      />
      {/* Action buttons */}
      <>
        {(id === order.staffId || role === ROLE.ADMIN ) && (
          <>
            {!isReadOnly && !isDeposited && (
              <div className='flex flex-col gap-2'>
                <div className='flex justify-between items-center gap-2'>
                  <ButtonCommon
                    color='soft'
                    size='xs'
                    radius='rounded'
                    onClick={handleCancelOrderClick}
                    className='w-[50%] font-medium !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)]'
                    icon={<X size={20} />}
                  >
                    Hủy đơn
                  </ButtonCommon>
                  <ButtonCommon
                    color='soft'
                    size='xs'
                    radius='rounded'
                    onClick={handleCancelDepositClick}
                    className='w-[50%] font-medium !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)]'
                    icon={<X size={20} />}
                  >
                    Bỏ cọc
                  </ButtonCommon>
                </div>

                <div className='flex justify-between items-center gap-2'>
                  <ButtonCommon
                    color='soft'
                    size='xs'
                    radius='rounded'
                    className='w-[50%] !bg-[var(--primaryColor50)] text-[var(--primaryColor500)]'
                    onClick={() => setIsSelectModalOpen(true)}
                    disabled={orderItems.length === 0}
                    icon={isDesktop ? <FilmScript size={20} /> : null}
                  >
                    {order.overdueReturnDate !== null ? 'Cập nhật giá' : 'Trả theo đợt'}
                  </ButtonCommon>
                  <ButtonCommon
                    color='primary'
                    size='xs'
                    radius='rounded'
                    className='w-[50%]  !bg-[var(--sematicSuccessColor500)]'
                    onClick={handleFullReturn}
                    disabled={orderItems.length === 0}
                    isDisabled={orderItems.length === 0}
                    icon={isDesktop ? <Package size={20} /> : null}
                  >
                    {order.overdueReturnDate !== null ? 'Trả đợt còn lại' : 'Trả toàn bộ'}
                  </ButtonCommon>
                </div>
              </div>
            )}
            {isDeposited && !isReadOnly && (
              <div className='flex justify-between items-center gap-2'>
                <ButtonCommon
                  color='primary'
                  size='xs'
                  radius='rounded'
                  className=' flex-1 !bg-[var(--sematicSuccessColor500)]'
                  onClick={() => setIsReceiveModalOpen(true)}
                  disabled={
                    orderItems.length === 0 || !isDateBeforeToday(subDays(order.rentalStartDate || new Date(), 1))
                  }
                  isDisabled={
                    orderItems.length === 0 || !isDateBeforeToday(subDays(order.rentalStartDate || new Date(), 1))
                  }
                  icon={isDesktop ? <Package size={20} /> : null}
                >
                  Nhận hàng
                </ButtonCommon>
                <ButtonCommon
                  color='soft'
                  size='xs'
                  radius='rounded'
                  onClick={handleCancelOrderClick}
                  className='w-[50%] font-medium !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)]'
                  icon={<X size={20} />}
                >
                  Hủy đơn
                </ButtonCommon>
              </div>
            )}
            {isReturned && (
              <div className='flex justify-between items-center gap-2'>
                <ButtonCommon
                  color='soft'
                  size='xs'
                  radius='rounded'
                  onClick={handleCancelOrderClick}
                  className='w-[100%] font-medium !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)]'
                  icon={<X size={20} />}
                >
                  Hủy đơn
                </ButtonCommon>
              </div>
            )}
          </>
        )}
      </>

      <ConfirmationModal
        isOpen={isReceiveModalOpen}
        onCancel={() => setIsReceiveModalOpen(false)}
        onConfirm={() => {
          onReceiveAndPay?.(order.id);
          setIsReceiveModalOpen(false);
        }}
        title='Xác nhận nhận hàng'
        subtitle='Bạn có chắc chắn muốn nhận hàng cho đơn hàng này? Hành động này không thể hoàn tác.'
        icon='success'
        confirmText='Nhận hàng'
        cancelText='Hủy'
      />
      <SelectProductModal
        order={order}
        isOpen={isSelectModalOpen}
        onClose={() => setIsSelectModalOpen(false)}
        orderItems={orderItems}
        onConfirm={handlePartialReturn}
        originalReturnDate={order.rentalEndDate as Date}
        onAddOverdue={handleAddOverdue}
      />
      <ConfirmationModal
        isOpen={confirmCancelOpen}
        onCancel={() => setConfirmCancelOpen(false)}
        onConfirm={handleConfirmCancelDeposit}
        title='Xác nhận bỏ cọc'
        subtitle='Bạn có chắc chắn muốn bỏ cọc cho đơn hàng này? Hành động này không thể hoàn tác.'
        icon='warning'
        confirmText='Bỏ cọc'
        cancelText='Hủy'
        confirmLoading={false}
      />
      <ConfirmationModal
        isOpen={confirmCancelOrderOpen}
        onCancel={() => setConfirmCancelOrderOpen(false)}
        onConfirm={handleConfirmCancelOrder}
        onConfirmReason={handleConfirmCancelOrder}
        title='Xác nhận hủy đơn hàng'
        subtitle='Bạn có chắc chắn muốn hủy đơn hàng này? Hành động này không thể hoàn tác.'
        icon='error'
        confirmText='Hủy đơn hàng'
        cancelText='Hủy'
        confirmLoading={false}
        showReasonInput={true}
      />
    </div>
  );
};

export default OrderCart;

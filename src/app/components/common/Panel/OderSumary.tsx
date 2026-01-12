'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { DiscountUnitEnum } from '@/app/types/order';
import { CalendarBlank, CaretCircleDown, CaretCircleUp } from '@phosphor-icons/react';
import { Checkbox } from 'antd';
import { formatDate, formatPrice } from '@/app/utils';
import { OrderSummaryProps } from '@/app/types';
import { OrderStatusEnum } from '@/app/types/status';
import { InputCommon, SelectCommon } from '../..';
import { checkDelayedRental } from '@/app/utils/order';
import { useMediaQuery } from 'react-responsive';
import { OrderPaymentTypeEnum } from '@/app/types/orderPayment';

const OrderSummary: React.FC<OrderSummaryProps> = ({
  done = false,
  orderItems,
  order,
  // showDepositSection = true,
  showLateFeeSection = false,
  showCompensationSection = false,
  // isReadOnly = false,
  onSummaryChange,
  compensationFeeValue = 0,
  lateFeeValue = 0,
  onSaveLateFee,
  onSaveDeposit,
  paymentMethods = [],
}) => {
  const initialLateFee = lateFeeValue === 0 ? order.overdueFee || 0 : lateFeeValue;
  // Internal state management
  const [isLateFeeEnabled, setIsLateFeeEnabled] = useState(false);
  const [depositPaymentMethod, setDepositPaymentMethod] = useState<string>('');
  const [lateFeePaymentMethod, setLateFeePaymentMethod] = useState<string>('');
  const [isDepositEditing, setIsDepositEditing] = useState<boolean>(false);
  const [depositAmount, setDepositAmount] = useState<number>(0);
  const [lateFee, setLateFee] = useState<number>(lateFeeValue);
  const [lateFeeType, setLateFeeType] = useState<'lateFee' | 'refund'>('lateFee');
  const [compensationFee, setCompensationFee] = useState<number>(compensationFeeValue);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  // Toggle function để mở/đóng
  const toggleExpand = () => {
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);
  };

  // Update state when props change
  React.useEffect(() => {
    setCompensationFee(compensationFeeValue);
  }, [compensationFeeValue, order.overdueFee]);
  React.useEffect(() => {
    setLateFee(initialLateFee);
  }, []);
  const depositPayments = useMemo(() => {
    return (
      order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.COC).sort(
        (a, b) => new Date(b.createdAt ?? '').getTime() - new Date(a.createdAt ?? '').getTime()
      ) || []
    ); // a.createdAt  || [];
  }, [order?.OrderPayments]);

  const extraFeePayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.PHU_THU) || [];
  }, [order?.OrderPayments]);
  const refundPayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.HOAN_TIEN) || [];
  }, [order?.OrderPayments]);
  let totalDeposit = useMemo(() => {
    return depositPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [depositPayments]);
  const salePayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.BAN_HANG) || [];
  }, [order?.OrderPayments]);
  const totalSale = useMemo(() => {
    return salePayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [salePayments]);
  const totalExtraFee = useMemo(() => {
    return extraFeePayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [extraFeePayments]);
  const totalRefund = useMemo(() => {
    return refundPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [refundPayments]);
  const totalPayments = useMemo(() => {
    return totalDeposit + totalSale + totalExtraFee - totalRefund;
  }, [totalDeposit, totalSale, totalExtraFee, totalRefund]);

  // state for order items and calculations
  const isDelayed = checkDelayedRental(order);
  const isReturned = order.Status?.code === OrderStatusEnum.RETURNED;

  // Calculate order items based on the order status
  const calculations = useMemo(() => {
    const totalQuantity = !isReturned
      ? orderItems.reduce((sum, item) => sum + item.quantity, 0)
      : order.ReturnOrderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
    const subtotal = !isReturned
      ? orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
      : order.ReturnOrderItems?.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0) || 0;

    const additionalCompensation = order.overdueReturnDate && showCompensationSection ? subtotal : 0;
    const returnedItemFee =
      order.ReturnOrderItems?.reduce((sum, item) => {
        const fee = Number(item.extraFee);
        return sum + (isNaN(fee) ? 0 : fee);
      }, 0) || 0;

    const returnedFee = returnedItemFee + totalExtraFee;

    // Tính tổng tiền đền bù = tổng phụ thu + phí bồi thường sản phẩm + phí bổ sung
    const totalCompensation = totalExtraFee + compensationFee + additionalCompensation;
    return {
      totalQuantity,
      subtotal,
      productDamageFee: compensationFee - lateFee,
      totalCompensation,
      returnedFee,
    };
  }, [
    orderItems,
    lateFee,
    compensationFee,
    order.ReturnOrderItems,
    showCompensationSection,
    totalExtraFee,
    isLateFeeEnabled,
  ]);

  showCompensationSection = showCompensationSection || isDelayed || totalExtraFee > 0;

  // Notify parent component when summary changes
  useEffect(() => {
    if (onSummaryChange) {
      onSummaryChange({
        totalQuantity: calculations.totalQuantity,
        subtotal: calculations.subtotal,
        lateFee: totalExtraFee,
        compensationFee: calculations.totalCompensation,
      });
    }
  }, [calculations, onSummaryChange]);

  const handleLateFeeChange = (value: number) => {
    setLateFee(value);
  };
  useEffect(() => {
    setLateFee(totalExtraFee);
    // Khởi tạo payment method từ payment đầu tiên nếu có
    if (extraFeePayments.length > 0 && extraFeePayments[0].paymentTypeId) {
      setLateFeePaymentMethod(extraFeePayments[0].paymentTypeId);
    } else if (paymentMethods.length > 0) {
      setLateFeePaymentMethod(paymentMethods[0].id);
    }

    if (depositPayments.length > 0 && depositPayments[0].paymentTypeId) {
      setDepositPaymentMethod(depositPayments[0].paymentTypeId);
    } else if (paymentMethods.length > 0) {
      setDepositPaymentMethod(paymentMethods[0].id);
    }
  }, [extraFeePayments, depositPayments, paymentMethods]);
  useEffect(() => {
    setDepositAmount(totalDeposit);
  }, [totalDeposit]);
  const handleSaveDeposit = () => {
    if (onSaveDeposit && depositPaymentMethod) {
      onSaveDeposit(Number(depositAmount), depositPaymentMethod);
      setIsDepositEditing(false);
      totalDeposit += depositAmount;
    }
  };

  return (
    <div
      className={
        'px-6 py-2 flex relative flex-col 2xl:gap-1 gap-0 bg-[var(--textBlack2)] rounded-lg shadow-sm border border-gray-100 min-h-[50px] ' +
        (isExpanded ? ' justify-between' : ' justify-center')
      }
    >
      <div
        className='absolute right-3 top-2 cursor-pointer z-10 w-8 h-8 flex items-center justify-center'
        onClick={toggleExpand}
      >
        {isExpanded ? (
          <CaretCircleDown weight='fill' size={16} className='text-gray-500' />
        ) : (
          <CaretCircleUp weight='fill' size={16} className='text-gray-500' />
        )}
      </div>

      {/* Nội dung chi tiết - chỉ hiển thị khi mở rộng */}
      {isExpanded && (
        <>
          {/* Số lượng và Tạm tính */}
          <div className='flex flex-col gap-2 border-b border-gray-200 mt-2'>
            <div className='grid grid-cols-10 gap-4 items-center text-sm'>
              <span className='text-black/60 col-span-4'>Số lượng</span>
              <span className='font-medium col-span-6'>{calculations.totalQuantity}</span>
            </div>

            <div className='grid grid-cols-10 gap-4 items-center mb-2 text-sm'>
              <span className='text-black/60 col-span-4'>Tạm tính</span>
              <span className='font-medium col-span-6'>{formatPrice(calculations.subtotal)}</span>
            </div>
          </div>

          {/* Giảm giá */}
          <div className='flex flex-col gap-2 border-b border-gray-200'>
            <div className='grid grid-cols-10 gap-4 items-center text-sm'>
              <span className='text-black/60 col-span-4'>{isDesktop ? 'Giảm hạng thẻ' : 'Hạng thẻ'}</span>
              <span className='font-medium col-span-6'>{order?.memberDiscount || 0}%</span>
            </div>

            <div className='grid grid-cols-10 gap-4 items-center text-sm'>
              <span className='text-black/60 col-span-4'>{isDesktop ? 'Giảm khác' : 'Giảm khác'}</span>
              <span className='font-medium col-span-6'>
                {order.discountUnit === DiscountUnitEnum.PERCENT
                  ? order.discount + '%'
                  : formatPrice(order.discount || 0) + 'VNĐ'}
              </span>
            </div>
          </div>

          {/* Đặt cọc và nhận sau */}
          {(order.Status?.code === OrderStatusEnum.DEPOSITED ||
            (order.Status?.code !== OrderStatusEnum.DEPOSITED && depositPayments?.length > 0)) && (
            <div className='flex flex-col gap-2 border-b border-gray-200 mb-2'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center'>
                  <Checkbox checked={true} className='mr-2 checkbox-disabled' />
                  <span className='ml-2 text-sm text-[var(--textBlack100)]'>Đặt cọc và nhận sau</span>
                </div>

                {order.Status?.code === OrderStatusEnum.DEPOSITED && !isDepositEditing ? (
                  <button
                    className='text-xs text-[var(--primaryColor500)] px-2 py-1 rounded border border-[var(--primaryColor500)] hover:bg-[var(--primaryColor50)]'
                    onClick={() => {
                      setDepositAmount(0), setIsDepositEditing(true);
                    }}
                  >
                    Thêm cọc
                  </button>
                ) : order.Status?.code === OrderStatusEnum.DEPOSITED && isDepositEditing ? (
                  <div className='flex gap-2'>
                    <button
                      className='text-xs text-gray-500 px-2 py-1 rounded border border-gray-300 hover:bg-gray-50'
                      onClick={() => {
                        setDepositAmount(totalDeposit), setIsDepositEditing(false);
                      }}
                    >
                      Hủy
                    </button>
                    <button
                      className='text-xs text-white bg-[var(--primaryColor500)] px-2 py-1 rounded hover:bg-[var(--primaryColor600)]'
                      onClick={handleSaveDeposit}
                    >
                      Lưu
                    </button>
                  </div>
                ) : null}
              </div>

              <div className='grid grid-cols-10 2xl:gap-3 gap-1 mb-2'>
                <div className='col-span-4'>
                  <div className='flex items-center gap-2 p-2 justify-between border rounded-lg text-[var(--textBlack56)] text-[12px] leading-[16px] border-[var(--textBlack16)] '>
                    <span>
                      {depositPayments?.length > 0
                        ? (() => {
                            const dateObj =
                              typeof depositPayments[0].createdAt === 'string'
                                ? new Date(depositPayments[0].createdAt)
                                : depositPayments[0].createdAt;

                            if (dateObj instanceof Date && !isNaN(dateObj.getTime())) {
                              return `${formatDate(dateObj)}`;
                            } else {
                              return 'Chưa xác định';
                            }
                          })()
                        : 'Chưa cọc'}
                    </span>
                    {isDesktop && <CalendarBlank size={16} />}
                  </div>
                </div>

                <div className='col-span-6'>
                  <InputCommon
                    twSize='xs'
                    type='money'
                    className={`!text-[var(--textBlack56)] text-[12px] leading-[16px] border-[var(--textBlack16)] ${
                      isDepositEditing ? 'border-blue-500' : ''
                    }`}
                    placeholder='Nhập số tiền cọc'
                    value={depositAmount}
                    readOnly={!isDepositEditing}
                    disabled={!isDepositEditing}
                    onChange={(e) => {
                      if (isDepositEditing) {
                        const value = e.target.value;
                        const rawValue = value === '' ? 0 : Number(value);
                        if (!isNaN(rawValue)) {
                          setDepositAmount(rawValue);
                        }
                      }
                    }}
                  />
                </div>
              </div>

              {/* Phương thức thanh toán cho cọc - chỉ hiển thị khi đang sửa hoặc có nhiều phương thức */}
              {(isDepositEditing || depositPayments.length > 1) && (
                <div className='grid grid-cols-10 2xl:gap-3 gap-1 mb-2'>
                  <div className='col-span-10'>
                    {isDepositEditing ? (
                      <div className='flex flex-row gap-2'>
                        {paymentMethods.map((method) => (
                          <label key={method.id} className='flex items-center gap-2 cursor-pointer'>
                            <input
                              type='radio'
                              checked={depositPaymentMethod === method.id}
                              onChange={() => setDepositPaymentMethod(method.id)}
                            />
                            <span className='text-sm'>
                              {method.code === 'BANK_TRANSFER' ? 'Chuyển khoản' : method.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      // <div>
                      //   {depositPayments.map((payment, index) => (
                      //     <div key={index} className='flex justify-between text-sm'>
                      //       <span>
                      //         {payment.PaymentType?.code === 'BANK_TRANSFER'
                      //           ? 'Chuyển khoản'
                      //           : payment.PaymentType?.name}
                      //       </span>
                      //       <span>{formatPrice(payment.amount)} VNĐ</span>
                      //     </div>
                      //   ))}
                      // </div>
                      <></>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Phụ thu */}
          {showLateFeeSection && (
            <div className='flex flex-col gap-2 border-b border-gray-200 mb-2'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center'>
                  <SelectCommon
                    className='!text-xs !h-8'
                    sizeSelect='xs'
                    value={lateFeeType}
                    onChange={(value: string) => setLateFeeType(value as 'lateFee' | 'refund')}
                    disabled={!isLateFeeEnabled}
                    options={[
                      { value: 'lateFee', label: 'Phụ thu' },
                      { value: 'refund', label: 'Hoàn tiền' },
                    ]}
                  />
                </div>

                {/* Nút Edit/Save */}
                {!isLateFeeEnabled ? (
                  <button
                    className='text-xs text-[var(--primaryColor500)] px-2 py-1 rounded border border-[var(--primaryColor500)] hover:bg-[var(--primaryColor50)]'
                    onClick={() => {
                      setLateFee(0);
                      setIsLateFeeEnabled(true);
                    }}
                  >
                    Thêm phụ thu/hoàn tiền
                  </button>
                ) : (
                  <div className='flex gap-2'>
                    <button
                      className='text-xs text-gray-500 px-2 py-1 rounded border border-gray-300 hover:bg-gray-50'
                      onClick={() => {
                        setLateFee(totalExtraFee);
                        setIsLateFeeEnabled(false);
                        setLateFeeType('lateFee');
                      }}
                    >
                      Hủy
                    </button>
                    <button
                      className='text-xs text-white bg-[var(--primaryColor500)] px-2 py-1 rounded hover:bg-[var(--primaryColor600)]'
                      onClick={() => {
                        // setCompensationFee(lateFee);
                        setIsLateFeeEnabled(false);
                        if (lateFee > 0 && onSaveLateFee && lateFeePaymentMethod) {
                          onSaveLateFee(lateFee, lateFeePaymentMethod, lateFeeType);
                          // if (calculations.returnedFee > 0) calculations.returnedFee += lateFee;
                        }
                        setLateFeeType('lateFee');
                      }}
                    >
                      Lưu
                    </button>
                  </div>
                )}
              </div>

              <div className='grid grid-cols-10 2xl:gap-3 gap-1 mb-2'>
                <div className='col-span-10'>
                  <div className='col-span-6'>
                    <InputCommon
                      type='money'
                      twSize='xs'
                      min={0}
                      className={`w-full px-4 py-2 border rounded-lg text-[var(--textBlack56)] text-[12px] leading-[16px] border-[var(--textBlack16)] focus:border-[var(--textBlack56)] focus:outline-none ${
                        isLateFeeEnabled ? 'border-blue-500' : ''
                      }`}
                      placeholder={'Nhập số tiền ' + (lateFeeType === 'lateFee' ? 'phụ thu' : 'hoàn')}
                      value={lateFee}
                      readOnly={!isLateFeeEnabled}
                      disabled={!isLateFeeEnabled}
                      onChange={(e) => {
                        const rawValue = e.target.value;
                        const actualValue = rawValue === '' ? 0 : Number(rawValue);
                        handleLateFeeChange(actualValue);
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Phương thức thanh toán cho phụ thu */}
              {isLateFeeEnabled && lateFee >= 0 && (
                <div className='grid grid-cols-10 2xl:gap-3 gap-1 mb-2'>
                  <div className='col-span-10'>
                    <div className='flex flex-row gap-2'>
                      {paymentMethods.map((method) => (
                        <label key={method.id} className='flex items-center gap-2 cursor-pointer'>
                          <input
                            type='radio'
                            checked={lateFeePaymentMethod === method.id}
                            onChange={() => setLateFeePaymentMethod(method.id)}
                          />
                          <span className='text-sm'>
                            {method.code === 'BANK_TRANSFER' ? 'Chuyển khoản' : method.name}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tổng tiền đã thanh toán */}

          {/* Đền bù */}
          {showCompensationSection &&
            calculations.totalCompensation > 0 &&
            order?.Status?.code !== OrderStatusEnum.RETURNED && (
              <div className='grid grid-cols-10 gap-4 font-bold items-center 2xl:text-[16px] text-[14px] leading-[20px]'>
                <span className='col-span-4 text-[var(--textBlack56)]'>Đền bù</span>
                <span
                  className={
                    'col-span-6 text-[var(--sematicErrorColor500)] flex items-center gap-1' +
                    (done ? ' line-through' : '')
                  }
                >
                  {formatPrice(calculations.totalCompensation)}
                  <span className='text-[12px]'>VNĐ</span>
                </span>
              </div>
            )}
          {order?.Status?.code === OrderStatusEnum.RETURNED && calculations.returnedFee > 0 && (
            <div className='grid grid-cols-10 gap-4 font-bold items-center 2xl:text-[16px] text-[14px] leading-[20px]'>
              <span className='col-span-4 text-[var(--textBlack56)]'>Đền bù</span>
              <span
                className={
                  'col-span-6 text-[var(--sematicErrorColor500)] flex items-center gap-1' +
                  (done ? ' line-through' : '')
                }
              >
                {formatPrice(calculations.returnedFee)}
                <span className='text-[12px]'>VNĐ</span>
              </span>
            </div>
          )}

          {totalRefund > 0 && (
            <div className='grid grid-cols-10 gap-4 font-bold items-center 2xl:text-[16px] text-[14px] leading-[20px]'>
              <span className='col-span-4 text-[var(--textBlack56)]'>Đã hoàn trả</span>
              <span
                className={
                  'col-span-6 text-[var(--sematicWarningColor)] flex items-center gap-1' + (done ? ' line-through' : '')
                }
              >
                {formatPrice(totalRefund)}
                <span className='text-[12px]'>VNĐ</span>
              </span>
            </div>
          )}
        </>
      )}

      <div className='grid grid-cols-10 gap-4 font-bold items-center 2xl:text-[16px] text-[14px] leading-[20px] '>
        <span className='col-span-4 text-[var(--textBlack56)]'>{isDesktop ? 'Đã thanh toán' : 'Thanh toán'}</span>
        <span
          className={
            'col-span-6  flex items-center gap-1' +
            // (!isDeposited
            //   ?
            ' line-through text-[var(--sematicSuccessColor500)]'
            // : ' text-[var(--sematicErrorColor500)]')
          }
        >
          {formatPrice(Number(totalPayments))}
          <span className='text-[12px]'>VNĐ</span>
        </span>
      </div>
    </div>
  );
};

export default OrderSummary;

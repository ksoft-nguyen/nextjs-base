// components/CartSteps/StepCartConfirm.tsx
'use client';
import React, { useMemo, forwardRef, useImperativeHandle, useEffect, useCallback } from 'react';
import { formatMoneyVND, formatNumberFinal } from '@/app/utils';
import { InputCommon } from '../Input/InputCommon';
import SelectCommon from '../Select/SelectCommon';
import { DatePicker, FormInstance } from 'antd';
import { CalendarBlank } from '@phosphor-icons/react';
import { useCart } from '@/app/context/cartContext';
import dayjs, { Dayjs } from 'dayjs';
import { PaymentCartStatusEnum } from '@/app/types/cart';
import { DownCircleFilled } from '@ant-design/icons';
import { OrderTypeEnum } from '@/app/types/order';
import { PaymentMethodEnum } from '@/app/types/payment';

export interface StepCartConfirmRef {
  saveFormData: () => void;
}

interface StepCartConfirmProps {
  totalQuantity: number;
  totalPrice: number;
  form: FormInstance;
  isChecked: boolean;
  pickupDate: Dayjs | null;
  depositAmount: string;
  discountUnit: string | null;
  discount: number | null;
  setPickupDate: React.Dispatch<React.SetStateAction<Dayjs | null>>;
  setDepositAmount: React.Dispatch<React.SetStateAction<string>>;
  setDiscountUnit: React.Dispatch<React.SetStateAction<string>>;
  setDiscount: React.Dispatch<React.SetStateAction<number>>;
  discountError: string;
  depositError: string;
  setDiscountError: React.Dispatch<React.SetStateAction<string>>;
  setDepositError: React.Dispatch<React.SetStateAction<string>>;
  typeOrder: string;
  memberDiscount: number;
  memberPoints: number;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;

  setTotalPriceWithDiscount?: React.Dispatch<React.SetStateAction<number>>;
  setTotalPriceFake?: React.Dispatch<React.SetStateAction<number>>;
  paymentMethod: PaymentMethodEnum;
  setPaymentMethod: React.Dispatch<React.SetStateAction<PaymentMethodEnum>>;
  cashAmount: number;
  setCashAmount: React.Dispatch<React.SetStateAction<number>>;
  transferAmount: number;
  setTransferAmount: React.Dispatch<React.SetStateAction<number>>;
  paymentSplitError: string;
  setPaymentSplitError: React.Dispatch<React.SetStateAction<string>>;
  depositPaymentMethod: PaymentMethodEnum;
  setDepositPaymentMethod: React.Dispatch<React.SetStateAction<PaymentMethodEnum>>;
  depositCashAmount: number;
  setDepositCashAmount: React.Dispatch<React.SetStateAction<number>>;
  depositTransferAmount: number;
  setDepositTransferAmount: React.Dispatch<React.SetStateAction<number>>;
  depositPaymentSplitError: string;
  setDepositPaymentSplitError: React.Dispatch<React.SetStateAction<string>>;
}

const StepCartConfirm = forwardRef<StepCartConfirmRef, StepCartConfirmProps>(
  (
    {
      totalQuantity,
      totalPrice,
      form,
      isChecked,
      pickupDate,
      depositAmount,
      discountUnit,
      discount,
      discountError,
      depositError,
      setPickupDate,
      setDepositAmount,
      setDiscountUnit,
      setDiscount,
      setDiscountError,
      // setDepositError,
      memberDiscount,
      memberPoints,
      typeOrder,
      isCollapsed,
      setIsCollapsed,
      setTotalPriceFake,
      setTotalPriceWithDiscount,
      paymentMethod,
      setPaymentMethod,
      cashAmount,
      setCashAmount,
      transferAmount,
      setTransferAmount,
      paymentSplitError,
      setPaymentSplitError,
      depositPaymentMethod,
      setDepositPaymentMethod,
      depositCashAmount,
      setDepositCashAmount,
      depositTransferAmount,
      setDepositTransferAmount,
      depositPaymentSplitError,
      setDepositPaymentSplitError,
    },
    ref
  ) => {
    const { formData, updateFormData, activeCartId, cartStatus } = useCart();
    const discountOptions = [
      { label: '%', value: 'PERCENT' },
      { label: 'VNĐ', value: 'VNĐ' },
    ];
    const handleDateChange = (date: Dayjs | null) => {
      setPickupDate(date);
    };

    const remainingAmount = useMemo(() => {
      let discountValue = 0;

      if (discountUnit === 'PERCENT') {
        discountValue = (totalPrice * (discount || 0)) / 100;
      } else {
        discountValue = Number(discount) || 0;
      }
      if (typeOrder === OrderTypeEnum.RENT) {
        return Math.max(totalPrice - discountValue - (totalPrice * memberDiscount) / 100, 0);
      } else {
        return Math.max(totalPrice - discountValue - (totalPrice * memberDiscount) / 100, 0);
      }
    }, [totalPrice, discount, discountUnit, memberDiscount]);

    const remainingAmountFake = useMemo(() => {
      let discountValue = 0;
      if (discountUnit === 'PERCENT') {
        discountValue = (totalPrice * (discount || 0)) / 100;
      } else {
        discountValue = Number(discount) || 0;
      }
      return Math.max(totalPrice - discountValue - (totalPrice * memberDiscount) / 100, 0);
    }, [totalPrice, discount, discountUnit, memberDiscount]);
    const handleDiscountChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/\D/g, '').slice(0, 15);
        const numericValue = Number(rawValue);
        const currentRemainingAmount = Math.max(totalPrice - (totalPrice * memberDiscount) / 100, 0);
        if (discountUnit === 'PERCENT') {
          if (numericValue > 100) {
            setDiscountError('Phần trăm giảm  nhỏ hơn hoặc bằng 100');
          } else {
            setDiscountError('');
          }
        } else if (discountUnit === 'VNĐ') {
          if (numericValue > currentRemainingAmount) {
            setDiscountError('Số tiền giảm phải nhỏ hơn hoặc bằng tổng tiền hàng');
          } else {
            setDiscountError('');
          }
        }

        setDiscount(numericValue);
      },
      [discountUnit, depositAmount, totalPrice, memberDiscount]
    );

    const handleDepositChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value.replace(/[^\d]/g, '').slice(0, 15);
        setDepositAmount(raw);

        // const depositValue = Number(raw) || 0;

        // Tính toán lại remainingAmount
        let calculatedAmount = totalPrice;
        if (discountUnit === 'PERCENT') {
          calculatedAmount -= (calculatedAmount * (discount || 0)) / 100;
        } else {
          calculatedAmount -= Number(discount) || 0;
        }
        calculatedAmount -= (calculatedAmount * memberDiscount) / 100;
        const newRemainingAmount = Math.max(calculatedAmount, 0);

        // Cập nhật cashAmount/transferAmount dựa trên phương thức thanh toán hiện tại
        if (paymentMethod === PaymentMethodEnum.CASH) {
          setCashAmount(newRemainingAmount);
        } else if (paymentMethod === PaymentMethodEnum.TRANSFER) {
          setTransferAmount(newRemainingAmount);
        }
      },
      [typeOrder, discount, discountUnit, totalPrice, memberDiscount, paymentMethod]
    );
    const handleDepositPaymentChange = (method: PaymentMethodEnum) => {
      setDepositPaymentMethod(method);
      const depositValue = Number(depositAmount) || 0;

      if (method === PaymentMethodEnum.CASH) {
        setDepositCashAmount(depositValue);
        setDepositTransferAmount(0);
      } else if (method === PaymentMethodEnum.TRANSFER) {
        setDepositTransferAmount(depositValue);
        setDepositCashAmount(0);
      } else {
        setDepositCashAmount(0);
        setDepositTransferAmount(0);
      }
    };
    useEffect(() => {
      const depositValue = Number(depositAmount) || 0;

      if (depositPaymentMethod === PaymentMethodEnum.CASH) {
        setDepositCashAmount(depositValue);
      } else if (depositPaymentMethod === PaymentMethodEnum.TRANSFER) {
        setDepositTransferAmount(depositValue);
      }
    }, [depositAmount, depositPaymentMethod]);
    useEffect(() => {
      const depositValue = Number(depositAmount) || 0;
      const total = depositCashAmount + depositTransferAmount;

      if (total <= depositValue) {
        setDepositPaymentSplitError('');
      }
      if (depositCashAmount > depositValue) {
        setDepositPaymentSplitError('Tiền mặt cọc vượt quá số tiền cọc');
      } else if (depositTransferAmount > depositValue) {
        setDepositPaymentSplitError('Chuyển khoản cọc vượt quá số tiền cọc');
      }
    }, [depositAmount, depositCashAmount, depositTransferAmount]);

    useEffect(() => {
      const numericDiscount = Number(discount) || 0;
      const currentRemainingAmount = Math.max(totalPrice - (totalPrice * memberDiscount) / 100, 0);

      if (discountUnit === 'PERCENT') {
        if (numericDiscount > 100) {
          setDiscountError('Phần trăm giảm phải nhỏ hơn hoặc bằng 100');
        } else {
          setDiscountError('');
        }
      } else if (discountUnit === 'VNĐ') {
        if (numericDiscount > currentRemainingAmount) {
          setDiscountError('Số tiền giảm phải nhỏ hơn hoặc bằng tổng tiền hàng');
        } else {
          setDiscountError('');
        }
      }

      // if (typeOrder === OrderTypeEnum.RENT) {
      //   const depositValue = Number(depositAmount) || 0;
      //   if (depositValue <= 0) {
      //     setDepositError("Số tiền cọc phải lớn hơn 0");
      //   } else {
      //     setDepositError("");
      //   }
      // }
    }, [discount, discountUnit, depositAmount, totalPrice, memberDiscount, typeOrder]);

    useEffect(() => {
      if (setTotalPriceWithDiscount) {
        setTotalPriceWithDiscount(remainingAmount);
      }
    }, [remainingAmount, setTotalPriceWithDiscount]);

    useEffect(() => {
      if (setTotalPriceFake) {
        setTotalPriceFake(remainingAmountFake);
      }
    }, [remainingAmountFake, setTotalPriceFake]);

    const handlePaymentChange = (method: PaymentMethodEnum) => {
      setPaymentMethod(method);
      if (method === PaymentMethodEnum.CASH) {
        setCashAmount(Number(remainingAmount));
        setTransferAmount(0);
      } else if (method === PaymentMethodEnum.TRANSFER) {
        setTransferAmount(Number(remainingAmount));

        setCashAmount(0);
      } else {
        setTransferAmount(0);
        setCashAmount(0);
      }
    };

    const saveFormData = useCallback(async () => {
      const value = await form.getFieldsValue(true);
      updateFormData(activeCartId, {
        ...formData,
        ...value,
        pickupDate: pickupDate ? pickupDate.toISOString() : null,
        depositPaymentMethod,
        depositCashAmount,
        depositTransferAmount,
        deposit: Number(depositAmount) || 0,
        total: Number(remainingAmount),
        isDeposit: isChecked,
        discountUnit,
        discount,
        paymentMethod,
        cashAmount,
        transferAmount,
        memberPoints:
          cartStatus === PaymentCartStatusEnum.Pending
            ? Number(memberPoints) + Number(remainingAmountFake)
            : Number(memberPoints),
      });

      form.resetFields();
    }, [
      form,
      formData,
      activeCartId,
      pickupDate,
      depositAmount,
      remainingAmount,
      isChecked,
      updateFormData,
      paymentMethod,
      cashAmount,
      transferAmount,
      depositPaymentMethod,
      depositCashAmount,
      depositTransferAmount,
    ]);

    useEffect(() => {
      const total = cashAmount + transferAmount;
      const paymentAmount = Number(remainingAmount);
      if (total <= paymentAmount) {
        setPaymentSplitError('');
      }
      if (cashAmount > paymentAmount) {
        setPaymentSplitError('Tiền mặt vượt quá số cần thanh toán');
      } else if (transferAmount > paymentAmount) {
        setPaymentSplitError('Chuyển khoản vượt quá số cần thanh toán');
      }
    }, [remainingAmount, cashAmount, transferAmount]);
    useImperativeHandle(ref, () => ({
      saveFormData,
    }));
    useEffect(() => {
      if (paymentMethod === PaymentMethodEnum.CASH) {
        setCashAmount(Number(remainingAmount));
      }
      if (paymentMethod === PaymentMethodEnum.TRANSFER) {
        setTransferAmount(Number(remainingAmount));
      }
    }, [remainingAmount]);

    return (
      <div className='p-4 bg-[#0000000A] rel rounded-lg relative my-4 '>
        <button
          onClick={() => setIsCollapsed((prev) => !prev)}
          className='absolute right-4 top-4 text-gray-600 hover:text-black cursor-pointer z-[60]'
        >
          <DownCircleFilled
            size={18}
            className={`transition-transform duration-300  ease-in-out ${isCollapsed ? 'rotate-180' : ''}`}
          />
        </button>

        <div
          className={`flex items-center justify-between ${
            isCollapsed ? 'max-h-0' : 'max-h-[1000px]'
          } overflow-hidden transition-all duration-300 ease-in-out`}
        >
          <div className=''>
            <p className='leading-8 flex items-center gap-2'>
              <span className='min-w-[120px] text-[#0000008F]'>Số lượng:</span>
              <span className='text-black'>{totalQuantity}</span>
            </p>
            <p className='leading-8 flex items-center gap-2'>
              <span className='min-w-[120px] text-[#0000008F]'>Tổng tiền hàng:</span>
              <span className='text-black'>{formatNumberFinal(totalPrice)}</span> VNĐ
            </p>
            <div className='border-b border-[var(--textBlack4)] my-2 mt-1'></div>
            <p className='leading-8 flex items-center gap-2'>
              <span className='min-w-[120px] text-[#0000008F]'>Giảm hạng thẻ:</span>{' '}
              <span className='text-black'>{memberDiscount ?? 0}</span> %
            </p>
            <div>
              <div
                className={`flex gap-2 my-2 ${
                  cartStatus !== PaymentCartStatusEnum.Pending && 'opacity-50 pointer-events-none'
                }`}
              >
                <div className='w-[118px]'>
                  <SelectCommon
                    sizeSelect='xs'
                    placeholderSelect='Giảm giá %'
                    options={discountOptions}
                    selectType='select'
                    style={{ height: '32px', background: '#fff', width: '118px' }}
                    value={discountUnit}
                    onChange={(value) => setDiscountUnit(value)}
                  />
                </div>
                <InputCommon
                  twSize='xs'
                  type='text'
                  placeholder='Nhập giá giảm'
                  value={formatMoneyVND((discount ?? 0).toString())}
                  onChange={handleDiscountChange}
                  className={`!px-3`}
                />
              </div>
              <p className='text-xs text-red-500 ml-1 h-4'>{discountError}</p>
              <p className='leading-8 flex items-center gap-2'>
                <span className='min-w-[120px] text-[#0000008F]'>Tạm tính:</span>
                <span className='text-black'>{formatNumberFinal(remainingAmountFake)}</span> VNĐ
              </p>
            </div>

            <div className='border-b border-[var(--textBlack4)] my-2 mt-1'></div>
            {typeOrder === 'RENT' && (
              <>
                <div>
                  <div
                    className={`flex gap-2 my-2 mb-0 ${!isChecked ? 'opacity-50 pointer-events-none' : ''} ${
                      cartStatus !== PaymentCartStatusEnum.Pending && 'opacity-50 pointer-events-none'
                    }`}
                  >
                    <div className='w-[118px]'>
                      <DatePicker
                        className='h-[32px]'
                        style={{ width: '118px' }}
                        placeholder='Ngày nhận'
                        disabledDate={(current) => current && current < dayjs().startOf('day')}
                        format='DD/MM/YYYY'
                        value={pickupDate}
                        onChange={handleDateChange}
                        suffixIcon={<CalendarBlank className='text-[var(--textBlack100)]' />}
                      />
                    </div>
                    <InputCommon
                      twSize='xs'
                      type='text'
                      placeholder='Số tiền cọc'
                      value={depositAmount !== null ? `${formatMoneyVND(depositAmount.toString())}` : ''}
                      onChange={handleDepositChange}
                      className='!px-3'
                      disabled={!pickupDate}
                    />
                  </div>
                  <p className='text-xs text-red-500 ml-1 h-4'>{depositError}</p>

                  {depositAmount && Number(depositAmount) > 0 && (
                    <div className=' pl-2 border-l-2 border-orange-300'>
                      <div className='flex flex-wrap gap-4 mb-3 text-sm'>
                        {[
                          { label: 'Chuyển khoản', value: PaymentMethodEnum.TRANSFER },
                          { label: 'Tiền mặt', value: PaymentMethodEnum.CASH },
                          { label: 'Cả 2', value: PaymentMethodEnum.BOTH },
                        ].map(({ label, value }) => (
                          <label key={`deposit-${value}`} className='flex items-center gap-2 cursor-pointer'>
                            <input
                              type='radio'
                              checked={depositPaymentMethod === value}
                              onChange={() => handleDepositPaymentChange(value)}
                              disabled={cartStatus !== PaymentCartStatusEnum.Pending}
                            />
                            <span className='text-gray-700'>{label}</span>
                          </label>
                        ))}
                      </div>

                      <div
                        className={`grid grid-cols-2 gap-x-3 duration-150 overflow-hidden transition-all ${
                          depositPaymentMethod === PaymentMethodEnum.BOTH ? 'max-h-[100px]' : 'max-h-0'
                        }`}
                      >
                        <div className='flex flex-col w-full'>
                          <label className='text-xs text-gray-600 mb-1'>Tiền mặt cọc</label>
                          <InputCommon
                            twSize='xs'
                            type='text'
                            placeholder='0'
                            value={formatNumberFinal(depositCashAmount)}
                            disabled={cartStatus !== PaymentCartStatusEnum.Pending}
                            onChange={(e) => {
                              const value = Number(e.target.value.replace(/\D/g, '').slice(0, 15));
                              const depositValue = Number(depositAmount);
                              const newTransferAmount = depositValue - value;

                              if (value > depositValue) {
                                setDepositPaymentSplitError('Tiền mặt cọc vượt quá số tiền cọc');
                                setDepositCashAmount(value);
                                setDepositTransferAmount(0);
                              } else {
                                setDepositCashAmount(value);
                                setDepositTransferAmount(newTransferAmount);
                                setDepositPaymentSplitError('');
                              }
                            }}
                          />
                        </div>
                        <div className='flex flex-col w-full'>
                          <label className='text-xs text-gray-600 mb-1'>Chuyển khoản cọc</label>
                          <InputCommon
                            twSize='xs'
                            type='text'
                            placeholder='0'
                            value={formatNumberFinal(depositTransferAmount)}
                            disabled={cartStatus !== PaymentCartStatusEnum.Pending}
                            onChange={(e) => {
                              const value = Number(e.target.value.replace(/\D/g, '').slice(0, 15));
                              const depositValue = Number(depositAmount);
                              const newCashAmount = depositValue - value;

                              if (value > depositValue) {
                                setDepositPaymentSplitError('Chuyển khoản cọc vượt quá số tiền cọc');
                                setDepositTransferAmount(value);
                                setDepositCashAmount(0);
                              } else {
                                setDepositTransferAmount(value);
                                setDepositCashAmount(newCashAmount);
                                setDepositPaymentSplitError('');
                              }
                            }}
                          />
                        </div>
                        {depositPaymentSplitError && (
                          <p className='text-red-500 text-xs mt-1 h-4 col-span-2'>{depositPaymentSplitError}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className='border-b border-[var(--textBlack4)] my-2 mt-1'></div>
              </>
            )}
          </div>
        </div>

        <div className=''>
          <p className='font-semibold mb-2'>Phương thức thanh toán tiền hàng</p>

          <div className='flex flex-wrap gap-4 mb-3 text-sm'>
            {[
              { label: 'Chuyển khoản', value: PaymentMethodEnum.TRANSFER },
              { label: 'Tiền mặt', value: PaymentMethodEnum.CASH },
              { label: 'Cả 2', value: PaymentMethodEnum.BOTH },
            ].map(({ label, value }) => (
              <label key={value} className='flex items-center gap-2 cursor-pointer'>
                <input
                  type='radio'
                  checked={paymentMethod === value}
                  onChange={() => handlePaymentChange(value)}
                  disabled={cartStatus !== PaymentCartStatusEnum.Pending}
                />
                <span className='text-gray-700'>{label}</span>
              </label>
            ))}
          </div>

          <div
            className={`grid grid-cols-2 gap-x-3 duration-150 overflow-hidden transition-all ${
              paymentMethod === PaymentMethodEnum.BOTH ? 'max-h-[100px]' : 'max-h-0'
            }`}
          >
            <div className='flex flex-col w-full'>
              <label className='text-xs text-gray-600 mb-1'>Tiền mặt</label>
              <InputCommon
                twSize='xs'
                type='text'
                placeholder='0'
                value={formatNumberFinal(cashAmount)}
                disabled={cartStatus !== PaymentCartStatusEnum.Pending}
                onChange={(e) => {
                  const value = Number(e.target.value.replace(/\D/g, '').slice(0, 15));
                  const paymentAmount = Number(remainingAmount);
                  const newTransferAmount = paymentAmount - value;

                  if (value > paymentAmount) {
                    setPaymentSplitError('Tiền mặt vượt quá số cần thanh toán');
                    setCashAmount(value);
                    setTransferAmount(0);
                  } else {
                    setCashAmount(value);
                    setTransferAmount(newTransferAmount);
                    setPaymentSplitError('');
                  }
                }}
              />
            </div>
            <div className='flex flex-col w-full'>
              <label className='text-xs text-gray-600 mb-1'>Chuyển khoản</label>
              <InputCommon
                twSize='xs'
                type='text'
                placeholder='0'
                value={formatNumberFinal(transferAmount)}
                disabled={cartStatus !== PaymentCartStatusEnum.Pending}
                onChange={(e) => {
                  const value = Number(e.target.value.replace(/\D/g, '').slice(0, 15));
                  const paymentAmount = Number(remainingAmount);
                  const newCashAmount = paymentAmount - value;

                  if (value > remainingAmount) {
                    setPaymentSplitError('Chuyển khoản vượt quá số cần thanh toán');
                    setTransferAmount(value);
                    setCashAmount(0);
                  } else {
                    setTransferAmount(value);
                    setCashAmount(newCashAmount);
                    setPaymentSplitError('');
                  }
                }}
              />
            </div>
            {paymentSplitError && <p className='text-red-500 text-xs mt-1 h-4 col-span-2'>{paymentSplitError}</p>}
          </div>
        </div>

        <p className='leading-8 flex items-center gap-2 font-bold mt-4'>
          <span className='font-bold min-w-[120px] text-[#0000008F]'>
            {cartStatus === PaymentCartStatusEnum.Pending_1 ? (
              <>Đã thanh toán:</>
            ) : cartStatus === PaymentCartStatusEnum.Done ? (
              <>Đã thanh toán:</>
            ) : cartStatus === PaymentCartStatusEnum.Pending_2 ? (
              <>Đã thanh toán:</>
            ) : (
              <>Tổng tiền:</>
            )}
          </span>{' '}
          <span
            className={` ${
              cartStatus === PaymentCartStatusEnum.Pending_1
                ? 'text-[#31A168]'
                : cartStatus === PaymentCartStatusEnum.Done
                ? 'text-[#31A168] line-through'
                : cartStatus === PaymentCartStatusEnum.Pending_2
                ? 'text-[#31A168] line-through'
                : 'text-black'
            }`}
          >
            {formatNumberFinal(remainingAmount + (Number(depositAmount) || 0))}
          </span>{' '}
          <span
            className={` ${
              cartStatus === PaymentCartStatusEnum.Pending_1
                ? 'text-[#31A168]'
                : cartStatus === PaymentCartStatusEnum.Done
                ? 'text-[#31A168] line-through'
                : cartStatus === PaymentCartStatusEnum.Pending_2
                ? 'text-[#31A168] line-through'
                : 'text-black'
            }`}
          >
            VNĐ
          </span>
        </p>
      </div>
    );
  }
);
StepCartConfirm.displayName = 'StepCartConfirm';

export default StepCartConfirm;

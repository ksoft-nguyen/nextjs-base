'use client';

import React, { useEffect, useState } from 'react';
import { Modal, DatePicker, Image } from 'antd';
import { ButtonCommon } from '../Button/ButtonCommon';
import { CaretDown, Check } from '@phosphor-icons/react';
import { OrderItemWithRelations } from '@/app/types/orderItem';
import dayjs from 'dayjs';
// import { InputCommon } from '../Input/InputCommon';
import { calculateRentalDays, formatPrice, getFilePath } from '@/app/utils';
import { OrderWithRelations } from '@/app/types/order';
import { logo } from '@/app/utils/importFile';
import ConflictModal, { QuantityConflict } from './ConflictModal';
import { useDateValidationService } from '@/app/hooks/useDateValidationService';
// import toast from 'react-hot-toast';
interface SelectProductModalProps {
  order: OrderWithRelations;
  isOpen: boolean;
  onClose: () => void;
  orderItems: OrderItemWithRelations[];
  onConfirm: (
    selectedItems: OrderItemWithRelations[],
    returnDate?: Date,
    updatedPrices?: Record<string, number>
  ) => void;
  originalReturnDate?: Date;
  onAddOverdue?: (returnDate: Date) => void;
}

const SelectProductModal: React.FC<SelectProductModalProps> = ({
  // order,
  isOpen,
  onClose,
  orderItems,
  onConfirm,
  // originalReturnDate,
  // onAddOverdue,
}) => {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [returnDate, setReturnDate] = useState<Date | null>(null);
  // const [additionalDays, setAdditionalDays] = useState(0);
  const [editablePrices, setEditablePrices] = useState<Record<string, number>>({});
  // const [isSubmitting, setIsSubmitting] = useState(false);
  const [conflicts, setConflicts] = useState<QuantityConflict[] | null>(null);
  // const { validateOrderDates } = useDateValidationService();
  // useEffect(() => {
  //   if (returnDate && originalReturnDate) {
  //     const diffDays = calculateRentalDays(originalReturnDate, returnDate);
  //     setAdditionalDays(diffDays);
  //   } else {
  //     setAdditionalDays(0);
  //   }
  // }, [returnDate, originalReturnDate]);
  useEffect(() => {
    const initialPrices: Record<string, number> = {};
    orderItems.forEach((item) => {
      initialPrices[item.id] = item.price;
    });
    setEditablePrices(initialPrices);
  }, [orderItems]);
  // const handlePriceChange = (itemId: string, newPrice: number) => {
  //   setEditablePrices((prev) => ({
  //     ...prev,
  //     [itemId]: newPrice,
  //   }));
  // };
  const handleItemSelect = (itemId: string, checked: boolean) => {
    const newSelected = new Set(selectedItems);
    if (checked) {
      newSelected.add(itemId);
    } else {
      newSelected.delete(itemId);
    }
    setSelectedItems(newSelected);
  };
  // const validateDate = async (overdueDateToValidate?: Date): Promise<boolean> => {
  //   if (!overdueDateToValidate && selectedItems.size < orderItems.length && !returnDate) {
  //     toast.error('Vui lòng chọn sản phẩm hoặc chọn ngày gia hạn');
  //     return false;
  //   }

  //   // Chỉ validate khi có ngày gia hạn
  //   if (overdueDateToValidate || returnDate) {
  //     setIsSubmitting(true);

  //     try {
  //       // Chuẩn bị danh sách sản phẩm còn lại để validate
  //       const remainingItems = orderItems
  //         .filter((item) => !selectedItems.has(item.id))
  //         .map((item) => ({
  //           productId: item.productId,
  //           sizeId: item.sizeId,
  //           quantity: item.quantity,
  //           price: editablePrices[item.id] || item.price,
  //         }));

  //       // Nếu không có sản phẩm nào được trả (trường hợp gia hạn), validate tất cả các sản phẩm
  //       const itemsToValidate =
  //         remainingItems.length > 0
  //           ? remainingItems
  //           : orderItems.map((item) => ({
  //               productId: item.productId,
  //               sizeId: item.sizeId,
  //               quantity: item.quantity,
  //               price: editablePrices[item.id] || item.price,
  //             }));

  //       // Chuẩn bị params cho validation
  //       const validationParams = {
  //         code: order.code,
  //         type: order.type,
  //         rentalStartDate: order.rentalStartDate as Date,
  //         rentalEndDate: order.rentalEndDate as Date,
  //         overdueReturnDate: overdueDateToValidate || (returnDate as Date),
  //         orderItems: itemsToValidate,
  //       };

  //       console.log('Validating dates with params:', validationParams);

  //       // Gọi API validation
  //       const validationResult = await validateOrderDates.mutateAsync(validationParams);

  //       if (!validationResult.success) {
  //         if (validationResult.quantityConflicts && validationResult.quantityConflicts.length > 0) {
  //           setConflicts(validationResult.quantityConflicts);
  //           setIsSubmitting(false);
  //           return false;
  //         }

  //         toast.error(validationResult.message || 'Lỗi khi kiểm tra sản phẩm');
  //         setIsSubmitting(false);
  //         return false;
  //       }

  //       return true;
  //     } catch (error) {
  //       console.error('Error validating dates:', error);
  //       toast.error('Có lỗi xảy ra khi kiểm tra ngày');
  //       return false;
  //     } finally {
  //       setIsSubmitting(false);
  //     }
  //   }

  //   return true;
  // };
  const handleConfirm = async () => {
    // Validate trước khi xác nhận
    // const isValid = await validateDate(returnDate || undefined);
    // if (!isValid) return;

    const selectedOrderItems = orderItems
      .filter((item) => selectedItems.has(item.id))
      .map((item) => ({
        ...item,
        price: editablePrices[item.id] || item.price,
      }));

    // Lấy giá đã cập nhật cho các item đã chọn
    const updatedPricesForSelected = Object.fromEntries(
      Array.from(selectedItems).map((itemId) => [
        itemId,
        editablePrices[itemId] || orderItems.find((item) => item.id === itemId)?.price || 0,
      ])
    );

    onConfirm(selectedOrderItems, returnDate || undefined, updatedPricesForSelected);
    handleClose();
  };

  // const handleAddOverdue = async () => {
  //   if (selectedItems.size === 0 && returnDate) {
  //     const isValid = await validateDate(returnDate);
  //     if (!isValid) return;

  //     onAddOverdue?.(returnDate);
  //     handleClose();
  //   }
  // };

  // useEffect(() => {
  //   if (selectedItems.size === orderItems.length) {
  //     setReturnDate(null);
  //     setAdditionalDays(0);
  //   }
  // }, [selectedItems.size, orderItems.length]);

  const handleClose = () => {
    setSelectedItems(new Set());
    setReturnDate(null);
    // setAdditionalDays(0);
    setConflicts(null);
    onClose();
  };
  const handleCloseConflictModal = () => {
    setConflicts(null);
  };
  // const calculateTotalPayment = () => {
  //   const unconfirmedItems = orderItems.filter((item) => !selectedItems.has(item.id));
  //   const totalPrice = unconfirmedItems.reduce((sum, item) => {
  //     const itemPrice = editablePrices[item.id] || item.price;
  //     return sum + itemPrice * item.quantity;
  //     // * additionalDays;
  //   }, 0);
  //   return totalPrice;
  // };

  const selectedCount = selectedItems.size;
  // const totalSelectedItems = orderItems
  //   .filter((item) => selectedItems.has(item.id))
  //   .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <Modal
        open={isOpen}
        onCancel={handleClose}
        footer={null}
        width={800}
        destroyOnHidden
        centered
        className='select-product-modal'
      >
        <div className='flex flex-col gap-4'>
          {/* Header */}
          <div className=''>
            <h2 className='text-xl font-bold text-black mb-2'>CHỌN SẢN PHẨM TRẢ</h2>
            <p className='text-gray-500 text-sm'>Vui lòng chọn những sản phẩm cần trả</p>
          </div>

          {/* Product List */}
          <div className='max-h-96 overflow-y-auto space-y-3 bg-gray-50 p-4 rounded-lg'>
            {orderItems.map((item) => {
              const isSelected = selectedItems.has(item.id);
              const isConfirmed = isSelected;
              const currentPrice = editablePrices[item.id];
              return (
                <div
                  key={item.id}
                  className={`flex items-center gap-4 pd-card p-4 bg-[var(--textBlack4)] rounded-lg border transition-colors ${
                    isSelected ? 'border-blue-300 bg-blue-50' : 'border-gray-200'
                  }`}
                >
                  {/* Product Image */}
                  <Image
                    src={
                      item.Product?.ProductImages?.[0]?.Image?.filePath
                        ? getFilePath() + '/' + item.Product?.ProductImages[0].Image.filePath
                        : logo.src
                    }
                    alt={item.Product?.name}
                    className='!w-20 !h-20 rounded-lg object-cover'
                  />

                  {/* Product Info */}
                  <div className='flex-1'>
                    <div className='flex items-center gap-2 mb-2'>
                      <span className='font-bold text-black'>{item.Product?.name}</span>
                      <span className='text-gray-500 font-bold'>#{item.Product?.code}</span>
                    </div>

                    <div className='flex items-center gap-3 mb-2'>
                      {/* Size */}
                      <div className='flex items-center gap-1 px-2 py-1 bg-gray-100 rounded'>
                        <span className='text-sm text-gray-600'>{item.Size?.code}</span>
                        <CaretDown size={12} className='text-gray-500' />
                      </div>

                      {/* Quantity */}
                      <div className='px-2 py-1 bg-gray-100 rounded'>
                        <span className='text-sm text-gray-600'>{item.quantity} Sản phẩm</span>
                      </div>
                    </div>

                    <div className='flex items-center gap-2'>
                      <span className='text-sm text-gray-500'>Đơn giá:</span>
                      {/* {!isConfirmed ? (
                        <InputCommon
                          type='money'
                          value={currentPrice}
                          twSize='xs'
                          onChange={(e) => {
                            const rawValue = e.target.value;
                            const actualValue = rawValue === '' ? 0 : Number(rawValue);
                            handlePriceChange(item.id, actualValue);
                          }}
                          className=' text-sm font-medium !text-[var(--primaryColor500)] !w-[250px]'
                          suffix='VND'
                        />
                      ) : ( */}
                      <span className='text-sm font-medium text-blue-500'>{formatPrice(currentPrice)} VND</span>
                      {/* )} */}
                    </div>
                  </div>

                  {/* Confirm Button */}
                  <div className='flex items-center'>
                    {isConfirmed ? (
                      <ButtonCommon
                        color='primary'
                        size='sm'
                        radius='rounded'
                        className='!bg-[var(--sematicSuccessColor500)] hover:!bg-[var(--tealColor700)]'
                        onClick={() => handleItemSelect(item.id, false)}
                        icon={<Check size={16} />}
                      >
                        Đã xác nhận
                      </ButtonCommon>
                    ) : (
                      <ButtonCommon
                        color='primary'
                        size='sm'
                        radius='rounded'
                        onClick={() => handleItemSelect(item.id, true)}
                        icon={<Check size={16} />}
                      >
                        Xác nhận
                      </ButtonCommon>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Return Summary */}
          <div className='pt-4 space-y-3'>
            <div className='grid grid-cols-5 gap-1 items-center'>
              <span className='font-medium col-span-1 text-gray-700'>Trả hàng:</span>
              <span className='font-bold col-span-1'>
                {selectedCount}/{orderItems.length} sản phẩm
              </span>
              {/* {order.overdueReturnDate === null && (
                <DatePicker
                  placeholder='Thời gian trả phần còn lại'
                  onChange={(date) => setReturnDate(date?.hour(12).minute(0).second(0).millisecond(0).toDate() || null)}
                  format='DD/MM/YYYY '
                  className='flex-1 col-span-3'
                  disabledDate={(current) => {
                    const originalDay = dayjs(originalReturnDate).startOf('day');
                    return current && current.isBefore(originalDay);
                  }}
                  disabledTime={(current) => {
                    if (!current) return {};

                    const originalDateTime = dayjs(originalReturnDate);
                    const currentDate = current.startOf('day');

                    if (currentDate.isSame(originalDateTime.startOf('day'))) {
                      const originalHour = originalDateTime.hour();
                      const originalMinute = originalDateTime.minute();

                      return {
                        disabledHours: () => {
                          const hours = [];
                          for (let i = 0; i < originalHour; i++) {
                            hours.push(i);
                          }
                          return hours;
                        },
                        disabledMinutes: (selectedHour: number) => {
                          if (selectedHour === originalHour) {
                            const minutes = [];
                            for (let i = 0; i <= originalMinute; i++) {
                              minutes.push(i);
                            }
                            return minutes;
                          }
                          return [];
                        },
                      };
                    }

                    return {};
                  }}
                  value={returnDate ? dayjs(returnDate) : null}
                  disabled={selectedCount === orderItems.length || order.overdueReturnDate !== null}
                />
              )} */}
            </div>

            {/* {order.overdueReturnDate === null && (
              <>
                <div className='grid grid-cols-5 gap-0 items-center'>
                  <span className='font-medium text-gray-700 col-span-1'>Thuê thêm:</span>
                  <div className='flex font-bold items-center justify-start col-span-2'>
                    <span className=' '>{additionalDays}</span>
                    <span className='text-gray-600 ml-1'>ngày</span>
                  </div>
                </div>

                <div className='grid grid-cols-5 gap-1 items-center text-lg'>
                  <span className='font-bold text-gray-800 col-span-2'>Thanh toán thêm</span>
                  <span className='font-bold text-green-600 col-span-2'>
                    {formatPrice(calculateTotalPayment())} VND
                  </span>
                </div>
              </>
            )} */}
          </div>

          {/* Action Buttons */}
          <div className='flex justify-center gap-4 pt-4'>
            <ButtonCommon
              color='soft'
              size='md'
              radius='rounded'
              onClick={handleClose}
              className='!bg-transparent !text-black hover:!bg-gray-50 px-8'
            >
              Hủy
            </ButtonCommon>

            <ButtonCommon
              color='primary'
              size='md'
              radius='rounded'
              onClick={handleConfirm}
              isDisabled={selectedItems.size === 0}
              className='px-8'
              // loading={isSubmitting}
            >
              {'Xác nhận trả hàng và thanh toán'}
            </ButtonCommon>
          </div>
        </div>
      </Modal>
      <ConflictModal conflicts={conflicts} onClose={handleCloseConflictModal} title='Xung đột số lượng sản phẩm' />
    </>
  );
};

export default SelectProductModal;

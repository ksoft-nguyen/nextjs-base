'use client';
import React, { useCallback, useEffect, useState } from 'react';
import StickySidebarLayout from '../StickySidebarLayout/StickySidebarLayout';
import CartItem from '../CartItem/CartItem';
import { ProductPayload } from '@/app/types/product';
import { useCart } from '@/app/context/cartContext';

import { ButtonCommon } from '../Button/ButtonCommon';
import { Kanban, ListDashes, ArrowLeft, Infinity, X, ArrowRightIcon } from '@phosphor-icons/react';
import CartSidebar from '../ManagerCart/CartSidebar';
import StepCartSummary from '../StepCart/StepCartSummary';
import StepCartConfirm, { StepCartConfirmRef } from '../StepCart/StepCartConfirm';
import { createOrderInputFromForm, PaymentCartStatusEnum } from '@/app/types/cart';
import { FormInstance, message } from 'antd';
import { CreateOrderRequest, OrderInput, OrderTypeEnum } from '@/app/types/order';
import dayjs, { Dayjs } from 'dayjs';
import { useStatusService } from '@/app/hooks/useStatusService';
import { useOrderService } from '@/app/hooks/useOrderService';
import { useOrderOperations } from '@/app/hooks/useOrderOperations';
import { useQueryClient } from '@tanstack/react-query';
import { useProductService } from '@/app/hooks/useProductService';
import { checkCode } from '@/app/libs/api/sequenceApi';
import { PaymentMethodEnum } from '@/app/types/payment';
import { usePaymentMethodService } from '@/app/hooks/usePaymentService';
import { RefObject } from 'react';
import ConfirmationModal from '../Modal/ConfirmationModal';
import { useConfirmReturn } from '@/app/hooks/useConfirmReturn';
import { useDateValidationService } from '@/app/hooks/useDateValidationService';
import ConflictModal, { QuantityConflict } from '../Modal/ConflictModal';
import toast from 'react-hot-toast';
import { RefundConfirmation } from './RefundConfirmation';
import { Product } from '@/app/models';
// import { isDateBeforeToday } from '@/app/utils';
// import { subDays } from 'date-fns';

interface OrderCartProps {
  onSubmit: () => void;
  onCancle: () => void;
  form: FormInstance;
  sellProduct: OrderTypeEnum;
  setSellProduct: React.Dispatch<React.SetStateAction<OrderTypeEnum>>;
  typeOrder: OrderTypeEnum;
  isLoading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  setMemberDiscount: React.Dispatch<React.SetStateAction<number>>;
  setMemberPoints: React.Dispatch<React.SetStateAction<number>>;
  memberDiscount: number;
  memberPoints: number;
  quantityDateRental?: number;
  confirmRef: RefObject<StepCartConfirmRef>;
  products?: ProductPayload[];
}

const ListCart: React.FC<OrderCartProps> = ({
  onSubmit,
  onCancle,
  form,
  sellProduct,
  setSellProduct,
  typeOrder,
  isLoading,
  setLoading,
  setMemberDiscount,
  memberDiscount,
  setMemberPoints,
  memberPoints,
  confirmRef,
  products,
}) => {
  const {
    cartItems,
    clearCart,
    activeCartId,
    cartStatus,
    updateFormData,
    formData,
    updateCartStatus,
    updateOrderId,
    idOrder,
  } = useCart();

  const { useGetStatuses } = useStatusService();
  const { data: dataStatus } = useGetStatuses();
  const { validateOrderDates } = useDateValidationService();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [discountError, setDiscountError] = useState<string>('');
  const [depositError, setDepositError] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodEnum>(PaymentMethodEnum.TRANSFER);
  const [cashAmount, setCashAmount] = React.useState<number>(0);
  const [transferAmount, setTransferAmount] = React.useState<number>(0);
  const [paymentSplitError, setPaymentSplitError] = React.useState<string>('');
  const [depositPaymentMethod, setDepositPaymentMethod] = React.useState<PaymentMethodEnum>(PaymentMethodEnum.TRANSFER);
  const [depositCashAmount, setDepositCashAmount] = React.useState<number>(0);
  const [depositTransferAmount, setDepositTransferAmount] = React.useState<number>(0);
  const [depositPaymentSplitError, setDepositPaymentSplitError] = React.useState<string>('');
  const queryClient = useQueryClient();
  const [isChecked] = useState(true);
  const { useCreateOrder, useUpdateOrder } = useOrderService();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const { useGetPaymentMethods } = usePaymentMethodService();
  const [confirmCancelOrderOpen, setConfirmCancelOrderOpen] = useState(false);
  const [idOrderTemp, setIsOrder] = useState<string>('');
  const [conflicts, setConflicts] = useState<QuantityConflict[] | null>(null);
  const { handleCancelOrder, handleCancelDeposit } = useConfirmReturn({ orderId: idOrderTemp });
  const {
    // handleCancelDeposit,
    handleReceiveAndPay,
  } = useOrderOperations();
  const { data: paymentMethods } = useGetPaymentMethods({
    limit: 'unlimited',
  });
  const [messageApi, contextHolder] = message.useMessage();
  const createOrderMutation = useCreateOrder();
  const updateOrderMutation = useUpdateOrder();
  const [totalPriceWithDiscount, setTotalPriceWithDiscount] = useState<number>(0);
  const [totalPriceFake, setTotalPriceFake] = useState<number>(0);
  const [pickupDate, setPickupDate] = useState<Dayjs | null>(
    formData?.pickupDate ? dayjs(formData.pickupDate) : dayjs(new Date())
  );
  // const [rentalStartDate, setRentalStartDate] = useState<Date | null>(
  //   formData?.rentalStartDate ? new Date(formData.rentalStartDate) : null
  // );
  const [depositAmount, setDepositAmount] = useState<string>(formData?.deposit ? String(formData.deposit) : '');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [discount, setDiscount] = useState<number>(formData?.discount ? formData.discount : 0);
  const [discountUnit, setDiscountUnit] = useState<string>(
    formData?.discountUnit ? String(formData.discountUnit) : 'PERCENT'
  );

  const [refundVisible, setRefundVisible] = useState(false);
  const [refundType, setRefundType] = useState<'refund' | 'extra'>();
  const [refundAmount, setRefundAmount] = useState(0);
  // const [refundPaymentMethod, setRefundrefundPaymentMethod] = useState<PaymentMethodEnum>(PaymentMethodEnum.CASH);
  const [pendingOrderData, setPendingOrderData] = useState<CreateOrderRequest | null>(null);

  const getFormattedPayments = () => {
    if (!paymentMethods?.rows) return [];

    const rows = paymentMethods.rows;

    const cashType = rows.find((pm) => pm.code === PaymentMethodEnum.CASH);
    const transferType = rows.find((pm) => pm.code === PaymentMethodEnum.TRANSFER);
    if (paymentMethod === PaymentMethodEnum.BOTH) {
      return [
        {
          paymentTypeId: cashType?.id,
          amount: cashAmount,
        },
        {
          paymentTypeId: transferType?.id,
          amount: transferAmount,
        },
      ];
    }
    if (paymentMethod === PaymentMethodEnum.CASH) {
      return [
        {
          paymentTypeId: cashType?.id || '',
          amount: cashAmount,
        },
      ];
    }

    if (paymentMethod === PaymentMethodEnum.TRANSFER) {
      return [
        {
          paymentTypeId: transferType?.id || '',
          amount: transferAmount,
        },
      ];
    }

    return [];
  };
  const getFormattedDeposit = () => {
    if (!paymentMethods?.rows) return {};

    const rows = paymentMethods.rows;

    const cashType = rows.find((pm) => pm.code === PaymentMethodEnum.CASH);
    const transferType = rows.find((pm) => pm.code === PaymentMethodEnum.TRANSFER);
    if (depositPaymentMethod === PaymentMethodEnum.BOTH) {
      return [
        {
          paymentTypeId: cashType?.id,
          amount: depositCashAmount,
        },
        {
          paymentTypeId: transferType?.id,
          amount: depositTransferAmount,
        },
      ];
    }
    if (depositPaymentMethod === PaymentMethodEnum.CASH) {
      return {
        paymentTypeId: cashType?.id || '',
        amount: depositCashAmount,
      };
    }

    if (depositPaymentMethod === PaymentMethodEnum.TRANSFER) {
      return {
        paymentTypeId: transferType?.id || '',
        amount: depositTransferAmount,
      };
    }

    return {};
  };
  const getFormattedRefund = (amount: number, method: PaymentMethodEnum) => {
    if (!paymentMethods?.rows) return {};

    const rows = paymentMethods.rows;

    const cashType = rows.find((pm) => pm.code === PaymentMethodEnum.CASH);
    const transferType = rows.find((pm) => pm.code === PaymentMethodEnum.TRANSFER);
    if (method === PaymentMethodEnum.CASH) {
      return {
        paymentTypeId: cashType?.id || '',
        amount,
      };
    }

    if (method === PaymentMethodEnum.TRANSFER) {
      return {
        paymentTypeId: transferType?.id || '',
        amount,
      };
    }

    return {};
  };

  const handleSwitchType = (type: OrderTypeEnum) => {
    confirmRef.current?.saveFormData();

    const value = form.getFieldsValue(true);
    setTimeout(() => {
      updateFormData(activeCartId, { ...formData, ...value, type, isDeposit: false });
    }, 0);
    setSellProduct(type);
  };
  let totalPrice = 0;
  let totalQuantity = 0;
  const cartList: ProductPayload[] = cartItems
    .map((item) => {
      if (!products) return null;
      const product = (products ?? [])?.find((p) => p?.id === item.productId);
      if (!product) return null;

      const sizeInfo = product.ProductSizes?.find((size) => size.sizeId === item.sizeId);

      if (!sizeInfo) return null;
      const itemPrice =
        item.price != null
          ? item.price
          : sellProduct === OrderTypeEnum.SALE
          ? product.salePrice
          : product.rentalPrice ?? 0;
      totalQuantity += item.quantity;

      if (sellProduct === OrderTypeEnum.SALE) {
        totalPrice += itemPrice * item.quantity;
      } else {
        totalPrice += itemPrice * item.quantity;
      }

      return {
        ...product,
        totalQuantity: item.quantity,
        sizeId: item.sizeId,
        sizeInfo,
        productSizesInfo: product.ProductSizes ?? [],
        imagesInfo: (product.ProductImages ?? []).map((img) => ({
          id: img.id,
          filePath: img.filePath,
          name: img.name,
        })),
      } as unknown as Product | ProductPayload;
    })
    .filter((p): p is ProductPayload => p !== null);
  const handleReceiveAndUpdate = async () => {
    if (idOrder === '') return;

    setLoading(true);

    try {
      const response = await handleReceiveAndPay(idOrderTemp);
      console.log('Response from handleReceiveAndPay:', response);
      if (response && response.error) {
        throw new Error(response.error);
      }
      console.log('Order received and updated successfully');
      queryClient.removeQueries({ queryKey: ['customers'] });
      queryClient.removeQueries({ queryKey: ['products'] });

      updateFormData(activeCartId, {
        ...formData,
        statusId: dataStatus?.rows.find((s) => s.code === 'DANG_THUE')?.id,
      });

      updateCartStatus(activeCartId, PaymentCartStatusEnum.Done);
    } catch (error) {
      console.error('Error while receiving and updating:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrder = useCallback(async () => {
    const value = await form.validateFields();
    // if (!value.customerName && value.customerId) {
    //   form.setFieldValue('customerName', value.customerId);
    // }
    // if((Number(depositAmount) <= 0 && typeOrder === OrderTypeEnum.RENT) ){
    //   // setDepositError("Số tiền cọc phải lớn hơn 0")
    //   // messageApi.error('Số tiền cọc phải lớn hơn 0!');
    //   // return
    // }else{
    //   setDepositError("")
    // }
    if (depositPaymentMethod === PaymentMethodEnum.BOTH) {
      if (isChecked && depositCashAmount + depositTransferAmount !== Number(depositAmount)) {
        setDepositPaymentSplitError('Tổng cọc tiền mặt và chuyển khoản phải bằng tổng tiền cọc thanh toán');
        messageApi.error('Tổng cọc tiền mặt và chuyển khoản phải bằng tổng tiền cọc thanh toán!');
        return;
      } else {
        setDepositPaymentSplitError('');
      }
    }
    if (paymentMethod === PaymentMethodEnum.BOTH) {
      if (
        isChecked &&
        cashAmount + transferAmount !==
          (typeOrder === OrderTypeEnum.RENT ? Number(totalPriceWithDiscount) : Number(totalPriceFake))
      ) {
        setPaymentSplitError('Tổng tiền mặt và chuyển khoản phải bằng tổng tiền thanh toán');
        messageApi.error('Tổng tiền mặt và chuyển khoản phải bằng tổng tiền thanh toán!');
        return;
      } else {
        setPaymentSplitError('');
      }
    }

    if (paymentSplitError === '' && discountError === '') {
      try {
        const res = await checkCode({
          table: 'Orders',
          field: 'code',
          value: value.code,
        });

        if (res?.existed) {
          form.setFields([
            {
              name: 'code',
              errors: ['Mã đã tồn tại!'],
            },
          ]);
          return;
        }
        setLoading(true);
        const newOrder = createOrderInputFromForm(value);
        const getStatusId = () => {
          if (typeOrder === OrderTypeEnum.RENT) {
            if (isChecked) {
              const id = dataStatus?.rows.find((s) => s.code === 'DA_DAT_COC')?.id;
              form.setFieldValue('statusId', id);
              return id;
            } else {
              const id = dataStatus?.rows.find((s) => s.code === 'DANG_THUE')?.id;
              form.setFieldValue('statusId', id);
              return id;
            }
          } else if (typeOrder === OrderTypeEnum.SALE) {
            const id = dataStatus?.rows.find((s) => s.code === 'DA_MUA')?.id;
            form.setFieldValue('statusId', id);
            return id;
          }
          return undefined;
        };
        const validationResult = await validateOrderDates.mutateAsync({
          code: value.code,
          type: typeOrder,
          rentalStartDate: newOrder.rentalStartDate as Date,
          rentalEndDate: newOrder.rentalEndDate as Date,
          orderItems: cartItems.map((item) => ({
            productId: item.productId as string,
            sizeId: item.sizeId as string,
            quantity: item.quantity as number,
            price: item.price || 0,
          })),
        });
        if (!validationResult.success) {
          if (validationResult.quantityConflicts && validationResult.quantityConflicts.length > 0) {
            setConflicts(validationResult.quantityConflicts);
            setLoading(false);

            return;
          }

          toast.error(validationResult.message || 'Lỗi khi kiểm tra sản phẩm');
          return;
        }
        const finalOrder = {
          ...newOrder,
          orderItemsInfo: cartItems.map((item) => {
            const matchedProduct = products?.find((product) => product.id === item.productId);
            let price =
              item.price !== null
                ? item.price
                : matchedProduct
                ? typeOrder === OrderTypeEnum.RENT
                  ? parseFloat(String(matchedProduct.rentalPrice))
                  : parseFloat(String(matchedProduct.salePrice))
                : 0;
            if (price === undefined || price === null || isNaN(price)) {
              price = 0;
            }
            return {
              productId: item.productId,
              sizeId: item.sizeId,
              quantity: item.quantity,
              price,
            };
          }),
          customerId: newOrder?.customerId === newOrder?.customerName ? null : newOrder?.customerId,
          customerName: newOrder?.customerName?.trim(),
          rentalStartDate: newOrder.rentalStartDate
            ? typeof newOrder.rentalStartDate === 'string'
              ? new Date(newOrder.rentalStartDate)
              : newOrder.rentalStartDate
            : undefined,
          rentalEndDate: newOrder.rentalEndDate
            ? typeof newOrder.rentalEndDate === 'string'
              ? new Date(newOrder.rentalEndDate)
              : newOrder.rentalEndDate
            : undefined,
          wardId: newOrder.province,
          pickupDate: newOrder.rentalStartDate
            ? typeof newOrder.rentalStartDate === 'string'
              ? new Date(newOrder.rentalStartDate)
              : newOrder.rentalStartDate
            : undefined,
          depositDate: pickupDate ? pickupDate.toDate() : undefined,
          type: typeOrder,
          total: typeOrder === OrderTypeEnum.RENT ? totalPriceWithDiscount : totalPriceWithDiscount,
          statusId: getStatusId(),
          deposit: depositAmount !== '' ? Number(depositAmount) : undefined,
          discount,
          memberDiscount,
          discountUnit,
          isNewCustomer: newOrder.isSaveCustomer,
          paymentsInfo: getFormattedPayments(),
          depositInfo: getFormattedDeposit(),
          receiveMethod: newOrder.receiveMethod,
        };
        confirmRef.current?.saveFormData();
        setLoading(true);
        createOrderMutation.mutate(finalOrder, {
          onSuccess: (data) => {
            setIsOrder(data.id);
            queryClient.removeQueries({ queryKey: ['customers'] });
            queryClient.removeQueries({ queryKey: ['products'] });
            queryClient.removeQueries({ queryKey: ['orders'] });
            updateOrderId(activeCartId, data.id);
            messageApi.success('Xác nhận đơn hàng thành công');
            if (typeOrder === OrderTypeEnum.SALE) {
              updateCartStatus(activeCartId, PaymentCartStatusEnum.Done);
            } else {
              if (isChecked) {
                updateCartStatus(activeCartId, PaymentCartStatusEnum.Pending_1);
              } else {
                updateCartStatus(activeCartId, PaymentCartStatusEnum.Done);
              }
            }
            setLoading(false);
          },
          onError: (error) => {
            console.error('Lỗi tạo đơn hàng:', error);
            if ((error as Error)?.message) {
              messageApi.error((error as Error).message);
            } else messageApi.error('Tạo đơn hàng thất bại!');
            setLoading(false);
          },
        });
      } catch {
        messageApi.error('Vui lòng kiểm tra lại thông tin đơn hàng.');
        setLoading(false);
      }
    } else {
      if (paymentSplitError) messageApi.error(paymentSplitError);
      if (discountError) messageApi.error(discountError);
      if (depositError) messageApi.error(depositError);
    }
  }, [
    confirmRef,
    form,
    formData,
    cartItems,
    pickupDate,
    typeOrder,
    depositAmount,
    createOrderMutation,
    dataStatus?.rows,
    products,
    updateCartStatus,
    activeCartId,
    isChecked,
    messageApi,
  ]);

  const handleUpdateOrder = useCallback(async () => {
    const totalBefore = Number(formData?.total) || 0;
    const totalAfter = Number(totalPriceWithDiscount) || 0;

    let extraFee = undefined;
    let refundFee = undefined;
    if (totalBefore > totalAfter) {
      // Give back the money for customer
      refundFee = totalBefore - totalAfter;
    } else if (totalBefore < totalAfter) {
      // Get extra money from customer
      extraFee = totalAfter - totalBefore;
    }
    const value = await form.validateFields();

    if (paymentSplitError === '' && discountError === '') {
      try {
        setLoading(true);
        const updateOrder = createOrderInputFromForm(formData as OrderInput);
        const getStatusId = () => {
          if (typeOrder === OrderTypeEnum.RENT) {
            if (isChecked) {
              const id = dataStatus?.rows.find((s) => s.code === 'DA_DAT_COC')?.id;
              form.setFieldValue('statusId', id);
              return id;
            } else {
              const id = dataStatus?.rows.find((s) => s.code === 'DANG_THUE')?.id;
              form.setFieldValue('statusId', id);
              return id;
            }
          } else if (typeOrder === OrderTypeEnum.SALE) {
            const id = dataStatus?.rows.find((s) => s.code === 'DA_MUA')?.id;
            form.setFieldValue('statusId', id);
            return id;
          }
          return undefined;
        };
        const validationResult = await validateOrderDates.mutateAsync({
          code: formData?.code || value.code,
          type: typeOrder,
          rentalStartDate: updateOrder.rentalStartDate as Date,
          rentalEndDate: updateOrder.rentalEndDate as Date,
          orderItems: cartItems.map((item) => ({
            productId: item.productId as string,
            sizeId: item.sizeId as string,
            quantity: item.quantity as number,
            price: item.price || 0,
          })),
        });
        if (!validationResult.success) {
          setLoading(false);
          if (validationResult.quantityConflicts && validationResult.quantityConflicts.length > 0) {
            setConflicts(validationResult.quantityConflicts);
            return;
          }

          toast.error(validationResult.message || 'Lỗi khi kiểm tra sản phẩm');
          return;
        }
        const finalOrder = {
          id: formData?.id || value.id,
          orderItemsInfo: cartItems.map((item) => {
            const matchedProduct = products?.find((product) => product.id === item.productId);
            let price =
              item.price !== null
                ? item.price
                : matchedProduct
                ? typeOrder === OrderTypeEnum.RENT
                  ? parseFloat(String(matchedProduct.rentalPrice))
                  : parseFloat(String(matchedProduct.salePrice))
                : 0;
            if (price === undefined || price === null || isNaN(price)) {
              price = 0;
            }
            return {
              productId: item.productId,
              sizeId: item.sizeId,
              quantity: item.quantity,
              price,
              id: item?.id,
            };
          }),
          total: typeOrder === OrderTypeEnum.RENT ? totalPriceWithDiscount : totalPriceWithDiscount,
          statusId: getStatusId(),
          paymentsInfo: extraFee ? [getFormattedRefund(extraFee, PaymentMethodEnum.TRANSFER)] : undefined,
          refundInfo: refundFee ? getFormattedRefund(refundFee, PaymentMethodEnum.TRANSFER) : undefined,
        };
        // confirmRef.current?.saveFormData();
        setLoading(false);
        setIsOrder(finalOrder.id);
        setPendingOrderData(finalOrder as CreateOrderRequest);
        if (extraFee) {
          setRefundType('extra');
          setRefundAmount(extraFee);
          setRefundVisible(true);
          return;
        }
        if (refundFee) {
          setRefundType('refund');
          setRefundAmount(refundFee);
          setRefundVisible(true);
          return;
        }
        triggerMutation(finalOrder.id || '', finalOrder as CreateOrderRequest);
      } catch {
        messageApi.error('Vui lòng kiểm tra lại thông tin đơn hàng.');
        setLoading(false);
      }
    } else {
      if (paymentSplitError) messageApi.error(paymentSplitError);
      if (discountError) messageApi.error(discountError);
      if (depositError) messageApi.error(depositError);
    }
  }, [
    confirmRef,
    form,
    formData,
    cartItems,
    pickupDate,
    typeOrder,
    depositAmount,
    createOrderMutation,
    dataStatus?.rows,
    products,
    updateCartStatus,
    activeCartId,
    isChecked,
    messageApi,
  ]);

  const triggerMutation = (id: string, orderData: CreateOrderRequest) => {
    updateOrderMutation.mutate(
      { id, data: orderData },
      {
        onSuccess: ({ data }) => {
          const newTab = window.open('', '_blank');
          if (newTab) {
            newTab.location.href = `/management/list-order/return?orderId=${data.id}`;
          }
          queryClient.removeQueries({ queryKey: ['customers'] });
          queryClient.removeQueries({ queryKey: ['products'] });
          queryClient.removeQueries({ queryKey: ['orders'] });
          messageApi.success('Chỉnh sửa đơn hàng thành công');
          clearCart();
          setLoading(false);
        },
        onError: (error) => {
          console.error('Lỗi chỉnh sửa đơn hàng:', error);
          messageApi.error('Chỉnh sửa đơn hàng thất bại!');
          setLoading(false);
        },
      }
    );
  };

  const handleRefundConfirm = (method: PaymentMethodEnum) => {
    setRefundVisible(false);
    if (!pendingOrderData) return;

    if (refundType === 'refund') {
      pendingOrderData.refundInfo = getFormattedRefund(refundAmount, method);
    } else if (refundType === 'extra') {
      pendingOrderData.paymentsInfo = [getFormattedRefund(refundAmount, method)];
    }

    triggerMutation(idOrderTemp, pendingOrderData);
  };

  useEffect(() => {
    setPickupDate(formData?.pickupDate ? dayjs(formData.pickupDate) : dayjs(new Date()));
    // setRentalStartDate(formData?.rentalStartDate ? new Date(formData.rentalStartDate) : null);
    setMemberPoints(formData?.memberPoints !== undefined ? formData.memberPoints : 0);
    setMemberDiscount(formData?.memberDiscount !== undefined ? formData.memberDiscount : 0);
    setDepositAmount(formData?.deposit !== undefined ? String(formData.deposit) : '');
    setDiscount(formData?.discount !== undefined ? formData.discount : 0);
    setDiscountUnit(formData?.discountUnit ? String(formData.discountUnit) : 'PERCENT');
    setPaymentMethod(
      formData?.paymentMethod ? (formData.paymentMethod as PaymentMethodEnum) : PaymentMethodEnum.TRANSFER
    );
    setCashAmount(formData?.cashAmount !== undefined ? formData.cashAmount : 0);
    setTransferAmount(formData?.transferAmount !== undefined ? formData.transferAmount : 0);
    setDepositPaymentMethod(
      formData?.depositPaymentMethod ? (formData.depositPaymentMethod as PaymentMethodEnum) : PaymentMethodEnum.TRANSFER
    );
    setDepositCashAmount(formData?.depositCashAmount !== undefined ? formData.depositCashAmount : 0);
    setDepositTransferAmount(formData?.depositTransferAmount !== undefined ? formData.depositTransferAmount : 0);
  }, [formData]);
  const getHeightClass = () => {
    if (cartStatus === PaymentCartStatusEnum.Start) {
      return '!h-[calc(100vh-337px)]';
    }

    if (cartStatus === PaymentCartStatusEnum.Pending_1) {
      if (isCollapsed) {
        return '!h-[calc(100vh-308px)]';
      }
      return typeOrder === 'SALE' ? '!h-[calc(100vh-512px)]' : '!h-[calc(100vh-595px)]';
    }

    if (cartStatus === PaymentCartStatusEnum.Pending) {
      if (isCollapsed) {
        return `${paymentMethod === PaymentMethodEnum.BOTH ? '!h-[calc(100vh-420px)]' : '!h-[calc(100vh-368px)]'} `;
      }
      return typeOrder === 'SALE'
        ? `${paymentMethod === PaymentMethodEnum.BOTH ? '!h-[calc(100vh-638px)]' : '!h-[calc(100vh-586px)]'} `
        : `${paymentMethod === PaymentMethodEnum.BOTH ? '!h-[calc(100vh-745px)]' : '!h-[calc(100vh-655px)]'} `;
    }
    if (isCollapsed) {
      return '!h-[calc(100vh-320px)]';
    }

    return typeOrder === 'SALE' ? '!h-[calc(100vh-538px)]' : '!h-[calc(100vh-607px)]';
  };
  const handleCancelOrderClick = () => {
    setConfirmCancelOrderOpen(true);
  };
  const handleConfirmCancelOrder = async (reason?: string) => {
    setConfirmCancelOrderOpen(false);
    if (handleCancelOrder) {
      await handleCancelOrder(idOrderTemp, reason || '');
      updateFormData(activeCartId, { ...formData, statusId: dataStatus?.rows.find((s) => s.code === 'DA_HUY')?.id });
      updateCartStatus(activeCartId, PaymentCartStatusEnum.Done);
    }
  };
  const handleCancelDepositClick = () => {
    setConfirmCancelOpen(true);
  };
  const handleConfirmCancelDeposit = async () => {
    setConfirmCancelOpen(false);
    if (handleCancelDeposit) {
      await handleCancelDeposit(idOrderTemp);
      setLoading(true);
      if (idOrder !== '') {
        await handleCancelDeposit(idOrderTemp);
        setLoading(false);
        queryClient.removeQueries({ queryKey: ['customers'] });
        queryClient.removeQueries({ queryKey: ['products'] });
        setMemberPoints(memberPoints - totalPriceFake);
        updateFormData(activeCartId, {
          ...formData,
          memberPoints: memberPoints - totalPriceFake,
          statusId: dataStatus?.rows.find((s) => s.code === 'BO_COC')?.id,
        });
        updateCartStatus(activeCartId, PaymentCartStatusEnum.Pending_2);
      }
    }
  };
  const heightClass = getHeightClass();
  useEffect(() => {
    setIsOrder(idOrder ?? '');
  }, [idOrder]);
  return (
    <StickySidebarLayout top={0}>
      {contextHolder}
      <CartSidebar
        onSwitchCart={() => {
          confirmRef.current?.saveFormData();
          // setTimeout(() => {
          //   onSwitchCart();
          // }, 2000);
        }}
      />
      <div className='text-[var(--textBlack56)]  w-[460px] bg-white py-3 pl-6 pr-16 shadow-lg border-l border-l-[#dbdbdb]'>
        <div className='flex justify-between items-center h-12'>
          {cartStatus !== PaymentCartStatusEnum.Start && (
            <ButtonCommon
              icon={<ArrowLeft size={14} />}
              onClick={() => {
                confirmRef.current?.saveFormData();
                setTimeout(() => {
                  onCancle();
                }, 500);
                if (cartStatus === PaymentCartStatusEnum.Done || cartStatus === PaymentCartStatusEnum.Pending_2) {
                  setPickupDate(null);
                  setDepositAmount('');
                  setDiscount(0);
                  setDiscountUnit('PERCENT');
                }
              }}
              color='soft'
              radius='rounded'
              className=''
            >
              Trở Về
            </ButtonCommon>
          )}
          <p className='font-bold text-xl text-[#0000008F]'>GIỎ HÀNG #{activeCartId}</p>
          <p
            className='text-[#3B82F6] text-xs cursor-pointer'
            onClick={() => {
              clearCart();
              form.resetFields();
            }}
          >
            Xóa giỏ hàng
          </p>
        </div>
        <div className='my-3 flex'>
          {(cartStatus === PaymentCartStatusEnum.Start || cartStatus === PaymentCartStatusEnum.Pending) && (
            <div className='bg-[#0000000A] p-1 rounded-lg '>
              <ButtonCommon
                icon={<Kanban size={18} />}
                onClick={() => {
                  handleSwitchType(OrderTypeEnum.RENT);
                }}
                radius='rounded'
                className={`px-4 py-2 ${
                  sellProduct === OrderTypeEnum.SALE ? 'bg-transparent' : 'bg-[#F78248] text-white'
                } `}
              >
                Thuê đồ
              </ButtonCommon>
              <ButtonCommon
                icon={<ListDashes size={18} />}
                onClick={() => {
                  handleSwitchType(OrderTypeEnum.SALE);
                }}
                radius='rounded'
                className={`px-4 py-2 ${
                  sellProduct === OrderTypeEnum.SALE ? 'bg-[#F78248] text-white' : 'bg-transparent'
                } `}
              >
                Bán đồ
              </ButtonCommon>
            </div>
          )}
        </div>
        <div
          className={`${heightClass} transition-[height] duration-500 ease-in-out scroll-hide  overflow-y-auto scroll-hide w-full relative z-100`}
        >
          <div className='flex flex-col gap-4'>
            {cartList.map((product) => (
              <CartItem
                key={product.id + product.sizeId}
                sellProduct={sellProduct}
                product={{
                  ...product,
                  totalQuantity: product.totalQuantity ?? 0,
                }}
              />
            ))}
          </div>
        </div>
        {cartStatus === PaymentCartStatusEnum.Start && (
          <StepCartSummary totalQuantity={totalQuantity} totalPrice={totalPrice} />
        )}

        {cartStatus !== PaymentCartStatusEnum.Start && (
          <StepCartConfirm
            ref={confirmRef}
            totalQuantity={totalQuantity}
            totalPrice={totalPrice}
            form={form}
            isChecked={isChecked}
            pickupDate={pickupDate}
            memberPoints={memberPoints}
            depositAmount={depositAmount}
            setPickupDate={setPickupDate}
            setDepositAmount={setDepositAmount}
            setDiscount={setDiscount}
            setDiscountUnit={setDiscountUnit}
            discount={discount}
            discountUnit={discountUnit}
            setTotalPriceFake={setTotalPriceFake}
            discountError={discountError}
            setDiscountError={setDiscountError}
            depositError={depositError}
            setDepositError={setDepositError}
            typeOrder={typeOrder}
            memberDiscount={memberDiscount}
            isCollapsed={isCollapsed}
            setIsCollapsed={setIsCollapsed}
            setTotalPriceWithDiscount={setTotalPriceWithDiscount}
            paymentMethod={paymentMethod}
            cashAmount={cashAmount}
            transferAmount={transferAmount}
            paymentSplitError={paymentSplitError}
            setPaymentMethod={setPaymentMethod}
            setCashAmount={setCashAmount}
            setTransferAmount={setTransferAmount}
            setPaymentSplitError={setPaymentSplitError}
            depositPaymentMethod={depositPaymentMethod}
            setDepositPaymentMethod={setDepositPaymentMethod}
            depositCashAmount={depositCashAmount}
            setDepositCashAmount={setDepositCashAmount}
            depositTransferAmount={depositTransferAmount}
            setDepositTransferAmount={setDepositTransferAmount}
            depositPaymentSplitError={depositPaymentSplitError}
            setDepositPaymentSplitError={setDepositPaymentSplitError}
          />
        )}

        {cartStatus === PaymentCartStatusEnum.Start && (
          <ButtonCommon
            color='none'
            size='md'
            radius='rounded'
            className='bg-[var(--primaryColor500)] px-3 w-full !py-3 text-white font-bold hover:bg-[var(--primaryColor300)]'
            iconPosition='left'
            isDisabled={isLoading}
            icon={<Infinity size={20} color='#fff' />}
            onClick={() => {
              confirmRef.current?.saveFormData();
              setTimeout(() => {
                onSubmit();
              }, 500);
            }}
          >
            <>{isLoading ? 'Đang xác nhận ...' : 'Xác nhận thông tin đơn hàng'} </>
          </ButtonCommon>
        )}
        {cartStatus === PaymentCartStatusEnum.Pending && (
          <ButtonCommon
            color='none'
            size='md'
            isDisabled={isLoading}
            radius='rounded'
            className='bg-[var(--primaryColor500)] px-3 w-full !py-3 text-white font-bold hover:bg-[var(--primaryColor300)]'
            iconPosition='left'
            onClick={handleCreateOrder}
          >
            <>{isLoading ? 'Đang xác nhận ...' : 'Xác nhận hoàn tất'} </>
          </ButtonCommon>
        )}

        {cartStatus === PaymentCartStatusEnum.Pending_1 && (
          <div className='flex justify-between items-center gap-2'>
            {/* <ButtonCommon
                color='soft'
                size='md'
                radius='rounded'
                onClick={async() => {
                  setLoading(true);
                  if (idOrder !== "") {
                    await handleCancelDeposit(idOrderTemp);
                    setLoading(false);
                    queryClient.removeQueries({ queryKey: ['customers'] });
                    queryClient.removeQueries({ queryKey: ['products'] });
                    setMemberPoints(memberPoints - totalPriceWithDiscount)
                    updateFormData(activeCartId,{...formData, statusId: dataStatus?.rows.find((s) => s.code === 'BO_COC')?.id})
                    updateCartStatus(activeCartId, PaymentCartStatusEnum.Pending_2);
                  }
                }}
                className='font-medium !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)]'
                icon={<X size={20} />}
              >
                Bỏ cọc
              </ButtonCommon> */}
            <ButtonCommon
              color='soft'
              size='xs'
              radius='rounded'
              onClick={handleCancelOrderClick}
              className='w-[30%] font-medium !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)]'
              icon={<X size={20} />}
            >
              Hủy đơn
            </ButtonCommon>
            <ButtonCommon
              color='primary'
              size='xs'
              isDisabled={isLoading}
              radius='rounded'
              className='bg-[var(--primaryColor500)] text-white flex-1 font-medium text-white hover:bg-[var(--primaryColor300)]'
              iconPosition='right'
              onClick={() => {
                clearCart(), window.open(`/management/list-order/return?orderId=${idOrder}`, '_blank');
              }}
              icon={<ArrowRightIcon size={20} color='#fff' />}
            >
              <>Đi đến chi tiết </>
            </ButtonCommon>
            <ConfirmationModal
              isOpen={isModalOpen}
              onCancel={() => setIsModalOpen(false)}
              onConfirm={() => {
                setIsModalOpen(false);
                handleReceiveAndUpdate();
              }}
              title='Xác nhận nhận hàng'
              subtitle='Bạn có chắc chắn muốn nhận hàng cho đơn hàng này? Hành động này không thể hoàn tác.'
              icon='success'
              confirmText='Nhận hàng'
              cancelText='Hủy'
              confirmLoading={isLoading}
            />
          </div>
        )}
        {(cartStatus === PaymentCartStatusEnum.Done || cartStatus === PaymentCartStatusEnum.Pending_2) && (
          <div className='flex justify-between items-center gap-2'>
            {cartStatus === PaymentCartStatusEnum.Pending_2 ? (
              <ButtonCommon
                color='none'
                size='md'
                isDisabled={isLoading}
                radius='rounded'
                className='bg-[var(--primaryColor500)] px-3 w-full !py-3 text-white font-bold hover:bg-[var(--primaryColor300)]'
                iconPosition='right'
                onClick={() => {
                  clearCart(), window.open(`/management/list-order/return?orderId=${idOrder}`, '_blank');
                }}
                icon={<ArrowRightIcon size={20} color='#fff' />}
              >
                <>Đi đến trang chi tiết </>
              </ButtonCommon>
            ) : (
              <>
                {formData?.statusId !== dataStatus?.rows.find((s) => s.code === 'DA_HUY')?.id && (
                  <>
                    {typeOrder === OrderTypeEnum.SALE ? (
                      <ButtonCommon
                        color='soft'
                        size='md'
                        radius='rounded'
                        onClick={handleCancelOrderClick}
                        className='font-medium !py-3 !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)] whitespace-nowrap'
                        icon={<X size={20} />}
                      >
                        Hủy đơn
                      </ButtonCommon>
                    ) : (
                      <ButtonCommon
                        color='soft'
                        size='md'
                        radius='rounded'
                        onClick={handleCancelDepositClick}
                        className='font-medium !py-3 !bg-[var(--colorRed50)] hover:!text-[var(--sematicErrorColor500)] text-[var(--sematicErrorColor500)] whitespace-nowrap'
                        icon={<X size={20} />}
                      >
                        Bỏ cọc
                      </ButtonCommon>
                    )}
                  </>
                )}
                <ButtonCommon
                  color='none'
                  size='md'
                  isDisabled={isLoading}
                  radius='rounded'
                  className='bg-[var(--primaryColor500)] px-3 w-full !py-3 text-white font-bold hover:bg-[var(--primaryColor300)]'
                  iconPosition='right'
                  onClick={() => {
                    clearCart(), window.open(`/management/list-order/return?orderId=${idOrder}`, '_blank');
                  }}
                  icon={<ArrowRightIcon size={20} color='#fff' />}
                >
                  <>Đi đến trang chi tiết </>
                </ButtonCommon>
              </>
            )}
          </div>
        )}
        {cartStatus === PaymentCartStatusEnum.Update_Order && (
          <ButtonCommon
            color='none'
            size='md'
            radius='rounded'
            className='bg-[var(--primaryColor500)] px-3 w-full !py-3 text-white font-bold hover:bg-[var(--primaryColor300)]'
            iconPosition='left'
            isDisabled={isLoading}
            icon={<Infinity size={20} color='#fff' />}
            onClick={() => {
              handleUpdateOrder();
            }}
          >
            <>{isLoading ? 'Đang cập nhật ...' : 'Xác nhận hoàn tất chỉnh sửa'} </>
          </ButtonCommon>
        )}
      </div>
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
      {conflicts && conflicts.length > 0 && (
        <ConflictModal
          conflicts={conflicts}
          onClose={() => {
            setConflicts(null);
          }}
        />
      )}
      {refundType && (
        <RefundConfirmation
          visible={refundVisible}
          type={refundType}
          amount={refundAmount}
          onConfirm={handleRefundConfirm}
          onCancel={() => setRefundVisible(false)}
        />
      )}
    </StickySidebarLayout>
  );
};

export default ListCart;

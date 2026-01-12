import { PaymentMethodEnum } from '@/app/types/payment';
import { Modal, Radio } from 'antd';
import { useEffect, useState } from 'react';

interface RefundConfirmationProps {
  visible: boolean;
  onConfirm: (paymentMethod: PaymentMethodEnum) => void;
  onCancel: () => void;
  type: 'refund' | 'extra';
  amount: number;
  defaultMethod?: PaymentMethodEnum;
}

export const RefundConfirmation = ({
  visible,
  onConfirm,
  onCancel,
  type,
  amount,
  defaultMethod = PaymentMethodEnum.TRANSFER,
}: RefundConfirmationProps) => {
  const [method, setMethod] = useState<PaymentMethodEnum>(defaultMethod);

  useEffect(() => {
    setMethod(defaultMethod);
  }, [defaultMethod]);

  const isRefund = type === 'refund';

  return (
    <Modal
      title={
        <span>
          Xác nhận&nbsp;
          <span className={type === 'refund' ? 'text-red-600 font-semibold' : 'text-green-600 font-semibold'}>
            {type === 'refund' ? 'hoàn tiền' : 'thu thêm tiền'}
          </span>
          &nbsp;{type === 'refund' ? 'cho khách' : 'từ khách'}
        </span>
      }
      open={visible}
      onCancel={onCancel}
      onOk={() => onConfirm(method)}
      okText='Xác nhận'
      cancelText='Hủy'
      centered
    >
      <div className='mb-4 text-sm text-gray-700'>
        Số tiền:&nbsp;
        <span className={`text-lg font-bold ${isRefund ? 'text-red-600' : 'text-green-600'}`}>
          {amount.toLocaleString()} đ
        </span>
      </div>
      <Radio.Group onChange={(e) => setMethod(e.target.value)} value={method} className='flex flex-col gap-2'>
        <Radio value={PaymentMethodEnum.TRANSFER}>Chuyển khoản</Radio>
        <Radio value={PaymentMethodEnum.CASH}>Tiền mặt</Radio>
      </Radio.Group>
    </Modal>
  );
};

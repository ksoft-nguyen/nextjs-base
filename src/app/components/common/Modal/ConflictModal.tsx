import { FC } from 'react';
import { Modal, Button } from 'antd';
import { format } from 'date-fns';
import { ArrowRight, WarningCircle } from '@phosphor-icons/react';
import { ButtonCommon } from '../Button/ButtonCommon';
import { Product } from '@/app/types/product';
import { Size } from '@/app/types/size';
import React from 'react';
import { OrderWithRelations } from '@/app/types/order';

// TypeScript interfaces
export interface QuantityConflict {
  orderId?: string;
  order?: OrderWithRelations;
  orderCode?: string;
  startRentalDate?: string | Date;
  endRentalDate?: string | Date;
  productId: string;
  product: Product;
  productName?: string;
  sizeId?: string;
  size?: Size;
  sizeName?: string;
  deposited: number;
  requested: number;
  quantity: number;
}

interface ConflictModalProps {
  conflicts: QuantityConflict[] | null;
  onClose: () => void;
  title?: string;
}

const ConflictModal: FC<ConflictModalProps> = ({ conflicts, onClose, title = 'Xung đột số lượng sản phẩm' }) => {
  React.useEffect(() => {
    console.log('Conflicts:', conflicts);
  }, [conflicts]);
  return (
    <Modal
      open={!!conflicts && conflicts.length > 0}
      onCancel={onClose}
      title={
        <div className='flex items-center gap-2 text-red-500'>
          <WarningCircle size={24} weight='fill' />
          <span>{title}</span>
        </div>
      }
      footer={[
        <Button key='close' type='primary' onClick={onClose} className='bg-[var(--primaryColor500)]'>
          Đóng
        </Button>,
      ]}
      centered
      width={600}
    >
      <div className='p-4'>
        <p className='text-red-500 mb-4 font-medium'>
          Không đủ số lượng sản phẩm trong khoảng thời gian đã chọn. Vui lòng điều chỉnh ngày hoặc số lượng.
        </p>

        <div className='space-y-4 max-h-[400px] overflow-y-auto'>
          {conflicts?.map((conflict, index) => (
            <div key={index} className='border border-gray-200 p-4 rounded-lg shadow-sm bg-[var(--textBlack2)]'>
              {/* Thông tin sản phẩm */}
              <div className='flex items-start bg-blue-50 p-3 rounded-lg gap-3 mb-3'>
                <div className='flex-1'>
                  <div className='flex justify-between items-start mb-1'>
                    <p className='font-medium text-[var(--textBlack)]'>
                      {conflict.product?.name || conflict.productName || `Sản phẩm ID: ${conflict.productId}`} #
                      {conflict.product?.code}
                    </p>

                    {(conflict.size?.code || conflict.sizeName) && (
                      <span className='px-2 py-1 bg-gray-100 rounded text-xs font-medium whitespace-nowrap'>
                        Size: {conflict.size?.code || conflict.sizeName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Thông tin số lượng */}
              <div className='grid grid-cols-3 gap-4 text-sm mb-3 bg-gray-50 p-3 rounded-lg'>
                <div className='text-center'>
                  <p className='text-gray-500 mb-1'>Số lượng yêu cầu</p>
                  <p className='font-bold text-red-500 text-lg'>{conflict.requested}</p>
                </div>

                <div className='text-center'>
                  <p className='text-gray-500 mb-1'>Số lượng hiện có</p>
                  <p className='font-bold text-[var(--textBlack)] text-lg'>{conflict.quantity}</p>
                </div>

                <div className='text-center'>
                  <p className='text-gray-500 mb-1'>Đã đặt trước</p>
                  <p className='font-bold text-blue-500 text-lg'>{conflict.deposited}</p>
                </div>
              </div>
              {conflict.orderId && (
                <div className='mt-2 p-3 bg-[var(--primaryColor50)] rounded border flex items-center justify-between border-[var(--primaryColor100)]'>
                  <div>
                    <p className='text-sm font-medium mb-1'>
                      Xung đột với đơn hàng{' '}
                      <span className='text-[var(--primaryColor700)]'>
                        {conflict?.order?.code && conflict.order.code}
                      </span>
                      :{' '}
                    </p>
                    {conflict?.order?.rentalStartDate && conflict.order?.rentalEndDate && (
                      <p className='text-sm'>
                        <span className='text-gray-500'>Thời gian:</span>{' '}
                        {format(new Date(conflict.order.rentalStartDate), 'dd/MM/yyyy')} -{' '}
                        {format(new Date(conflict.order.rentalEndDate), 'dd/MM/yyyy')}
                      </p>
                    )}
                  </div>
                  <ButtonCommon
                    className='mt-2 flex items-center gap-1 text-sm font-medium'
                    color=''
                    size='xs'
                    radius='rounded'
                    onClick={() => {
                      window.open(`/management/list-order/return?orderId=${conflict.orderId}`, '_blank');
                    }}
                    icon={<ArrowRight size={16} weight='bold' />}
                  >
                    Đi tới đơn hàng
                  </ButtonCommon>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};

export default ConflictModal;

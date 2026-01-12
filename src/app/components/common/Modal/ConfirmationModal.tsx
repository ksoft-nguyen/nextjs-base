'use client';
import React, { useState } from 'react';
import { Modal } from 'antd';
import { WarningCircle, CheckCircle, Info, Trash } from '@phosphor-icons/react';
import { ConfirmationModalProps } from '@/app/utils';
import { ButtonCommon } from '../Button/ButtonCommon';

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onCancel,
  onConfirm,
  title,
  subtitle,
  icon = 'warning',
  confirmText = 'Đồng Ý',
  cancelText = 'Hủy',
  confirmLoading = false,
  showReasonInput = false,
  onConfirmReason = () => {}, // Default to empty function if not provided
}) => {
  const [reason, setReason] = useState('');
  React.useEffect(() => {
    if (!isOpen) setReason('');
  }, [isOpen]);
  const getIcon = () => {
    const size = 32;

    switch (icon) {
      case 'success':
        return <CheckCircle size={size} weight='fill' color='var(--sematicSuccessColor)' />;
      case 'error':
        return <WarningCircle size={size} weight='fill' color='var(--sematicErrorColor)' />;
      case 'info':
        return <Info size={size} weight='fill' color='var(--sematicInfoColor)' />;
      case 'delete':
        return <Trash size={size} color='var(--sematicErrorColor)' />;
      case 'warning':
      default:
        return <WarningCircle size={size} weight='fill' color='var(--sematicWarningColor)' />;
    }
  };

  return (
    <Modal
      open={isOpen}
      onCancel={onCancel}
      footer={null}
      width={500}
      centered
      closeIcon={false}
      className='modal-none-padding'
    >
      <div className=' bg-white rounded-lg'>
        <div className='flex gap-4'>
          <div className='flex-shrink-0'>{getIcon()}</div>

          <div className='flex-1'>
            <h3 className='text-[20px] font-bold leading-[24px] text-[var(--opacityTextColor)]'>{title}</h3>
            <div className='text-[14px] leading-[20px] text-[var(--opacityTextColor)] !mt-2'>{subtitle}</div>
            {showReasonInput && (
              <textarea
                className='w-full mt-3 p-2 border border-[var(--textBlack56)] focus:outline-none rounded text-sm'
                rows={3}
                placeholder='Nhập lý do hủy đơn hàng...'
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            )}
          </div>
        </div>

        <div className='flex justify-end gap-2 mt-6'>
          <ButtonCommon color='none' className='text-black' radius='rounded' onClick={onCancel}>
            {cancelText}
          </ButtonCommon>

          <ButtonCommon
            color='primary'
            radius='rounded'
            onClick={showReasonInput ? () => onConfirmReason(reason) : onConfirm}
            loading={confirmLoading}
          >
            {confirmText}
          </ButtonCommon>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;

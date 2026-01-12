'use client';

import React, { useCallback, useState, useEffect } from 'react';
import { Modal, Form, Input } from 'antd';
import { SwitchCommon, ButtonCommon, ErrorMessage } from '@/app/components';
import { SizeRecord } from '@/app/types/size';

interface SizeFormModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onSubmit: (values: Partial<SizeRecord>) => void;
  onCheckCodeExists?: (code: string) => Promise<boolean>;
  editMode?: boolean;
  initialData?: SizeRecord | null;
  isSubmitting?: boolean;
}

const SizeFormModal: React.FC<SizeFormModalProps> = ({
  isOpen,
  onCancel,
  onSubmit,
  editMode = false,
  onCheckCodeExists,
  initialData = null,
  isSubmitting = false,
}) => {
  const [form] = Form.useForm();
  const [isActive, setIsActive] = useState<boolean>(true);
  const [modalOpened, setModalOpened] = useState(false);
  const [isCheckingCode, setIsCheckingCode] = useState(false);
  // Handle toggle active status
  const handleToggleActive = useCallback((checked: boolean) => {
    setIsActive(checked);
  }, []);

  // Generate code when modal opens for create mode
  useEffect(() => {
    if (isOpen && !modalOpened) {
      setModalOpened(true);
    }

    if (!isOpen) {
      setModalOpened(false);
    }
  }, [isOpen, editMode, modalOpened, form]);

  // Set form values when modal opens
  useEffect(() => {
    if (isOpen) {
      if (editMode && initialData) {
        setIsActive(initialData.isActive || false);
        form.setFieldsValue({
          name: initialData.name,
          code: initialData.code,
          isActive: initialData.isActive,
        });
      } else if (!editMode) {
        form.resetFields();
        setIsActive(true);
        form.setFieldsValue({
          isActive: true,
        });
      }
    }
  }, [isOpen, form, editMode, initialData]);

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    try {
      // Validate form fields first
      const values = await form.validateFields();

      // Don't check for duplicates in edit mode or if we don't have the check function
      if (!editMode && onCheckCodeExists) {
        setIsCheckingCode(true);
        const codeExists = await onCheckCodeExists(values.code);
        setIsCheckingCode(false);

        if (codeExists) {
          // Code already exists, show error and focus field
          form.setFields([
            {
              name: 'code',
              errors: ['Mã kích thước này đã tồn tại, vui lòng nhập mã khác'],
            },
          ]);
          return; // Stop submission
        }
      }

      // If we get here, code is unique or we're in edit mode
      onSubmit({
        ...values,
        isActive,
      });
    } catch (error) {
      // Form validation error, handled by Form
      console.error('Form validation error:', error);
    }
  }, [form, onSubmit, isActive, editMode, onCheckCodeExists]);
  return (
    <Modal
      title={
        <div className='flex flex-col bg-white py-[6px] px-[12px] rounded-lg gap-2'>
          <h2 className='text-[18px] font-bold leading-[24px]'>
            {editMode ? 'CHỈNH SỬA KÍCH THƯỚC' : 'TẠO KÍCH THƯỚC MỚI'}
          </h2>
          <p className='text-[14px] leading-[20px] text-[var(--textBlack56)] font-normal'>
            {editMode
              ? 'Vui lòng chỉnh sửa thông tin kích thước theo nhu cầu của bạn'
              : 'Vui lòng điền đầy đủ thông tin của kích thước trước khi thêm mới'}
          </p>
        </div>
      }
      open={isOpen}
      onCancel={onCancel}
      footer={null}
      width={600}
      centered
      className='size-modal'
      closeIcon={null}
    >
      <div className='px-[12px] py-[6] mb-[12px] max-h-[calc(100vh-200px)] overflow-y-auto'>
        <Form
          form={form}
          requiredMark={false}
          layout='vertical'
          className='bg-white flex flex-col rounded-lg py-[24px] px-[48px] font-medium text-[14px] leading-[20px] gap-3 bg-[var(--textBlack2)]'
        >
          {/* Hidden form item for isActive */}
          <Form.Item name='isActive' hidden initialValue={true}>
            <Input />
          </Form.Item>

          <div className='flex items-start '>
            <Form.Item
              label={
                <span className='relative'>
                  Tên kích thước
                  <span className='absolute top-0.5 -right-3.5 text-red-500 text-[8px] font-bold'>✱</span>
                </span>
              }
              name='name'
              className='flex-1'
              rules={[
                { required: true, message: <ErrorMessage message='Giá trị này là bắt buộc, bạn phải nhập giá trị!' /> },
                { max: 100, message: <ErrorMessage message='Tên kích thước không được vượt quá 100 ký tự!' /> },
              ]}
            >
              <Input placeholder='Nhập vào tên kích thước' />
            </Form.Item>
          </div>
          <div className='flex items-start gap-4'>
            <Form.Item
              label={
                <span className='relative'>
                  Mã kích thước <span className='absolute top-0.5 -right-3.5 text-red-500 text-[8px] font-bold'>✱</span>
                </span>
              }
              name='code'
              className='flex-1'
              rules={[
                { required: true, message: <ErrorMessage message='Vui lòng nhập mã kích thước!' /> },
                { max: 20, message: <ErrorMessage message='Mã kích thước không được vượt quá 20 ký tự!' /> },
                {
                  pattern: /^[a-zA-Z0-9_]+$/,
                  message: <ErrorMessage message='Mã kích thước chỉ được chứa chữ cái, số và dấu gạch dưới!' />,
                },
              ]}
            >
              <Input placeholder='Nhập vào mã... ' disabled={editMode} />
            </Form.Item>

            <div className='mt-8 flex items-center ml-4'>
              <SwitchCommon label='Kích hoạt' isActive={isActive} record={{}} onToggle={handleToggleActive} />
            </div>
          </div>
        </Form>
      </div>

      <div className='flex justify-center gap-3 mt-6'>
        <ButtonCommon
          color='none'
          className='!text-[var(--textBlack100)]'
          size='md'
          radius='rounded'
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Hủy
        </ButtonCommon>
        <ButtonCommon
          color='primary'
          size='md'
          radius='rounded'
          loading={isSubmitting || isCheckingCode}
          onClick={handleSubmit}
        >
          {editMode ? 'Cập nhật' : 'Thêm kích thước'}
        </ButtonCommon>
      </div>
    </Modal>
  );
};

export default SizeFormModal;

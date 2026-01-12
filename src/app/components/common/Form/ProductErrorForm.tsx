'use client';

import React, { useState } from 'react';
import { CaretDown, Eye, FileImage, X, File } from '@phosphor-icons/react';
import { Checkbox, Upload, Modal, Image } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { ButtonCommon } from '../Button/ButtonCommon';
import type { UploadProps, RcFile } from 'antd/es/upload/interface';
import { InputCommon } from '../Input/InputCommon';
import { ProductErrorFormProps } from '@/app/types';
import { useMediaQuery } from 'react-responsive';
const { Dragger } = Upload;

const ProductErrorForm: React.FC<ProductErrorFormProps> = ({
  productInfo,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) => {
  const [reason, setReason] = useState('');
  const [uploadedImages, setUploadedImages] = useState<RcFile[]>([]);
  const [compensationConfirmed, setCompensationConfirmed] = useState(true);
  const [compensationAmount, setCompensationAmount] = useState(0);
  //  preview state
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');
  const [errorQuantity, setErrorQuantity] = useState(productInfo?.quantity || 0);
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  // Helper function to get file preview URL
  const isImageFile = (file: File): boolean => {
    return file.type.startsWith('image/');
  };

  // Helper function to get file icon
  const getFileIcon = (file: File) => {
    if (isImageFile(file)) {
      return <FileImage size={20} className='text-blue-500' />;
    }
    return <File size={20} className='text-gray-500' />;
  };
  const getBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  const renderFileItem = (file: RcFile, index: number) => {
    const isImage = isImageFile(file);

    return (
      <div
        key={index}
        className='flex items-center p-2 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors'
      >
        <div className='flex items-center gap-3 flex-1'>
          {/* File icon or thumbnail */}
          <div className='w-10 h-10 flex items-center justify-center bg-white rounded border'>
            {isImage ? (
              <Image
                src={URL.createObjectURL(file)}
                preview={false}
                alt={file.name}
                className='w-full h-full object-cover rounded'
              />
            ) : (
              getFileIcon(file)
            )}
          </div>

          {/* File info */}
          <div className='flex-1 min-w-0'>
            <div
              className='text-xs font-medium text-gray-900 overflow-hidden whitespace-nowrap text-ellipsis max-w-full'
              title={file.name}
            >
              {file.name}
            </div>
            <div className='text-xs text-gray-500'>{(file.size / 1024).toFixed(1)} KB</div>
          </div>
        </div>

        {/* Actions */}
        <div className='flex items-center gap-2 ml-3'>
          {isImage && (
            <button
              onClick={async () => {
                const preview = await getBase64(file);
                setPreviewImage(preview);
                setPreviewVisible(true);
                setPreviewTitle(file.name);
              }}
              className='p-1.5 text-blue-500 hover:bg-blue-50 rounded transition-colors'
              title='Xem trước'
            >
              <Eye size={16} />
            </button>
          )}

          <button
            onClick={() => {
              setUploadedImages((prev) => prev.filter((_, i) => i !== index));
            }}
            className='p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors'
            title='Xóa'
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  };
  // Antd upload props
  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    accept: 'image/*,.xls,.xlsm,.xlm,.xlsx,.pdf,.doc,.docx',
    beforeUpload: (file: RcFile) => {
      setUploadedImages((prev) => [...prev, file]);
      return false;
    },
    showUploadList: false,
    onDrop(e) {
      console.log('Dropped files', e.dataTransfer.files);
    },
  };

  const fileTypesHelpText = 'Hỗ trợ các loại tệp tin....';

  // Submit form
  const handleSubmit = () => {
    if (onSubmit && isFormValid) {
      onSubmit({
        reason,
        images: uploadedImages,
        compensationConfirmed,
        compensationAmount: compensationAmount || 0,
        errorQuantity,
      });
    }
  };

  // Check if form is valid
  const isFormValid =
    reason.trim() !== '' && (!compensationConfirmed || compensationAmount !== undefined) && errorQuantity > 0;

  return (
    <>
      <div className='w-full h-full px-6 py-3 pb-1 bg-white rounded-lg flex flex-col justify-between relative  overflow-y-auto'>
        {/* Header */}
        <div className='flex justify-center items-center h-4'>
          <div className='text-black/60 text-base font-bold font-inter leading-normal'>THÔNG TIN SẢN PHẨM LỖI</div>
        </div>

        {/* Form Content */}
        <div className='flex-1 flex flex-col gap-3 mt-3'>
          {/* Reason Input */}
          <div className='flex flex-col gap-2'>
            <div className='flex items-center gap-1'>
              <span className='text-black text-sm font-normal font-inter leading-tight'>Lý do</span>
              <span className='text-red-500 text-sm font-normal font-inter leading-tight'>*</span>
            </div>
            <div className='bg-white rounded-lg border border-black/20 overflow-hidden'>
              <textarea
                className='w-full px-4 py-3 text-gray-800 text-sm font-normal font-inter leading-tight resize-none focus:outline-none focus:!border-blue-500 '
                rows={3}
                placeholder='Nhập mô tả chi tiết về lỗi sản phẩm...'
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

          {/* Product Info */}
          {productInfo && (
            <div className='flex items-center gap-6 h-8'>
              {productInfo.size && (
                <div className='w-36'>
                  <div className='px-3 py-1.5 bg-white rounded-lg border border-black/20 flex items-center justify-between'>
                    <span className='text-black text-sm font-normal font-inter leading-tight'>{productInfo.size}</span>
                    <CaretDown size={14} className='text-black' />
                  </div>
                </div>
              )}
              <div className='flex-1'>
                <InputCommon
                  type='number'
                  min={1}
                  twSize='xs'
                  max={productInfo?.quantity || 1}
                  value={errorQuantity}
                  onChange={(e) => setErrorQuantity(parseInt(e.target.value) || 0)}
                  placeholder='Số lượng lỗi'
                />
              </div>
            </div>
          )}

          {/* File Upload Area using Antd Dragger */}
          <div className='flex flex-col gap-3'>
            <Dragger
              {...uploadProps}
              className=' 2xl:h-[170px] md:h-[200px]   !border-2 !border-dashed !border-blue-300 !bg-white hover:!border-blue-400 hover:!bg-blue-50/50 !rounded-xl transition-all '
            >
              <div className='2xl:py-4 py-2'>
                <p className='ant-upload-drag-icon mb-3'>
                  <InboxOutlined style={{ color: 'var(--textBlack56)', fontSize: '48px' }} />
                </p>
                <p className='text-gray-700 text-sm font-medium mb-1'>
                  Nhấp vào hoặc kéo tệp vào khu vực này để tải lên
                </p>
                <p className='text-gray-500 text-sm'>{fileTypesHelpText}</p>
              </div>
            </Dragger>

            {/* Custom File List */}
            {uploadedImages.length > 0 && (
              <div className='space-y-1 '>
                <div className='text-sm font-medium text-gray-700'>Đã tải lên ({uploadedImages.length} file)</div>
                <div className='space-y-1 max-h-36 overflow-y-auto border border-gray-300 rounded-lg scrollbar-hide 2xl:px-3 2xl:py-1 '>
                  {uploadedImages.map((file, index) => renderFileItem(file, index))}
                </div>
              </div>
            )}
          </div>

          {/* Compensation Section */}
          <div className={'flex items-center gap-5 h-8' + (isDesktop ? ' ' : ' flex-col items-start !gap-1')}>
            <div className={'flex items-center gap-3'}>
              <Checkbox
                checked={compensationConfirmed}
                onChange={(e) => setCompensationConfirmed(e.target.checked)}
                className='rounded'
              />
              <span className='text-black text-sm font-normal font-inter leading-tight'>Xác nhận đền bù</span>
            </div>

            {compensationConfirmed && (
              <div className='flex-1'>
                <InputCommon
                  type='money'
                  twSize='xs'
                  className='w-full px-3 py-1.5 bg-white rounded-lg border border-black/20 text-sm font-normal font-inter leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500'
                  placeholder='Nhập số tiền đền bù'
                  value={compensationAmount}
                  onChange={(e) => {
                    setCompensationAmount(e.target.value ? Number(e.target.value) : 0);
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className='px-6 py-3 flex justify-center items-center gap-6'>
          <ButtonCommon
            color='soft'
            size='sm'
            radius='rounded'
            onClick={onCancel}
            disabled={isSubmitting}
            className='!bg-transparent !text-black hover:!bg-gray-50'
          >
            Trở lại
          </ButtonCommon>

          <ButtonCommon
            color='primary'
            size='sm'
            radius='rounded'
            onClick={handleSubmit}
            isDisabled={!isFormValid || isSubmitting}
            loading={isSubmitting}
          >
            {isDesktop ? 'Xác nhận lỗi' : 'Xác nhận'}
          </ButtonCommon>
        </div>
      </div>

      {/* Image Preview Modal */}
      <Modal
        open={previewVisible}
        title={previewTitle}
        footer={null}
        onCancel={() => setPreviewVisible(false)}
        width={800}
        centered
        destroyOnHidden
      >
        <Image alt='preview' style={{ width: '100%' }} src={previewImage} preview={false} />
      </Modal>
    </>
  );
};

export default ProductErrorForm;

'use client';

import React from 'react';
import { CaretDown, SealWarning } from '@phosphor-icons/react';
import { Size } from '@/app/types/size';
import { formatPrice } from '@/app/utils';
import { product1 } from '@/app/utils/importFile';
import { Image, Input } from 'antd';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ButtonCommon } from '../Button/ButtonCommon';
export interface ErrorProductDetailCardProps {
  id: string;
  imageUrl: string;
  name: string;
  sku: string;
  size?: Size;
  quantity: number;
  price: number;
  className?: string;
  extraFee?: number;
  returnDate?: Date;
  orderCode?: string;
  reason?: string;
  images?: string[];
}

const ErrorProductDetailCard: React.FC<ErrorProductDetailCardProps> = ({
  imageUrl = product1.src,
  name = 'Sản phẩm 1',
  sku = 'AL01121',
  size,
  quantity = 1,
  price = 80000,
  className = '',
  extraFee = 0,
  returnDate,
  orderCode = '',
  reason = '',
  images = [],
}) => {
  const [expanded, setExpanded] = React.useState<boolean>(false);
  return (
    <div className={'px-2 py-3 error-card rounded-lg flex flex-col justify-start items-start gap-2.5 ' + className}>
      <div className='self-stretch inline-flex justify-start items-center gap-3 pd-card '>
        {/* Product image */}
        <div className='relative'>
          <Image src={imageUrl} alt={name} className='2xl:!w-22 2xl:!h-22 !w-16 !h-16 rounded-lg object-cover' />
        </div>

        {/* Product details */}
        <div className='flex-1 inline-flex flex-col justify-start items-start gap-2.5'>
          {/* Product name and SKU */}
          <div className='self-stretch inline-flex justify-between items-center'>
            <div>
              <span className='text-black 2xl:text-base text-sm  font-bold font-inter leading-normal'>{name}</span>
              <span className='text-black/60 text-sm font-bold font-inter leading-tight ml-2'>#{sku}</span>
            </div>
          </div>

          {/* Product attributes */}
          <div className='inline-flex justify-start items-center gap-2.5'>
            {/* Size badge */}
            {size && (
              <div className='2xl:h-6 h-4 px-2 bg-black/5 rounded-lg flex items-center gap-1'>
                <span className='text-black/60 text-sm font-normal font-inter'>{size.code}</span>
                <CaretDown size={14} className='text-black/60' />
              </div>
            )}

            {/* Quantity badge */}
            <div className='2xl:h-6 h-4 px-2 bg-black/5 rounded-lg flex items-center'>
              <span className='text-black/60 text-sm font-normal font-inter'>{quantity} Sản phẩm</span>
            </div>
            {/* Return date badge */}
            {returnDate && (
              <div className='2xl:h-6 h-4 px-2 bg-black/5 rounded-lg flex items-center'>
                <span className='text-black/60 text-sm font-normal font-inter'>
                  {format(returnDate, ' dd/MM/yyyy', { locale: vi })}
                </span>
              </div>
            )}
            {/* Order code badge */}
            {orderCode && (
              <div className='2xl:h-6 h-4 px-2 bg-black/5 rounded-lg flex items-center'>
                <span className='text-[var(--primaryColor500)] text-sm font-semibold font-inter'> {orderCode}</span>
              </div>
            )}
          </div>

          {/* Price information */}
          <div className='self-stretch inline-flex justify-start items-center gap-2.5'>
            <span className='text-black/60 text-sm font-medium font-inter'>Đơn giá:</span>
            <span className='text-blue-500 text-sm font-medium font-inter'>{formatPrice(price)} VNĐ</span>

            {extraFee && extraFee > 0 && (
              <>
                <span className='text-black/60 text-sm font-medium font-inter'>Đền bù thêm:</span>
                <span className='text-blue-500 text-sm font-medium font-inter'>{formatPrice(extraFee)} VNĐ</span>
              </>
            )}
          </div>
        </div>

        <div className='flex flex-col gap-2'>
          <ButtonCommon
            color='soft'
            radius='rounded'
            onClick={() => setExpanded(!expanded)}
            icon={<SealWarning size={16} />}
          >
            Sản phẩm trả bị lỗi
          </ButtonCommon>
        </div>
      </div>
      {expanded && (
        <div className='self-stretch mt-2 px-4 py-2 rounded-lg '>
          <p className='text-sm text-gray-700 mb-2'>Lý do *</p>
          <div className='flex gap-4'>
            <Input.TextArea
              rows={2}
              value={reason}
              readOnly
              disabled
              className='mt-2 w-full !border-2 !border-gray-200 !p-3  !text-[14px] !leading-[20px] !text-[var(--textBalck100)]'
            />
            <div className='flex gap-2'>
              {images.map((src, index) => (
                <Image
                  width={80}
                  key={index}
                  src={src}
                  alt={`Lỗi sản phẩm ${index + 1}`}
                  className='rounded-lg object-cover xl:!w-20 xl:!h-20 lg:!w-16 lg:!h-16 md:!w-14 md:!h-14 sm:!w-12 sm:!h-12'
                  preview={true}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ErrorProductDetailCard;

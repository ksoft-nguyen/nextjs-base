'use client';

import React from 'react';
import { CaretDown, Check, Info, X } from '@phosphor-icons/react';
import { tv } from 'tailwind-variants';
import { ButtonCommon } from '../Button/ButtonCommon';
import { Size } from '@/app/types/size';
import { formatPrice } from '@/app/utils';
import { logo } from '@/app/utils/importFile';
import { Image } from 'antd';
import { useMediaQuery } from 'react-responsive';
// Variants for card state
const card = tv({
  base: 'px-2 py-3 rounded-lg flex flex-col justify-start items-start gap-2.5',
  variants: {
    state: {
      pending: 'bg-transparent',
      confirmed: 'bg-transparent',
      damaged: 'bg-transparent',
    },
  },
  defaultVariants: {
    state: 'pending',
  },
});

export interface ProductReviewCardProps {
  id: string;
  imageUrl: string;
  name: string;
  sku: string;
  size?: Size;
  quantity: number;
  price: number;
  done?: boolean;
  compensationPrice?: number;
  state: 'pending' | 'confirmed' | 'damaged';
  onAddError?: () => void;
  onRemoveError?: () => void;
  onConfirm?: () => void;
  className?: string;
  confirmedQuantity?: number;
  errorQuantity?: number;
  returned?: boolean;
  extraFee?: number;
}

const ProductReviewCard: React.FC<ProductReviewCardProps> = ({
  imageUrl = logo.src,
  name = 'Sản phẩm 1',
  sku = 'AL01121',
  size,
  quantity = 1,
  price = 80000,
  compensationPrice,
  state = 'pending',
  onAddError,
  onRemoveError,
  onConfirm,
  done = false,
  className = '',
  returned = false,
  extraFee = 0,
}) => {
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  // Format price with VND
  const renderButtons = () => {
    switch (state) {
      case 'pending':
        return (
          <div className='inline-flex flex-col  h-full justify-between items-end gap-3'>
            <ButtonCommon
              color='soft'
              size='sm'
              radius='rounded'
              icon={<Info size={20} />}
              onClick={onAddError}
              className='!bg-black/5 !text-black'
            >
              {!isDesktop ? 'Thêm lỗi' : 'Thêm lỗi sản phẩm'}
            </ButtonCommon>
            <ButtonCommon color='primary' size='sm' radius='rounded' icon={<Check size={20} />} onClick={onConfirm}>
              Xác nhận
            </ButtonCommon>
          </div>
        );

      case 'confirmed':
        return (
          <div className='self-stretch inline-flex pd-card flex-col justify-end items-center gap-3'>
            <ButtonCommon
              color='primary'
              size='sm'
              radius='rounded'
              icon={<Check size={20} />}
              isDisabled={true}
              className='!bg-[var(--sematicSuccessColor500)] opacity-40 cursor-not-allowed'
            >
              Đã xác nhận
            </ButtonCommon>
          </div>
        );

      case 'damaged': {
        if (!done) {
          return (
            <div
              className='cursor-pointer hover:scale-115 transition-transform duration-200 ease-in-out '
              onClick={onRemoveError}
            >
              <X size={20} weight='bold' color='var(--sematicErrorColor)' />
            </div>
          );
        } else {
          return null;
        }
      }

      default:
        return null;
    }
  };

  return (
    <div className={card({ state, className })}>
      <div className='self-stretch inline-flex justify-start items-start gap-3 pd-card '>
        {/* Product image */}
        <div className='relative'>
          <Image src={imageUrl} alt={name} className='2xl:!w-22 2xl:!h-22 !w-16 !h-16 rounded-lg object-cover' />

          {returned && (
            <div className='absolute top-2 -left-2 z-10'>
              <div className='bg-[var(--KeyColor01)] text-white text-xs font-bold px-2 rounded-br-lg rounded-tl-lg transform -rotate-45 origin-center shadow-lg'>
                Đã trả
              </div>
            </div>
          )}
        </div>

        {/* Product details */}
        <div className='flex-1 inline-flex flex-col justify-start items-start gap-2.5'>
          {/* Product name and SKU */}
          <div className='self-stretch inline-flex justify-between items-center'>
            <div>
              <span className='text-black 2xl:text-base text-sm  font-bold font-inter leading-normal'>{name}</span>
              <span className='text-black/60 text-sm font-bold font-inter leading-tight'>#{sku}</span>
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
          </div>

          {/* Price information */}
          <div className='self-stretch inline-flex justify-start items-center gap-2.5'>
            <span className='text-black/60 text-sm font-medium font-inter'>{isDesktop ? 'Đơn giá:' : 'Đ.Giá:'}</span>
            <span className='text-blue-500 text-sm font-medium font-inter'>{formatPrice(price)} VNĐ</span>

            {state === 'damaged' && compensationPrice !== 0 && compensationPrice && (
              <>
                <span className='text-black/60 text-sm font-medium font-inter'>
                  {isDesktop ? 'Đền bù thêm:' : 'Đền bù:'}
                </span>
                <span className='text-blue-500 text-sm font-medium font-inter'>
                  {formatPrice(compensationPrice)} VNĐ
                </span>
              </>
            )}
            {returned && extraFee && extraFee > 0 && (
              <>
                <span className='text-black/60 text-sm font-medium font-inter'>
                  {isDesktop ? 'Đền bù thêm:' : 'Đền bù:'}
                </span>
                <span className='text-blue-500 text-sm font-medium font-inter'>{formatPrice(extraFee)} VNĐ</span>
              </>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {!returned && renderButtons()}
      </div>
    </div>
  );
};

export default ProductReviewCard;

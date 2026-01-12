'use client';

import React from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { Size } from '@/app/types/size';
import { formatPrice } from '@/app/utils';
import { logo } from '@/app/utils/importFile';
import { Image } from 'antd';

interface ProductCardProps {
  id: string;
  imageUrl: string;
  name: string;
  sku: string;
  size?: Size;
  quantity: number;
  price: number;
  returned?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  imageUrl = logo.src,
  name = 'Sản phẩm 1',
  sku = 'AL01121',
  size,
  quantity = 1,
  price = 80000,
  returned = false,
}) => {
  return (
    <div className='px-2 py-1 rounded-lg flex pd-card items-center gap-3 '>
      {/* Product image */}
      <div className='relative'>
        <Image src={imageUrl} alt={name} className='!w-20 !h-20 object-cover !rounded-lg' />

        {returned && (
          <div className='absolute top-3 -left-2 z-10'>
            <div className=' bg-[var(--KeyColor01)] text-white text-xs font-bold px-2 rounded-br-lg rounded-tl-lg text-white text-xs font-bold transform -rotate-45 origin-center shadow-lg'>
              Đã trả
            </div>
          </div>
        )}
      </div>

      {/* Product details */}
      <div className='flex-1 flex flex-col gap-2.5'>
        {/* Product name and menu */}
        <div className='flex xl:flex-row flex-col items-start  gap-1'>
          <span className={'xl:text-base text-sm font-bold leading-normal'}>{name}</span>
          <span className='text-black/60 xl:text-sm text-xs font-bold leading-tight ml-1'>#{sku}</span>
        </div>

        {/* Product attributes */}
        <div className='flex items-center gap-2.5'>
          {/* Size badge */}
          {size && (
            <div className='h-6 px-2 bg-black/5 rounded-lg flex items-center justify-center'>
              <span className='text-black/60 xl:text-sm text-xs font-normal'>{size.code}</span>
              <CaretDown size={14} className='text-black/60 ml-1' />
            </div>
          )}

          {/* Quantity badge */}
          <div className='h-6 px-2 bg-black/5 rounded-lg flex items-center justify-center'>
            <span className='text-black/60 xl:text-sm text-xs font-normal'>{quantity} Sản phẩm</span>
          </div>
        </div>

        {/* Price */}
        <div className='flex items-center gap-2.5'>
          <span className='text-black/60 xl:text-sm text-xs font-medium'>Đơn giá:</span>
          <span className='text-blue-500 xl:text-sm text-xs font-medium'>{formatPrice(price)} VNĐ</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

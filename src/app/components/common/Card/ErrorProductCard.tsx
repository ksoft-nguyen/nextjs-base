'use client';

import { Image } from 'antd';
import { memo } from 'react';
import { logo } from '@/app/utils/importFile';

interface ErrorProductCardProps {
  imageUrl?: string;
  name: string;
  code: string;
  errorQuantity?: number;
  onClick?: () => void;
}

const ErrorProductCard: React.FC<ErrorProductCardProps> = ({
  imageUrl = logo.src,
  name,
  code,
  errorQuantity = 0,
  onClick,
}) => {
  return (
    <div
      className='flex flex-col cursor-pointer hover:shadow-md transition-shadow duration-200 rounded-lg'
      onClick={onClick}
    >
      {/* Phần hình ảnh */}
      <div className='rounded-lg overflow-hidden mb-2 aspect-square'>
        <Image
          src={imageUrl}
          alt={name}
          width='100%'
          height='100%'
          className='w-full h-full object-cover'
          preview={false}
        />
      </div>

      {/* Phần thông tin */}
      <div className='px-2 py-2 rounded-lg '>
        <div className='flex items-start gap-2 font-bold'>
          <h3 className='text-base text-gray-800'>{name}</h3>
          <span className='text-gray-500'>#{code}</span>
        </div>

        <div className='mt-1'>
          <p className='text-red-500 font-medium'>{errorQuantity} sản phẩm lỗi</p>
        </div>
      </div>
    </div>
  );
};

export default memo(ErrorProductCard);

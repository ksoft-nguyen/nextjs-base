'use client';

import { Image } from 'antd';
import { logo } from '@/app/utils/importFile';
import FilterSize from '../common/Filter/FilterSize/FilterSize';
import BarcodeCommon from '../common/Barcode/BarcodeCommon';
import { useState } from 'react';
import { Product } from '@/app/types/product';
import { getFilePath } from '@/app/utils';

export default function ProductFailDetail({
  product,
  onSizeChange,
  selectedSizeId,
}: {
  product: Product;
  onSizeChange: (sizeId: string) => void;
  selectedSizeId: string;
}) {
  // const [selectSize, setSelectSize] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string | undefined>(product?.ProductImages?.[0]?.Image?.filePath);

  const handleSizeChange = (size: { id: string; code: string }) => {
    onSizeChange(size.id);
  };
  const handleSelectImage = (filePath: string) => {
    setSelectedImage(filePath);
  };
  const mainImageSrc = selectedImage
    ? getFilePath() + '/' + selectedImage
    : product?.ProductImages?.[0]?.Image?.filePath
    ? getFilePath() + '/' + product.ProductImages[0].Image.filePath
    : logo.src;
  return (
    <div className='flex gap-4 w-full rounded-lg'>
      {/* Left side - Images */}
      <div className='w-1/3  flex flex-col gap-4'>
        <div className='flex-1 w-full flex items-center justify-center'>
          <Image
            src={mainImageSrc}
            alt='Ảnh sản phẩm'
            className='rounded-lg object-contain 2xl:!h-[450px] xl:!h-[350px] lg:!h-[300px] md:!h-[250px] sm:!h-[200px]'
            preview={false}
          />
        </div>
        {/* Thumbnails */}
        <div className='flex 2xl:gap-5 xl:gap-4 lg:gap-3 md:gap-2 sm:gap-1 justify-center px-3'>
          {product?.ProductImages?.map((item, idx) => (
            <div
              key={idx}
              className={`cursor-pointer xl:h-[70px] xl:w-[70px] lg:h-[60px] lg:w-[60px] md:h-[50px] md:w-[50px] sm:h-[40px] sm:w-[40px] rounded-md flex items-center justify-center `}
              onClick={() => handleSelectImage(`${item?.Image?.filePath}`)}
            >
              <Image
                src={item?.Image?.filePath ? getFilePath() + '/' + item.Image.filePath : logo.src}
                alt={`Thumbnail ${idx + 1}`}
                className={`xl:!w-[68px] xl:!h-[60px] lg:!w-[55px] lg:!h-[55px] md:!w-[45px] md:!h-[45px] sm:!w-[35px] sm:!h-[35px] object-cover rounded-md hover:border-[var(--KeyColor02)] transition-all duration-200 border-2  ${
                  selectedImage === `${item?.Image?.filePath}`
                    ? '!border-[var(--KeyColor01)]'
                    : 'border-transparent'
                }`}
                preview={false}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Right side - Product details */}
      <div className='w-2/3  flex flex-col gap-4'>
        <div className='flex justify-between items-start mb-4'>
          <div className='flex flex-col gap-2'>
            <h1 className='text-2xl font-bold uppercase'>{product.name}</h1>
            <span className='text-gray-500 text-lg font-bold '>#{product.code}</span>
          </div>
          <div className='flex flex-row items-center gap-2'>
            <BarcodeCommon valueBarcode={product.barcode || '123456789'} displayGenerate={false} displayValue={false} />
          </div>
        </div>

        {/* Description */}
        <div className='mb-6 text-[14px] leading-[20px] text-gray-600'>
          <p>
            {product.description ||
              `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quis tristique nisi cursus bibendum sit nulla accumsan sodales ornare. At urna viverra non suspendisse neque, lorem. Pretium condimentum pellentesque gravida id etiam sit sed arcu submod. Rhoncus proin orci duis scelerisque molestie cursus tincidunt aliquam...`}
          </p>
        </div>

        {/* Sizes */}
        {product.ProductSizes && (
          <FilterSize
            sizes={product.ProductSizes.map((size) => {
              return { id: size.Size.id, code: size.Size.code };
            })}
            onChange={handleSizeChange}
            className='2xl:min-w-[32px]'
            value={selectedSizeId}
          />
        )}
        {/* Quantity */}
        <div className='mt-2'>
          <h3 className='text-gray-600 uppercase font-medium'>
            SỐ LƯỢNG:
            <span className='font-bold ml-2'>
              {selectedSizeId
                ? product.ProductSizes?.find((s) => s.Size.id === selectedSizeId)?.brokenQuantity
                : product.ProductSizes?.reduce((total, size) => total + Number(size.brokenQuantity), 0)}
            </span>
          </h3>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { ButtonCommon } from '../../Button/ButtonCommon';

interface SizeItem {
  id: string;
  code: string;
}

interface SizeSelectorProps {
  sizes: SizeItem[];
  onChange?: (size: SizeItem) => void;
  layout?: 'flex' | 'grid';
  className?: string;
  showSelectAll?: boolean;
  value?: string;
}

const FilterSize: React.FC<SizeSelectorProps> = ({
  sizes,
  onChange,
  layout = 'flex',
  className = '',
  showSelectAll = true,
  value,
}) => {
  const [selectedSizeId, setSelectedSizeId] = useState<string | null>(value || null);
  useEffect(() => {
    setSelectedSizeId(value || null);
  }, [value]);
  const handleSelect = (size: SizeItem) => {
    setSelectedSizeId(size.id);
    onChange?.(size);
  };
  const handleSelectAll = () => {
    setSelectedSizeId(null);
    onChange?.({ id: '', code: 'Tất cả' });
  };
  return (
    <div className='space-y-2'>
      <h3 className='font-bold text-base uppercase text-[#0000008F] m-0 mb-2 leading-8'>Kích cỡ</h3>
      <div className={`2xl:gap-6 xl:gap-4 gap-2 ${layout === 'grid' ? 'grid grid-cols-3' : 'flex flex-wrap'}`}>
        {showSelectAll && (
          <ButtonCommon
            key={'all'}
            onClick={() => handleSelectAll()}
            className={`rounded-lg px-4 py-1 text-sm font-medium cursor-pointer w-full max-w-[106px] 
              ${
                selectedSizeId === null ? 'bg-blue-500 text-white' : 'bg-white text-gray-800 hover:bg-gray-200'
              } ${className}`}
          >
            {'Tất cả'}
          </ButtonCommon>
        )}
        {sizes.map((size) => (
          <ButtonCommon
            key={size.id}
            onClick={() => handleSelect(size)}
            className={`rounded-lg py-1 text-sm font-medium cursor-pointer w-full max-w-[106px] 
              ${
                selectedSizeId === size.id ? 'bg-blue-500 text-white' : 'bg-white text-gray-800 hover:bg-gray-200'
              } ${className}`}
          >
            {size.code === 'FREE_SIZE' ? 'Free Size' : size.code}
          </ButtonCommon>
        ))}
      </div>
    </div>
  );
};

export default FilterSize;

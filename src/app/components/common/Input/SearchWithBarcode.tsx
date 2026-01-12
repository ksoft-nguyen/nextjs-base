'use client';

import React, { useState } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { InputCommon } from '@/app/components';
interface SearchWithBarcodeProps {
  onSearch?: (value: string) => void;
  onScanBarcode?: () => void;
  placeholder?: string;
  className?: string;
}

const SearchWithBarcode: React.FC<SearchWithBarcodeProps> = ({
  onSearch,
  placeholder = 'Tìm kiếm đơn thuê...',
  className = '',
}) => {
  const [searchText, setSearchText] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
  };

  // const handleClear = () => {
  //   setSearchText('');
  //   onSearch && onSearch('');
  // };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!onSearch) return;
    if (e.key === 'Enter') {
      onSearch(searchText);
    }
  };

  return (
    <div className={`relative ${className} `}>
      <div className='flex items-center rounded-lg overflow-hidden'>
        <InputCommon
          value={searchText}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          variantStatus='underline'
          type='text'
          addonAfterNode={<MagnifyingGlass size={16} />}
          className='!h-[48px] !bg-[#0000000A] !border-none'
          allowClear
        />
      </div>
    </div>
  );
};

export default SearchWithBarcode;

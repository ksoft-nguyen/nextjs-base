'use client';
import React, { useState } from 'react';
import { Select, SelectProps, Spin } from 'antd';
import { tv, type VariantProps } from 'tailwind-variants';
import { CaretDown } from '@phosphor-icons/react';

const selectStyle = tv({
  base: 'rounded-md !test-base',
  variants: {
    statusSelect: {
      default: '',
      disabled: 'bg-[var(--bgBlackOpacity)] text-gray-400 cursor-not-allowed',
      loading: 'animate-pulse',
    },
    bg: {
      default: '!text-black',
    },
    sizeSelect: {
      xs: 'h-[24px]',
      sm: 'h-[32px]',
      md: 'w-full',
      lg: 'h-[48px]',
    },
  },
  defaultVariants: {
    bg: 'default',
    statusSelect: 'default',
    sizeSelect: 'md',
  },
});

type SelectCommonProps = SelectProps &
  Partial<VariantProps<typeof selectStyle>> & {
    className?: string;
    defaultValue?: string | number;
    placeholderSelect?: string;
    widthSelect?: string;
    variant?: 'filled' | 'outlined' | 'borderless';
    options?: { label: string; value: string | number }[];
    selectType?: 'select' | 'filterSelect';
    allowInput?: boolean;
  };

const SelectCommon: React.FC<SelectCommonProps> = ({
  statusSelect,
  sizeSelect,
  bg,
  loading,
  className = '',
  defaultValue = '',
  widthSelect,
  variant = 'outlined',
  placeholderSelect = 'Chọn',
  options = [],
  selectType = 'select',
  disabled = false,
  allowInput = false,
  ...props
}) => {
  const [inputValue, setInputValue] = useState<string | number>(defaultValue);
  const mergedClassName = `${selectStyle({
    statusSelect,
    sizeSelect,
    bg,
  })} ${className}`;
  const isFilterSelect = selectType === 'filterSelect';

  const handleSearch = (value: string) => {
    if (allowInput) {
      setInputValue(value);
      const exists = options.find((opt) => opt.label === value);
      if (!exists && value !== '') {
        props.onChange?.(value);
      }
    }
  };
  const handleBlur = () => {
    if (allowInput && inputValue && !options.find((opt) => opt.label === inputValue)) {
      props.onChange?.(inputValue);
    }
  };
  // const handleKeyDown = (e: React.KeyboardEvent) => {
  //   if (allowInput && e.key === 'Enter' && inputValue) {
  //     if (!options.find(opt => opt.label === inputValue)) {
  //       props.onChange?.(inputValue);
  //     }
  //   }
  // };

  return (
    <Select
      placeholder={placeholderSelect}
      style={{ width: '100%', minWidth: widthSelect, height: '38px', fontSize: '14px' }}
      className={mergedClassName}
      variant={variant}
      onBlur={handleBlur}
      // onKeyDown={handleKeyDown}
      options={options}
      suffixIcon={<CaretDown size={16} className='-mr-1' />}
      showSearch={isFilterSelect}
      notFoundContent={loading ? <Spin size='small' /> : 'No results found'}
      filterOption={
        isFilterSelect
          ? (input, option) => (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
          : undefined
      }
      disabled={disabled}
      loading={loading}
      onSearch={isFilterSelect ? handleSearch : undefined}
      {...(inputValue !== '' ? { defaultValue: inputValue } : {})}
      {...props}
    />
  );
};

export default SelectCommon;

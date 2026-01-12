'use client';

import React from 'react';
import { Space } from 'antd';
import { useBarcode } from 'next-barcode';
import { tv } from 'tailwind-variants';
import { ButtonCommon } from '../Button/ButtonCommon';

const barcodeWrapper = tv({
  base: 'h-10 flex gap-[10px]',
  variants: {
    size: {
      sm: 'h-8',
      md: 'h-10',
      lg: 'h-14',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

interface BarcodeCommonProps {
  isDisabled?: boolean;
  valueBarcode: string;
  size?: 'sm' | 'md' | 'lg';
  onGenerate?: () => void;
  displayValue?: boolean;
  displayGenerate?: boolean;
  className?: string;
}

const BarcodeCommon: React.FC<BarcodeCommonProps> = ({
  valueBarcode,
  size,
  onGenerate,
  isDisabled,
  displayValue = true,
  displayGenerate = true,
  className,
}) => {
  const { inputRef } = useBarcode({
    value: valueBarcode,
    options: {
      background: 'transparent',
      format: 'CODE128',
      width: 1.4,
      height: 18,
      displayValue: displayValue,
    },
  });

  if (!(valueBarcode || '').trim()) {
    return <div>Please provide a valid barcode value</div>;
  }

  return (
    <Space className={barcodeWrapper({ size }) + ' ' + className}>
      <svg ref={inputRef} />
      {displayGenerate && (
        <ButtonCommon
          color='barcode'
          fullWidth
          radius='rounded'
          size='xs'
          onClick={onGenerate}
          isDisabled={isDisabled}
          className={`${isDisabled ? 'pointer-events-none' : ''}`}
        >
          Generate
        </ButtonCommon>
      )}
    </Space>
  );
};

export default BarcodeCommon;

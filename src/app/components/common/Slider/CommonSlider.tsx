"use client"
import React from 'react';
import { Slider } from 'antd';
import { ButtonCommon } from '../Button/ButtonCommon';
import { CommonSliderProps } from '@/app/types';
interface CommonSliderPropsExtended extends CommonSliderProps {
  onApply?: () => void;
  onReset?: () => void;
}

const CommonSlider: React.FC<CommonSliderPropsExtended> = ({
  title = 'Khoảng giá',
  value,
  onChange,
  min = 0,
  max = 100,
  disabled = false,
  onApply,
  onReset,
  show = false
}) => {
  const handleReset = () => {
    onReset?.();
  };

  const handleApply = () => {
    onApply?.();
  };

  return (
    <div className='bg-white rounded-lg w-full px-6'>
      <p className='font-bold text-base uppercase text-[#0000008F] m-0 leading-8'>{title}</p>

      <Slider
        range
        min={min}
        max={max}
        value={value}
        onChange={(val) => onChange(val as [number, number])}
        disabled={disabled}
        className='my-2'
      />
      <div className='text-xs text-[var(--primaryColor500)] mb-3 flex justify-between'>
        <span>
          {value?.[0]?.toLocaleString()} <span className='text-[var(--primaryColor300)]'>VND</span>
        </span>
        <span>
          {value?.[1]?.toLocaleString()} <span className='text-[var(--primaryColor300)]'>VND</span>
        </span>
      </div>
      {show && (
        <div className='flex justify-end gap-6'>
          <ButtonCommon color='barcode' className='text-black' radius='rounded' size='xs' onClick={handleReset}>
            Xóa
          </ButtonCommon>
          <ButtonCommon
            color='basic'
            className='bg-[var(--primaryColor500)] px-3 gap-2'
            radius='rounded'
            onClick={handleApply}
          >
            Áp dụng
          </ButtonCommon>
        </div>

      )}
    </div>
  );
};

export default CommonSlider;

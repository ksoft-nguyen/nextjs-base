'use client';

import React from 'react';
import { MemberRankType } from '@/app/types/memberRank';
import { ButtonCommon, MemberRankBadge } from '@/app/components';
import { GlobeHemisphereEast } from '@phosphor-icons/react';
import { formatPrice } from '@/app/utils';
import { useMediaQuery } from 'react-responsive';
interface RankDetailsProps {
  name: string;
  type?: MemberRankType;
  color: string;
  minPoints: number | string;
  maxPoints?: number | string;
  discount: number | string;
  onCancel: () => void;
  onComplete: () => void;
  isLoading?: boolean;
}

const RankPageHeader: React.FC<RankDetailsProps> = ({
  name,
  minPoints,
  maxPoints,
  discount,
  onCancel,
  color,
  onComplete,
  isLoading = false,
}) => {
  // Format min and max points
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  const maxPointsText =
    !maxPoints || maxPoints === 0 || maxPoints === ''
      ? 'Không giới hạn'
      : typeof maxPoints === 'number'
      ? maxPoints.toLocaleString('vi-VN')
      : maxPoints;

  return (
    <div className='self-stretch h-16 px-6 bg-white shadow-[1px_1px_10px_0px_rgba(0,0,0,0.15)] flex justify-between items-center'>
      <div className='flex justify-start items-center xl:gap-6 gap-2'>
        <MemberRankBadge color={color} name={name} />

        <div className='py-3 flex justify-start items-center gap-3'>
          <div className='flex justify-start items-center gap-2'>
            <div className='text-black/60 lg:text-sm text-xs font-normal leading-tight'>
              {isDesktop ? 'Hạn mức tối thiểu' : 'Mức tối thiểu'}
            </div>
          </div>
          <div className='flex justify-start items-center'>
            <div className='text-black/80 lg:text-sm text-xs font-medium leading-tight'>
              {isNaN(Number(minPoints)) ? 0 : formatPrice(Number(minPoints))} VNĐ
            </div>
          </div>
        </div>

        {/* Hạn mức tối đa */}
        <div className='py-3 flex justify-start items-center gap-3'>
          <div className='flex justify-start items-center gap-2'>
            <div className='text-black/60 lg:text-sm text-xs font-normal leading-tight'>
              {isDesktop ? 'Hạn mức tối đa' : 'Mức tối đa'}
            </div>
          </div>
          <div className='flex justify-start items-center'>
            <div className='text-black/80 lg:text-sm text-xs font-medium leading-tight'>
              {isNaN(Number(maxPointsText)) || Number(maxPointsText) === 0
                ? 'Không giới hạn'
                : formatPrice(Number(maxPointsText))}
            </div>
          </div>
        </div>

        {/* Giảm giá */}
        <div className='py-3 flex justify-start items-center gap-3'>
          <div className='flex justify-start items-center gap-2'>
            <div className='text-black/60 lg:text-sm text-xs font-normal leading-tight'>Giảm giá</div>
          </div>
          <div className='flex justify-start items-center'>
            <div className='text-black/80 lg:text-sm text-xs font-medium leading-tight'>{discount}%</div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className='py-3 flex justify-center items-center gap-3'>
        <ButtonCommon color='none' size='md' onClick={onCancel} className='text-[var(--textBlack100)]'>
          Huỷ
        </ButtonCommon>

        <ButtonCommon
          color='primary'
          size='md'
          radius='rounded'
          icon={isDesktop ? <GlobeHemisphereEast size={20} /> : null}
          iconPosition='left'
          onClick={onComplete}
          loading={isLoading}
        >
          Hoàn tất
        </ButtonCommon>
      </div>
    </div>
  );
};

export default RankPageHeader;

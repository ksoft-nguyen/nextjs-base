import React from 'react';
import { Space, Col } from 'antd';
import { ButtonCommon } from '../Button/ButtonCommon';
import { GlobeHemisphereEast } from '@phosphor-icons/react';

import ToolbarLayout from './ToolbarLayout';
import { ToolbarCustomerProps } from '@/app/types/customer';
import MemberRankBadge from '../Badge/MembershipTierBadge';
import { MemberRankType } from '@/app/types/memberRank';
import {  formatNumberFinal } from '@/app/utils';

const ToolbarCustomer: React.FC<ToolbarCustomerProps> = ({
  isEdit,
  code,
  nameCustomer = '',
  isLoading,
  onCancel,
  onPublish,
  memberRank,
  isView,
  points,
}) => {
  return (
    <ToolbarLayout
      left={
        <Space align='center' className='!gap-6 flex-wrap'>
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <p className='text-[var(--textBlack56)]'>Mã khách hàng:</p>
            <span className='font-medium'>{code}</span>
          </Space>
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <p className='text-[var(--textBlack56)]'>Tên khách hàng:</p>
            <span className='font-medium'>{nameCustomer}</span>
          </Space>
          {points && (
            <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
              <p className='text-[var(--textBlack56)]'>Điểm tích luỹ:</p>
              <span className='font-medium'>{formatNumberFinal(points || 0)} VNĐ</span>
            </Space>
          )}
          {memberRank?.key && memberRank?.name && (
            <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
              <MemberRankBadge
                color={memberRank?.color || ''}
                type={
                  memberRank?.key?.toLocaleUpperCase() === 'MEMBERSHIP'
                    ? MemberRankType.BRONZE
                    : memberRank?.key?.toLocaleUpperCase() === 'SILVER'
                    ? MemberRankType.SILVER
                    : MemberRankType.GOLD
                }
                name={memberRank?.name || 'Membership class'}
                className='ml-[12px]'
              />
            </Space>
          )}
        </Space>
      }
      right={
        <Col>
          <Space size='middle' align='center'>
            {!isView && (
              <>
                <ButtonCommon
                  color='basic'
                  fullWidth
                  radius='rounded'
                  size='md'
                  className='bg-white px-0 text-black'
                  onClick={onCancel}
                >
                  Huỷ
                </ButtonCommon>
                <ButtonCommon
                  color='basic'
                  fullWidth
                  radius='rounded'
                  size='md'
                  className='bg-[var(--primaryColor500)] px-3 gap-2'
                  onClick={onPublish}
                >
                  <div className='w-5 h-5'>
                    <GlobeHemisphereEast color='#fff' size={20} />
                  </div>
                  <span className='whitespace-nowrap text-white'>
                    {isEdit
                      ? isLoading
                        ? 'Đang cập nhập...'
                        : 'Hoàn Tất Sửa Khách Hàng'
                      : isLoading
                      ? 'Đang tạo...'
                      : 'Hoàn Tất Thêm Khách Hàng'}
                  </span>
                </ButtonCommon>
              </>
            )}
          </Space>
        </Col>
      }
    />
  );
};

export default ToolbarCustomer;

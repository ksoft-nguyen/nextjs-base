'use client';
import React from 'react';
import { Switch, Space, Col } from 'antd';
import { ButtonCommon } from '../Button/ButtonCommon';
import { GlobeHemisphereEast } from '@phosphor-icons/react';

import ToolbarLayout from './ToolbarLayout';
import { ToolbarProductProps } from '@/app/types';

const ToolbarProduct: React.FC<ToolbarProductProps> = ({
  isActive,
  isEdit,
  isCopy = false,
  barcode,
  nameProduct = '',
  isLoading,
  onCancel,
  onPublish,
  onActive,
  entityName = 'sản phẩm',
  customButtons,
  isLandingDisplay,
  onLandingDisplayChange,
}) => {
  return (
    <ToolbarLayout
      left={
        <Space align='center' className='!gap-6 flex-wrap'>
          {barcode && (
            <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
              <p className='text-[var(--textBlack56)]'>Mã {entityName}:</p>
              <span className='font-medium'>{barcode}</span>
            </Space>
          )}
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <p className='text-[var(--textBlack56)]'>Tên {entityName}:</p>
            <span className='font-medium'>{nameProduct}</span>
          </Space>
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <Switch
              checked={isActive}
              disabled={(!isEdit && !isCopy) || isLoading}
              onChange={onActive}
              className={`h-6 ${isEdit || isCopy ? 'cursor-not-allowed' : ''}`}
            />
            <p>Kích hoạt {entityName}</p>
          </Space>
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <Switch
              checked={isLandingDisplay}
              disabled={isLoading}
              onChange={onLandingDisplayChange}
              className={`h-6 ${isEdit || isCopy ? 'cursor-not-allowed' : ''}`}
            />
            <p>Hiển thị {entityName}</p>
          </Space>
        </Space>
      }
      right={
        <Col>
          <Space size='middle' align='center'>
            {customButtons}
            <ButtonCommon
              color='basic'
              fullWidth
              radius='rounded'
              size='md'
              className='bg-white px-0 text-black'
              onClick={onCancel}
            >
              Hủy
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
                    ? 'Đang cập nhật...'
                    : `Hoàn Tất Sửa ${entityName}`
                  : isLoading
                  ? `Đang tạo...`
                  : `Hoàn Tất Thêm ${entityName}`}
              </span>
            </ButtonCommon>
          </Space>
        </Col>
      }
    />
  );
};

export default ToolbarProduct;

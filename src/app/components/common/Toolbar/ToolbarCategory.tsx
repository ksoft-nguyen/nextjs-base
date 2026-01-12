import React from 'react';
import { Switch, Space, Col } from 'antd';
import { ButtonCommon } from '../Button/ButtonCommon';
import { GlobeHemisphereEast } from '@phosphor-icons/react';

import ToolbarLayout from './ToolbarLayout';
import { ToolbarCategoryProps } from '@/app/types/categories';

const ToolbarCategory: React.FC<ToolbarCategoryProps> = ({
  isActive,
  isEdit,
  code,
  nameCategory = '',
  isLoading,
  onCancel,
  onPublish,
  onActive,
}) => {

  return (
    <ToolbarLayout
      left={
        <Space align='center' className='!gap-6 flex-wrap'>
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <p className='text-[var(--textBlack56)]'>Mã danh mục:</p>
            <span className='font-medium'>{code}</span>
          </Space>
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <p className='text-[var(--textBlack56)]'>Tên danh mục:</p>
            <span className='font-medium'>{nameCategory}</span>
          </Space>
          <Space size='small' align='center' className='text-[11px] 2xl:text-sm'>
            <Switch
              checked={isActive}
              disabled={!isEdit || isLoading}
              onChange={onActive}
              className={`h-6 ${isEdit ? 'cursor-not-allowed' : ''}`}
            />
            <p>Kích hoạt danh mục này</p>
          </Space>
        </Space>
      }
      right={
       <Col>
          <Space size='middle' align='center'>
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
              <span className='whitespace-nowrap text-white'>{isEdit? isLoading ? "Đang cập nhập..." : "Hoàn Tất Sửa Danh Mục" : isLoading ? "Đang tạo..." : "Hoàn Tất Thêm Danh Mục"}</span>
            </ButtonCommon>
          </Space>
       </Col>
      }
    />
  );
};

export default ToolbarCategory;

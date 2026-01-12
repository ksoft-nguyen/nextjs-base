import { useState } from 'react';
import { Upload, Input, Select, Button, Image } from 'antd';

import { uploadFile } from '@/app/libs/api/fileApi';
import { UploadChangeParam } from 'antd/es/upload';
import { UploadFile } from 'antd/lib/upload';
import { Trash, ImageSquare, ArrowCounterClockwise } from '@phosphor-icons/react';

const PAGE_OPTIONS = [
  { label: 'Trang chủ', value: 'HOME' },
  { label: 'Sản phẩm', value: 'PRODUCT' },
  { label: 'Bài viết', value: 'BLOG' },
];

export interface PromoBannerItem {
  id?: string;
  desktop?: string;
  mobile?: string;
  link?: string;
  page?: string;
}

const defaultItem: PromoBannerItem = {
  id: '',
  desktop: undefined,
  mobile: undefined,
  link: '',
  page: undefined,
};

const PromoBannerListEditor: React.FC<{
  promoBanners?: PromoBannerItem[];
  setPromoBanners?: React.Dispatch<React.SetStateAction<PromoBannerItem[]>>;
}> = ({ promoBanners, setPromoBanners }) => {
  const handleChange = (idx: number, changed: Partial<PromoBannerItem>) => {
    const newItems = promoBanners?.map((item, i) => (i === idx ? { ...item, ...changed } : item));
    setPromoBanners?.(newItems || []);
  };

  const handleReset = (idx: number) => {
    handleChange(idx, defaultItem);
  };

  const handleImageChange = async (info: UploadChangeParam<UploadFile>, idx: number, type: 'desktop' | 'mobile') => {
    const file = info.file;
    if (!file || !(file instanceof File)) return;
    try {
      const res = await uploadFile(file);
      handleChange(idx, { [type]: `${res.fileUrl}` });
    } catch (e) {
      console.error('Error uploading image:', e);
    }
  };
  const handleRemoveImage = (idx: number, type: 'desktop' | 'mobile') => {
    handleChange(idx, { [type]: undefined });
  };
  return (
    <div className='space-y-4'>
      <div className='text-xs text-[var(--sematicErrorColor500)]'>
        Bạn chỉ được thêm 1 banner cho mỗi page (chỉ có 3 page). Đối với{' '}
        <strong>desktop kích thước 1144px X 735px, mobile 318px X 402px </strong>
      </div>
      {promoBanners?.map((item, idx) => (
        <div key={idx} className='flex flex-col md:flex-row items-center gap-4 bg-[#fafbfc] rounded-2xl p-4'>
          {/* Upload desktop */}
          <div className='flex flex-col items-center gap-1 relative'>
            <span className='text-xs text-gray-500 mb-1'>img Desktop</span>
            <Upload
              showUploadList={false}
              accept='image/*'
              beforeUpload={() => false}
              onChange={(info) => handleImageChange(info, idx, 'desktop')}
            >
              <div className='w-[156px] h-[100px] bg-gray-100 border border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer overflow-hidden relative'>
                {item.desktop ? (
                  <>
                    <Image
                      src={item.desktop}
                      alt='desktop'
                      width={156}
                      height={100}
                      style={{ objectFit: 'cover', borderRadius: 8 }}
                      preview={false}
                      className='w-full h-full'
                    />
                    <Button
                      type='text'
                      icon={<Trash size={16} color='var(--sematicErrorColor500)' />}
                      size='small'
                      className='!absolute !top-1 !right-1 !p-0 !h-6 !w-6 !bg-white/80'
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(idx, 'desktop');
                      }}
                    />
                  </>
                ) : (
                  <ImageSquare style={{ fontSize: 32, color: '#bbb' }} />
                )}
              </div>
            </Upload>
          </div>
          {/* Upload mobile */}
          <div className='flex flex-col items-center gap-1 relative'>
            <span className='text-xs text-gray-500 mb-1'>img mobile</span>
            <Upload
              showUploadList={false}
              accept='image/*'
              beforeUpload={() => false}
              onChange={(info) => handleImageChange(info, idx, 'mobile')}
            >
              <div className='w-[64px] h-[80px] bg-gray-100 border border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer overflow-hidden relative'>
                {item.mobile ? (
                  <>
                    <Image
                      src={item.mobile}
                      alt='mobile'
                      width={64}
                      height={80}
                      style={{ objectFit: 'cover', borderRadius: 8 }}
                      preview={false}
                      className='w-full h-full'
                    />
                    <Button
                      type='text'
                      icon={<Trash size={16} color='var(--sematicErrorColor500)' />}
                      size='small'
                      className='!absolute !top-1 !right-1 !p-0 !h-6 !w-6 !bg-white/80'
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(idx, 'mobile');
                      }}
                    />
                  </>
                ) : (
                  <ImageSquare style={{ fontSize: 32, color: '#bbb' }} />
                )}
              </div>
            </Upload>
          </div>
          {/* Link input */}
          <Input
            className='flex-1 min-w-[200px]'
            placeholder='Liên kết của hình ảnh'
            value={item.link}
            onChange={(e) => handleChange(idx, { link: e.target.value })}
          />
          {/* Select page */}
          <Select
            className='min-w-[120px]'
            placeholder='Chọn page'
            options={PAGE_OPTIONS.filter(
              (opt) => !promoBanners?.some((item2, i2) => i2 !== idx && item2.page === opt.value)
            )}
            value={item.page}
            onChange={(val) => handleChange(idx, { page: val })}
            allowClear
          />

          {/* Reset button */}
          <Button
            icon={<ArrowCounterClockwise size={20} />}
            onClick={() => handleReset(idx)}
            type='text'
            danger
            title='Reset'
          />
        </div>
      ))}
    </div>
  );
};

export default PromoBannerListEditor;

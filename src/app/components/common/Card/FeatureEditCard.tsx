import { Upload, Form, Input, Button, Image } from 'antd';

import { useEffect, useState } from 'react';
import { Feature } from '@/app/pages/HomeBanner2';

import { uploadFile } from '@/app/libs/api/fileApi';
import type { UploadChangeParam } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import { Trash, Plus } from '@phosphor-icons/react';
interface FeatureEditCardProps {
  value?: Feature;
  onChange?: (value: Feature) => void;
}

const FeatureEditCard: React.FC<FeatureEditCardProps> = ({ value = {}, onChange }) => {
  const [imageUrl, setImageUrl] = useState<string | undefined>(value.image);
  useEffect(() => {
    if (value.image) {
      setImageUrl(value.image);
    }
  }, [value.image]);
  const handleImageChange = async (info: UploadChangeParam<UploadFile>) => {
    const file = info.file;
    if (!file || !(file instanceof File)) return;

    try {
      const response = await uploadFile(file);
      const fullUrl = response.fileUrl;
      setImageUrl(fullUrl);
      onChange?.({ ...value, image: `${fullUrl}` });
    } catch (error) {
      console.error('Error uploading image:', error);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImageUrl(undefined);
    onChange?.({ ...value, image: undefined });
  };
  return (
    <div className='p-3 bg-black/5 rounded-2xl flex flex-row gap-3 items-start max-w-[500px]'>
      {/* Image Upload */}
      <div className='w-20 h-20 flex-shrink-0 flex items-center justify-center'>
        <Upload showUploadList={false} beforeUpload={() => false} onChange={handleImageChange} accept='image/*'>
          <div className='w-20 h-20 rounded-full bg-[var(--textBlack56)] flex items-center justify-center overflow-visible cursor-pointer relative'>
            {imageUrl ? (
              <>
                <Image
                  src={imageUrl}
                  width='100%'
                  height='100%'
                  alt='icon'
                  className='w-full h-full object-cover rounded-full'
                  preview={false}
                />
                <Button
                  type='text'
                  icon={<Trash size={16} color='var(--sematicErrorColor500)' />}
                  size='small'
                  className='!absolute !top-1 !right-1 !p-0 !h-6 !w-6 !bg-white/80 z-10 overflow-visible'
                  onClick={handleRemoveImage}
                />
              </>
            ) : (
              <Plus size={32} color='white' />
            )}
          </div>
        </Upload>
      </div>
      {/* Form Fields */}
      <div className='flex-1 flex flex-col gap-3'>
        <div className='w-full flex flex-col gap-3'>
          <Form.Item
            label={
              <span>
                Tiêu đề <span className='text-rose-500'>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
            required
            style={{ marginBottom: 8 }}
          >
            <Input
              value={value.title}
              placeholder='Nhập tiêu đề'
              onChange={(e) => onChange?.({ ...value, title: e.target.value })}
            />
          </Form.Item>
          <Form.Item
            label={
              <span>
                Mô tả sản phẩm <span className='text-rose-500'>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Vui lòng nhập mô tả sản phẩm' }]}
            required
            style={{ marginBottom: 8 }}
          >
            <Input.TextArea
              value={value.description}
              placeholder='Nhập mô tả'
              autoSize={{ minRows: 3, maxRows: 5 }}
              onChange={(e) => onChange?.({ ...value, description: e.target.value })}
            />
          </Form.Item>
          <Form.Item
            label={
              <span>
                Liên kết của button <span className='text-rose-500'>*</span>
              </span>
            }
            rules={[{ required: true, message: 'Vui lòng nhập liên kết' }]}
            required
            style={{ marginBottom: 0 }}
          >
            <Input
              value={value.link}
              placeholder='Nhập vào liên kết'
              onChange={(e) => onChange?.({ ...value, link: e.target.value })}
            />
          </Form.Item>
        </div>
      </div>
    </div>
  );
};

export default FeatureEditCard;

'use client';
import { Flex, Form } from 'antd';
import React, { useEffect, useState } from 'react';

import { ButtonCommon, PromoBannerListEditor } from '../components';
import { GlobeHemisphereEast, SpinnerGap } from '@phosphor-icons/react';
import { PromoBannerItem } from '../components/common/AddVariant/PromoBannerListEditor';
import { toast } from 'react-hot-toast';
import useAdsBannerService from '../hooks/useAdsBannerService';
import { ActiveType } from '../types/adsBanner';

const HomeBanner1: React.FC = () => {
  const { useGetAdsBanners, useCreateAdsBanner, useUpdateAdsBanner } = useAdsBannerService();
  const { data: adsBanners, isLoading: adsBannersIsLoading } = useGetAdsBanners({ limit: 'unlimited' });
  const createAdsBannerMutation = useCreateAdsBanner();
  const updateAdsBannerMutation = useUpdateAdsBanner();
  const [form] = Form.useForm();
  const [isLoading, setLoading] = useState<boolean>(false);

  const [promoBanners, setPromoBanners] = useState<PromoBannerItem[]>([]);
  useEffect(() => {
    if (adsBanners?.rows?.length) {
      setPromoBanners([
        ...adsBanners.rows.map((banner) => ({
          id: banner.id || '',
          page: banner.activePage || '',
          mobile: banner.mobileImage || '',
          link: banner.imageLink || '',
          desktop: banner.desktopImage || '',
        })),
        ...Array(Math.max(0, 3 - adsBanners.rows.length)).fill({ id: '', page: '', mobile: '', desktop: '' }),
      ]);
    } else {
      setPromoBanners(Array(3).fill({ id: '', page: undefined, mobile: undefined, desktop: undefined, link: '' }));
    }
  }, [adsBanners]);
  function handleSubmit(): void {
    const isValid = promoBanners.every((item) => !!item.page);

    console.log('Submit promo banners', promoBanners);
    if (!isValid) {
      toast.error('Bạn phải chọn page cho tất cả banner!');
      return;
    }
    for (const item of promoBanners) {
      if (!item.id || item.id === '') {
        createAdsBannerMutation.mutate(
          {
            desktopImage: item.desktop || '',
            mobileImage: item.mobile || '',
            imageLink: item.link || '',
            activePage: item.page as ActiveType,
          },
          {
            onSuccess: () => {
              toast.success('Thêm banner thành công!');
              setLoading(false);
            },
            onError: (error) => {
              toast.error(`Lỗi khi thêm banner: ${error.message}`);
              setLoading(false);
            },
          }
        );
      } else {
        updateAdsBannerMutation.mutate(
          {
            id: item.id,
            data: {
              desktopImage: item.desktop || '',
              mobileImage: item.mobile || '',
              imageLink: item.link || '',
              activePage: item.page as ActiveType,
            },
          },
          {
            onSuccess: () => {
              toast.success('Cập nhật banner thành công!');
              setLoading(false);
            },
            onError: (error) => {
              toast.error(`Lỗi khi cập nhật banner: ${error.message}`);
              setLoading(false);
            },
          }
        );
      }
    }
  }
  return (
    <>
      {isLoading && (
        <div className='fixed  bg-black/20 flex items-center justify-center z-50 rounded-lg top-0 w-full h-full'>
          <div className='bg-white rounded-lg p-6 shadow-lg flex flex-col items-center'>
            <SpinnerGap size={32} className='text-[var(--primaryColor500)] animate-spin mb-3' />
            <p className='text-gray-700 font-medium'>{`Đang lưu thông tin...`}</p>
          </div>
        </div>
      )}
      <Form form={form} layout='vertical' className='w-full h-full bg-[var(--textWhite)]'>
        <div className='bg-[var(--textWhite)] flex flex-col gap-2 min-h-[calc(100vh-152px)]'>
          <div className='bg-white'>
            <div className='w-full h-full p-6 px-8'>
              <div className='flex justify-between items-center mb-4'>
                <div className='text-xl font-bold -ml-4'>Cài đặt hiển thị banner quảng cáo</div>
                <div className='flex items-center gap-2'>
                  <ButtonCommon
                    color='primary'
                    radius='rounded'
                    size='sm'
                    loading={isLoading}
                    onClick={() => handleSubmit()}
                    icon={<GlobeHemisphereEast size={20} />}
                  >
                    Lưu thông tin
                  </ButtonCommon>
                </div>
              </div>
              <Flex vertical gap={12}>
                <PromoBannerListEditor promoBanners={promoBanners} setPromoBanners={setPromoBanners} />
              </Flex>
            </div>
          </div>
        </div>
      </Form>
    </>
  );
};

export default HomeBanner1;

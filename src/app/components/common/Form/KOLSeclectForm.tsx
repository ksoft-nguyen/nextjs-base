'use client';
import React from 'react';
import { Image } from 'antd';
import { Trash } from '@phosphor-icons/react';
import { LoadingFallback, SelectCommon } from '../..';
import toast from 'react-hot-toast';
import { KOL } from '@/app/types/kol';
import useKOLService from '@/app/hooks/useKOLService';
import { logo } from '@/app/utils/importFile';
import { getFilePath } from '@/app/utils';

const KOLSelectForm: React.FC<{
  selectedKols: KOL[];
  setSelectedKols: React.Dispatch<React.SetStateAction<KOL[]>>;
  maxItems?: number; // 0 means no limit
}> = ({ selectedKols = [], setSelectedKols, maxItems = 7 }) => {
  const { useGetKOLs } = useKOLService();
  const { data, isLoading } = useGetKOLs();

  const kolOptions = data?.rows || [];
  const handleSelect = (id: string) => {
    if (selectedKols.find((k) => k.id === id)) return;

    if (selectedKols.length >= maxItems && maxItems !== 0) {
      toast.error(`Bạn chỉ có thể chọn tối đa ${maxItems} KOL`);
      return;
    }

    const kol = kolOptions.find((k) => k.id === id);
    if (kol) setSelectedKols((prev) => [...prev, kol]);
  };

  const handleDelete = (id: string) => {
    setSelectedKols((prev) => prev.filter((kol) => kol.id !== id));
  };
  if (isLoading) return <LoadingFallback message='Đang tải ...' subMessage='Vui lòng chờ...' />;
  return (
    <div className='w-full'>
      <SelectCommon
        variant='borderless'
        placeholder='Chọn KOL để hiển thị'
        selectType='filterSelect'
        className='bg-[var(--bgBlackOpacity)]'
        options={kolOptions
          .filter((kol) => !selectedKols.some((k) => k.id === kol.id))
          .map((kol) => ({
            label: kol.name,
            value: kol.id || '',
          }))}
        onSelect={handleSelect}
      />
      {selectedKols.length < maxItems && maxItems !== 0 && (
        <div className='text-xs text-[var(--sematicErrorColor500)] mt-2'>
          Vui lòng chọn {maxItems} KOL để hiển thị trên trang KOL
        </div>
      )}
      <div className='my-4 flex flex-wrap gap-4'>
        {selectedKols.map((kol) => (
          <div key={kol.id} className='relative w-34 text-center'>
            <Image
              width={120}
              height={120}
              src={kol.filePath ? getFilePath() + '/' + kol.filePath : logo.src}
              className='rounded-full mx-auto'
              alt={kol.name}
              preview={false}
            />
            <div className='text-sm mt-2 truncate font-bold'>{kol.name}</div>
            <button
              type='button'
              onClick={() => handleDelete(kol.id || '')}
              className='absolute -top-2 -right-2 text-white w-5 h-5 rounded-full text-xs cursor-pointer'
            >
              <Trash size={20} color='var(--sematicErrorColor500)' />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
export default KOLSelectForm;

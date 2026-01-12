'use client';
import React, { useState } from 'react';
import SelectCommon from '../Select/SelectCommon';
import { InputCommon } from '../Input/InputCommon';
import { Check, PencilSimple, Plus, X } from '@phosphor-icons/react';
import { ButtonCommon } from '../Button/ButtonCommon';
import { useSizeService } from '@/app/hooks/useSizeService';
import { ProductSize } from '@/app/types/product';

interface AddVariantProps {
  productSize: ProductSize[];
  setProductSize: React.Dispatch<React.SetStateAction<ProductSize[]>>;
  setSizeToRemove: React.Dispatch<
    React.SetStateAction<{ productId: string; size: { sizeId: string; activeRemove: boolean }[] } | null>
  >;
  sizeToRemove?: { productId: string; size: { sizeId: string; activeRemove: boolean }[] } | null;
}

const AddVariant: React.FC<AddVariantProps> = ({ productSize, setProductSize, setSizeToRemove, sizeToRemove }) => {
  const { useGetSizes } = useSizeService();
  const { data } = useGetSizes({
    isActive: true,
    limit: 'unlimited',
  });

  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editingVariant, setEditingVariant] = useState<ProductSize | null>(null);

  const [errors, setErrors] = useState<{ sizeId?: string; quantity?: string }[]>([]);
  const handleAdd = () => {
    if (editIndex !== null && editingVariant) {
      const newError = validateRow(editingVariant);

      if (Object.keys(newError).length > 0) {
        const updatedErrors = [...errors];
        updatedErrors[editIndex] = newError;
        setErrors(updatedErrors);
        return;
      }

      const updatedList = [...productSize];
      updatedList[editIndex] = editingVariant;
      setProductSize(updatedList);

      const updatedErrors = [...errors];
      updatedErrors[editIndex] = {};
      setErrors(updatedErrors);

      setEditIndex(null);
      setEditingVariant(null);
    }
    if (editIndex === null) {
      const newIndex = productSize.length;
      const newList = [...productSize, { sizeId: '', quantity: '', note: '' }] as ProductSize[];
      setProductSize(newList);
      setEditIndex(newIndex);
      setEditingVariant({ sizeId: '', quantity: '', note: '' } as ProductSize);
      setErrors((prev) => [...prev, {}]);
    }
  };

  const handleRemove = (index: number) => {
    const newList = [...productSize];
    const newErrors = [...errors];
    console.log('remove list ', newList[index]);
    if (sizeToRemove) {
      const updatedSize = sizeToRemove.size.map((item) => {
        if (item.sizeId === newList[index].sizeId) {
          return { ...item, activeRemove: true };
        }
        return item;
      });
      setSizeToRemove({
        ...sizeToRemove,
        size: updatedSize,
      });
    }
    newList.splice(index, 1);
    newErrors.splice(index, 1);
    setProductSize(newList);
    setErrors(newErrors);
    if (editIndex === index) {
      setEditIndex(null);
      setEditingVariant(null);
    }
  };

  const handleEdit = (index: number) => {
    if (editIndex !== null && editingVariant) {
      const currentError = validateRow(editingVariant);
      if (Object.keys(currentError).length > 0) {
        const updatedErrors = [...errors];
        updatedErrors[editIndex] = currentError;
        setErrors(updatedErrors);
        return;
      }
      const updatedList = [...productSize];
      updatedList[editIndex] = editingVariant;
      setProductSize(updatedList);

      const updatedErrors = [...errors];
      updatedErrors[editIndex] = {};
      setErrors(updatedErrors);
    }
    setEditIndex(index);
    setEditingVariant(productSize[index]);
  };

  const validateRow = (variant: ProductSize) => {
    const newErrors: { sizeId?: string; quantity?: string } = {};
    if (!variant.sizeId) {
      newErrors.sizeId = 'Vui lòng chọn kích thước';
    }
    const qty = Number(variant.quantity);
    if (!variant.quantity?.toString().trim() || isNaN(qty) || !Number.isInteger(qty) || qty < 0) {
      newErrors.quantity = 'Số lượng phải là số nguyên dương';
    }

    return newErrors;
  };

  const handleSave = () => {
    if (editIndex === null || !editingVariant) return;

    const newError = validateRow(editingVariant);
    if (Object.keys(newError).length > 0) {
      const updatedErrors = [...errors];
      updatedErrors[editIndex] = newError;
      setErrors(updatedErrors);
      return;
    }

    const updatedList = [...productSize];
    if (sizeToRemove) {
      const updatedSize = sizeToRemove.size.map((item) => {
        if (item.sizeId === updatedList[editIndex].sizeId) {
          return { ...item, activeRemove: true };
        }
        return item;
      });
      setSizeToRemove({
        ...sizeToRemove,
        size: updatedSize,
      });
    }
    updatedList[editIndex] = editingVariant;
    setProductSize(updatedList);

    const updatedErrors = [...errors];
    updatedErrors[editIndex] = {};
    setErrors(updatedErrors);

    setEditIndex(null);
    setEditingVariant(null);
  };

  const handleChange = <K extends keyof ProductSize>(field: K, value: ProductSize[K]) => {
    if (!editingVariant || editIndex === null) return;

    const updatedVariant = { ...editingVariant, [field]: value };
    setEditingVariant(updatedVariant);
    const newError = validateRow(updatedVariant);
    const updatedErrors = [...errors];
    updatedErrors[editIndex] = newError;
    setErrors(updatedErrors);
  };

  const filteredOptions = data?.rows
    ?.filter((size) => {
      const isAlreadySelected = productSize.some((p, idx) => p.sizeId === size.id && idx !== editIndex);
      return !isAlreadySelected;
    })
    ?.map((size) => ({
      label: size.code === 'FREE_SIZE' ? size.name : size.code,
      value: size.id,
    }));

  return (
    <div className='flex flex-col gap-3'>
      {productSize.map((variant, index) => {
        const isEditing = editIndex === index;
        const rowData = isEditing && editingVariant ? editingVariant : variant;

        return (
          <div key={index} className='bg-[#00000005] flex gap-2 py-1 px-3 rounded-2xl items-center'>
            <div className='min-w-[214px]'>
              {isEditing ? (
                <>
                  <p className='text-[#0000008F] mb-1 h-5'>Kích thước</p>
                  <SelectCommon
                    sizeSelect='sm'
                    className='!bg-white'
                    placeholderSelect='Chọn kích thước'
                    onChange={(value: string) => handleChange('sizeId', value)}
                    options={filteredOptions}
                    selectType='select'
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave();
                    }}
                    value={rowData.sizeId || undefined}
                  />
                  <p className='text-red-500 h-4 text-xs mt-1'>{errors[index]?.sizeId || ''}</p>
                </>
              ) : (
                <p className='px-3 py-4 text-sm'>
                  Kích thước: {data?.rows.find((s) => s.id === rowData.sizeId)?.code || '—'}
                </p>
              )}
            </div>

            <div className='min-w-[214px]'>
              {isEditing ? (
                <>
                  <p className='text-gray-500 mb-1 h-5'>Tồn kho</p>
                  <InputCommon
                    twSize='sm'
                    type='number'
                    placeholder='Tồn kho'
                    value={rowData.quantity}
                    onChange={(e) => handleChange('quantity', e.target.value)}
                    className='!px-3'
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave();
                    }}
                  />
                  <p className='text-red-500 h-4 text-xs mt-1'>{errors[index]?.quantity || ''}</p>
                </>
              ) : (
                <p
                  className={`px-3 py-4 text-sm flex items-center gap-1 ${
                    Number(rowData.quantity) === 0 ? 'text-red-500 bg-red-50' : 'text-green-600 bg-green-50'
                  } rounded-md`}
                >
                  <span className='font-medium'>Tồn kho:</span>
                  <span className='font-bold'>{rowData.quantity || '—'}</span>
                </p>
              )}
            </div>

            <div className='min-w-[214px]'>
              <p className='px-3 py-4 text-sm flex items-center gap-1'>
                Đang cho thuê:
                <span className='font-bold'>{rowData.rentQuantity || '—'}</span>
              </p>
            </div>

            <div className='min-w-[214px]'>
              <p className='px-3 py-4 text-sm flex items-center gap-1'>
                Số lượng tổng:
                <span className='font-bold'>
                  {Number(rowData.quantity || '0') + Number(rowData.rentQuantity || '0') || '—'}
                </span>
              </p>
            </div>

            <div className='w-full'>
              {isEditing ? (
                <>
                  <p className='text-[#0000008F] mb-1 h-5'>Ghi chú</p>
                  <InputCommon
                    twSize='sm'
                    type='text'
                    placeholder='Ghi chú...'
                    value={rowData.note}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave();
                    }}
                    onChange={(e) => handleChange('note', e.target.value)}
                    className='!px-3 w-full'
                  />
                  <p className='text-red-500 h-4 text-xs mt-1'></p>
                </>
              ) : (
                <p className='px-3 py-4 text-sm w-full'>
                  Ghi chú: <span className='font-bold'>{rowData.note || '—'}</span>
                </p>
              )}
            </div>

            <div className={`flex items-center gap-2 min-w-12 `}>
              {isEditing ? (
                <>
                  <Check size={20} className='text-[#31A168] cursor-pointer' onClick={handleSave} />
                  <X size={20} className='text-[#FF5454] cursor-pointer' onClick={() => handleRemove(index)} />
                </>
              ) : (
                <PencilSimple className=' cursor-pointer' onClick={() => handleEdit(index)} size={20} />
              )}
            </div>
          </div>
        );
      })}

      <div>
        <ButtonCommon
          icon={<Plus size={20} />}
          className='bg-[#0000000A]'
          size='xs'
          radius='rounded'
          onClick={handleAdd}
        >
          Kích Cỡ
        </ButtonCommon>
      </div>
    </div>
  );
};

export default AddVariant;

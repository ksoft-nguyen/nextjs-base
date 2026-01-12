'use client';
import React from 'react';
import { SpinnerGap, Trash } from '@phosphor-icons/react';
import { LoadingFallback, SelectCommon } from '../..';
import toast from 'react-hot-toast';
import ProductCard from '../Card/ProductCardLanding';
import { Product } from '@/app/types/product';
import { useProductService } from '@/app/hooks/useProductService';
import { useDebouncedCallback } from 'use-debounce';
const MAX_PRODUCTS = 7;

const ProductSelectForm: React.FC<{
  minItems?: number;
  maxItems?: number;
  selectedProducts?: Product[];
  setSelectedProducts?: React.Dispatch<React.SetStateAction<Product[]>>;
}> = ({ minItems = 1, maxItems = MAX_PRODUCTS, selectedProducts = [], setSelectedProducts = () => {} }) => {
  const { useGetProducts } = useProductService();
  const [productSearch, setProductSearch] = React.useState('');
  const [shouldLoadProducts, setShouldLoadProducts] = React.useState(false);

  const debouncedProductSearch = useDebouncedCallback((value: string) => {
    if (value.length >= 1) {
      setProductSearch(value);
      setShouldLoadProducts(true);
    }
  }, 300);

  const { data: productsData, isLoading: isProductsLoading } = useGetProducts(
    {
      limit: '20',
      include: 'ProductImages.Image',
      isActive: true,
      ...(productSearch
        ? {
            searchKey: productSearch,
            searchBy: ['name', 'code'],
          }
        : {}),
    },
    { enabled: shouldLoadProducts }
  );

  const productOptions = productsData?.rows || [];
  const handleSelect = (id: string) => {
    if (selectedProducts.find((p) => p.id === id)) return;

    if (selectedProducts.length >= maxItems) {
      toast.error(`Bạn chỉ có thể chọn tối đa ${maxItems} sản phẩm`);
      return;
    }

    const product = productOptions.find((p) => p.id === id);
    if (product) {
      setSelectedProducts((prev) => [...prev, product]);
    }
  };

  const handleDelete = (id: string) => {
    setSelectedProducts((prev) => prev.filter((p) => p.id !== id));
  };
  return (
    <div className='w-full'>
      <SelectCommon
        variant='borderless'
        placeholder='Chọn sản phẩm để hiển thị'
        selectType='filterSelect'
        className='bg-[var(--bgBlackOpacity)]'
        options={productOptions
          .filter((p) => !selectedProducts.some((sp) => sp?.id === p.id))
          .map((p) => ({
            label: p.name,
            value: p.id,
          }))}
        onSelect={handleSelect}
        showSearch
        filterOption={false}
        onSearch={debouncedProductSearch}
        onFocus={() => setShouldLoadProducts(true)}
        loading={isProductsLoading}
        notFoundContent={
          shouldLoadProducts && isProductsLoading ? (
            <div className='flex justify-start items-center'>
              <SpinnerGap size={18} weight='bold' className='text-[var(--primaryColor500)] animate-spin' />
              <span className='ml-2'>Đang tải...</span>
            </div>
          ) : (
            'Không có dữ liệu'
          )
        }
      />
      {selectedProducts.length > maxItems ||
        (selectedProducts.length < minItems && (
          <div className='text-xs text-[var(--sematicErrorColor500)] mt-2'>
            Vui lòng thêm tối thiểu {minItems} sản phẩm và tối đa {maxItems} sản phẩm
          </div>
        ))}
      <div className='my-4 flex flex-wrap gap-4'>
        {selectedProducts.map((product) => (
          <div key={product?.id || ''} className='relative '>
            <ProductCard product={product} />
            <button
              type='button'
              onClick={() => handleDelete(product?.id)}
              className='absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full p-1 shadow text-xs cursor-pointer z-10'
              aria-label='Xóa sản phẩm'
            >
              <Trash size={20} color='var(--sematicErrorColor500)' />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductSelectForm;

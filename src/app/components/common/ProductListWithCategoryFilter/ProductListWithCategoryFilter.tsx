'use client';

import React, { useEffect, useRef } from 'react';
import { SpinnerGap } from '@phosphor-icons/react';
import CartProduct from '../CardProduct/CartProduct';
import { ProductListWithCategoryFilterProps } from '@/app/types/categories';
import { CategoryList } from '../..';

const ProductListWithCategoryFilter: React.FC<ProductListWithCategoryFilterProps> = ({
  categories,
  products,
  selectedCategoryId,
  onSelectCategory,
  setSelectProduct,
  setFilterCategorys,
  isLoading,
  setPage,
  page,
  hasMore,
  allQuantity,
}) => {
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentLoader = loaderRef.current;
    if (!currentLoader) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isLoading && hasMore) {
          setPage((prev) => prev + 1);
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 1.0,
      }
    );

    observer.observe(currentLoader);

    return () => {
      if (currentLoader) observer.unobserve(currentLoader);
      observer.disconnect();
    };
  }, [products, isLoading, hasMore, setPage]);

  return (
    <>
      <CategoryList
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={onSelectCategory}
        setFilterCategorys={setFilterCategorys}
        allQuantity={allQuantity}
        limit={5}
        className='block lg:hidden'
      />
      <CategoryList
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={onSelectCategory}
        setFilterCategorys={setFilterCategorys}
        allQuantity={allQuantity}
        limit={10}
        className='hidden lg:block'
      />
      {isLoading && page === 1 ? (
        <SpinnerGap
          size={32}
          className='text-[var(--primaryColor500)] animate-spin mb-3 fixed z-20 top-[50%] right-[60%]'
        />
      ) : (
        <>
          <div className='grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 2xl:gap-6 justify-items-center'>
            {products.map((product, index) => (
              <CartProduct
                key={`${product.id ?? 'unknown'}-${index}`}
                product={product}
                setSelectProduct={setSelectProduct}
              />
            ))}
          </div>
          <div ref={loaderRef} className='flex justify-center items-center my-6 min-h-[20px]'>
            {isLoading ? (
              <SpinnerGap size={32} className='text-[var(--primaryColor500)] animate-spin' />
            ) : (
              !hasMore && <p className='text-gray-500 text-sm text-center'>Đã hiển thị toàn bộ sản phẩm.</p>
            )}
          </div>
        </>
      )}
    </>
  );
};

export default ProductListWithCategoryFilter;

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useCategorrtService } from '../hooks/useCategoryService';
import FilterCategory from '../components/common/Filter/FilterCategory/FilterCategory';
import { ButtonCommon, ErrorProductCard, InputCommon } from '../components';
import { MagnifyingGlass, SpinnerGapIcon, FunnelSimple, X } from '@phosphor-icons/react';
import { useFailedProductOperations } from '../hooks/useFailedProductOperations';
import { getFilePath } from '../utils';
import { Empty } from 'antd';
import debounce from 'lodash/debounce';
import { useMediaQuery } from 'react-responsive';
import InfiniteScroll from 'react-infinite-scroll-component';
import Link from 'next/link';

const ErrorProductListPage: React.FC = () => {
  const [filterCategorys, setFilterCategorys] = useState<string[]>([]);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const isDesktop = useMediaQuery({ minWidth: 1024 });
  const scrollableRef = useRef<HTMLDivElement>(null);
  // Load categories
  const { useGetCategories } = useCategorrtService();
  const { data: dataCategory, isLoading: categoriesLoading } = useGetCategories({
    include: 'parent|children',
  });

  const {
    products: errorProducts,
    isLoading: errorProductsLoading,
    loadMore,
    hasMore,
    isFetching,
    applyFilters,
    filterValues,
    clearFilters,
    handleClickProduct,
  } = useFailedProductOperations();

  useEffect(() => {
    if (isDesktop) {
      setShowFilterPopup(false);
    }
  }, [isDesktop]);

  useEffect(() => {
    applyFilters({ categoryIds: filterCategorys });
  }, [filterCategorys, applyFilters]);

  const debouncedSearch = useCallback(
    debounce((value: string) => {
      applyFilters({ ...filterValues, search: value });
    }, 500),
    [applyFilters]
  );

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchKeyword(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleClearFilters = () => {
    setFilterCategorys([]);
    clearFilters();
    if (!isDesktop) setShowFilterPopup(false);
  };

  const toggleFilterPopup = () => {
    setShowFilterPopup((prev) => !prev);
  };

  // Filter component
  const filterComponent = (
    <div
      className={`bg-white rounded-lg flex flex-col items-center ${
        !isDesktop
          ? 'fixed top-0 right-0 bottom-0 z-52 shadow-xl transition-transform duration-300 w-[360px] p-4'
          : 'col-span-3 p-4 pt-0'
      } ${!isDesktop && !showFilterPopup ? 'translate-x-full' : ''}`}
    >
      {!isDesktop && (
        <div className='flex justify-between items-center w-full p-2 border-b mb-4'>
          <h2 className='text-lg font-medium'>Bộ lọc </h2>
          <button onClick={toggleFilterPopup} className='p-2 rounded-full hover:bg-gray-100'>
            <X size={24} />
          </button>
        </div>
      )}
      <FilterCategory
        categories={dataCategory?.rows || []}
        filterCategory={filterCategorys}
        setFilterCategory={setFilterCategorys}
        className='!shadow-none !h-fit !px-0'
        isDamaged={true}
      />
      <ButtonCommon color='none' className='!text-[var(--primaryColor500)]' onClick={handleClearFilters}>
        Xóa bộ lọc
      </ButtonCommon>
    </div>
  );
  // useEffect(() => {
  //   setShowFilterPopup(false);
  // }, [filterCategorys]);
  return (
    <div className='p-6 pb-2'>
      {categoriesLoading ? (
        <div className='flex flex-col justify-center items-center mx-auto my-20'>
          <SpinnerGapIcon size={32} className='text-[var(--primaryColor500)] animate-spin' />
          <p className='text-gray-500 mt-4'>Đang tải...</p>
        </div>
      ) : (
        <div className={`grid gap-4 ${isDesktop ? 'grid-cols-12' : 'grid-cols-1'}`}>
          {isDesktop && filterComponent}

          {/* Products area */}
          <div className={isDesktop ? 'col-span-9' : 'col-span-1'}>
            <div className='flex gap-2 mb-4'>
              <InputCommon
                onChange={handleSearch}
                value={searchKeyword}
                variantStatus='underline'
                type='text'
                placeholder='Tìm kiếm sản phẩm lỗi...'
                addonAfterNode={<MagnifyingGlass size={16} />}
                className='!h-[36px] !bg-[#0000000A] !border-none flex-1'
              />
              {!isDesktop && (
                <ButtonCommon
                  icon={<FunnelSimple size={20} />}
                  onClick={toggleFilterPopup}
                  color='soft'
                  radius='rounded'
                  className='!h-[36px] !px-3'
                >
                  Lọc
                </ButtonCommon>
              )}
            </div>

            <div id='scrollableDiv' ref={scrollableRef} className={`max-h-[calc(100vh-230px)] overflow-y-auto`}>
              {errorProductsLoading && errorProducts.length === 0 ? (
                <div className='flex flex-col justify-center items-center my-20'>
                  <SpinnerGapIcon size={32} className='text-[var(--primaryColor500)] animate-spin' />
                  <p className='text-gray-500 mt-4'>Đang tải sản phẩm...</p>
                </div>
              ) : (
                <InfiniteScroll
                  dataLength={errorProducts.length}
                  next={loadMore}
                  hasMore={hasMore}
                  loader={
                    isFetching && (
                      <div className='col-span-full flex justify-center py-4'>
                        <SpinnerGapIcon size={24} className='text-[var(--primaryColor500)] animate-spin' />
                      </div>
                    )
                  }
                  endMessage={
                    <div className='col-span-full flex justify-center py-4 text-gray-400'>
                      Đã hiển thị tất cả sản phẩm lỗi
                    </div>
                  }
                  scrollableTarget='scrollableDiv'
                >
                  <div
                    className={`grid gap-4 p-2 ${
                      isDesktop ? '2xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
                    }`}
                  >
                    {errorProducts.length > 0 ? (
                      errorProducts.map((product, index) => (
                        <div key={product.id || index} className='bg-white p-4 rounded-lg'>
                          <Link href={`/management/damaged-product/detail/${product.id}`}>
                            <ErrorProductCard
                              imageUrl={
                                product.ProductImages?.[0]?.Image?.filePath
                                  ? getFilePath() + '/' + product.ProductImages[0].Image.filePath
                                  : undefined
                              }
                              name={product.name}
                              code={product.code}
                              errorQuantity={product.ProductSizes?.reduce(
                                (acc, size) => acc + (size.brokenQuantity || 0),
                                0
                              )}
                              onClick={() => handleClickProduct(product.id || '')}
                            />
                          </Link>
                        </div>
                      ))
                    ) : (
                      <div className='text-center py-[60px] rounded-lg'>
                        <Empty description='Không có sản phẩm lỗi nào' className='text-gray-500' />
                      </div>
                    )}
                  </div>
                </InfiniteScroll>
              )}
            </div>
          </div>

          {/* Filter popup cho mobile */}
          {!isDesktop && (
            <>
              {showFilterPopup && <div className='fixed inset-0 bg-black/50 z-51' onClick={toggleFilterPopup} />}
              {filterComponent}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ErrorProductListPage;

'use client';

import { useParams } from 'next/navigation';
import { ErrorProductDetailCard, ProductFailDetail } from '../components';
import { logo } from '../utils/importFile';
import { useProductService } from '../hooks/useProductService';
import { Product } from '../types/product';
import { useEffect, useState, useRef, useCallback } from 'react';
import { getFilePath } from '../utils';
import { useReturnOrderItemService } from '../hooks/useReturnOrderItemService';
import { ReturnOrderItemWithRelations } from '../types/returnOrderItem';
import { SpinnerGapIcon } from '@phosphor-icons/react';
import { Empty } from 'antd';

const ErrorProductDetail: React.FC = () => {
  const params = useParams();
  const id = params?.id as string;
  const { useGetProductById } = useProductService();
  const { useGetReturnOrderItems } = useReturnOrderItemService();

  // State cho lazy loading
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [accumulatedItems, setAccumulatedItems] = useState<ReturnOrderItemWithRelations[]>([]);
  const [selectedSizeId, setSelectedSizeId] = useState<string>('');
  // Refs cho intersection observer
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingTriggerRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    isLoading: isProductLoading,
    refetch,
  } = useGetProductById(id, {
    include: 'ProductImages.Image|ProductSizes.Size',
  });

  const {
    data: returnOrderItemsData,
    isLoading: isReturnOrderLoading,
    refetch: refetchReturnOrder,
    isFetching,
  } = useGetReturnOrderItems({
    productId: id,
    isBroken: true,
    include: ['Size|FailedItemImages.Image|Order'],
    limit: 10,
    page,
    sizeId: selectedSizeId || undefined,
  });

  const [productFailDetail, setProductFailDetail] = useState<Product>({} as Product);
  useEffect(() => {
    setSelectedSizeId('');
    setPage(1);
    setAccumulatedItems([]);
    setHasMore(true);
  }, [id]);
  useEffect(() => {
    if (id) {
      refetch();
      refetchReturnOrder();
    }
  }, [id, refetch, refetchReturnOrder]);
  const handleSizeChange = useCallback((sizeId: string) => {
    setSelectedSizeId(sizeId);
    setPage(1);
    setAccumulatedItems([]);
    setHasMore(true);
  }, []);

  useEffect(() => {
    if (data?.data) setProductFailDetail(data.data);
    else setProductFailDetail({} as Product);
  }, [data, id]);

  useEffect(() => {
    if (returnOrderItemsData?.rows) {
      if (page === 1) {
        setAccumulatedItems(returnOrderItemsData.rows);
      } else {
        setAccumulatedItems((prev) => [...prev, ...returnOrderItemsData.rows]);
      }

      const totalCount = returnOrderItemsData.count || 0;
      const currentCount = accumulatedItems.length + returnOrderItemsData.rows.length;
      setHasMore(currentCount < totalCount);
    }
  }, [returnOrderItemsData, page]);

  const loadMore = useCallback(() => {
    if (!isFetching && hasMore) {
      setPage((prevPage) => prevPage + 1);
    }
  }, [isFetching, hasMore]);

  useEffect(() => {
    const options = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1,
    };

    const handleObserver = (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasMore && !isFetching) {
        loadMore();
      }
    };

    observerRef.current = new IntersectionObserver(handleObserver, options);

    if (loadingTriggerRef.current) {
      observerRef.current.observe(loadingTriggerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, isFetching, loadMore]);
  useEffect(() => {
    if (returnOrderItemsData?.rows) {
      let newAccumulatedItems: ReturnOrderItemWithRelations[] = [];

      if (page === 1) {
        newAccumulatedItems = [...returnOrderItemsData.rows];
        setAccumulatedItems(newAccumulatedItems);
      } else {
        newAccumulatedItems = [...accumulatedItems, ...returnOrderItemsData.rows];
        setAccumulatedItems(newAccumulatedItems);
      }

      const totalCount = returnOrderItemsData.count || 0;
      const currentCount = newAccumulatedItems.length;

      setHasMore(currentCount < totalCount);
    }
  }, [returnOrderItemsData, page]);
  return (
    <div className='flex flex-col items-center h-full p-8 w-full bg-[var(--textBlack4)] min-h-screen'>
      {isProductLoading || (isReturnOrderLoading && page === 1 && accumulatedItems.length === 0) ? (
        <div className='flex flex-col items-center justify-center p-10'>
          <SpinnerGapIcon size={24} className='text-[var(--primaryColor500)] animate-spin' />
          <p className='mt-2 text-gray-600'>Đang tải...</p>
        </div>
      ) : !productFailDetail.id && !isProductLoading ? (
        <div className='flex flex-col items-center justify-center p-10 bg-white rounded-lg shadow'>
          <p className='text-xl text-red-500'>Không tìm thấy sản phẩm</p>
          <p className='mt-2 text-gray-600'>Sản phẩm có ID {id} không tồn tại hoặc đã bị xóa</p>
        </div>
      ) : (
        <>
          <ProductFailDetail
            product={productFailDetail}
            onSizeChange={handleSizeChange}
            selectedSizeId={selectedSizeId}
          />

          <div className='w-full bg-white rounded-lg shadow-lg p-4 mt-4'>
            <div className='text-xl font-bold mb-4'>Sản phẩm lỗi ({returnOrderItemsData?.count || 0})</div>

            {accumulatedItems.length === 0 && !isReturnOrderLoading ? (
              <Empty description='Không có thông tin sản phẩm lỗi' className='my-8' />
            ) : (
              <div className='w-full flex flex-col gap-4 max-h-[500px] overflow-y-auto'>
                {accumulatedItems.map((item, index) => {
                  const isTriggerElement = index === accumulatedItems.length - 3;

                  return (
                    <div key={item.id || index} ref={isTriggerElement ? loadingTriggerRef : null}>
                      <ErrorProductDetailCard
                        id={id}
                        imageUrl={
                          productFailDetail?.ProductImages?.[0]?.Image?.filePath
                            ? getFilePath() + '/' + productFailDetail.ProductImages[0].Image.filePath
                            : logo.src
                        }
                        name={productFailDetail.name}
                        sku={productFailDetail.code}
                        quantity={item.quantity}
                        price={item.price || 0}
                        extraFee={item.extraFee || 0}
                        className='w-full bg-[var(--textBlack2)]'
                        orderCode={item.Order?.code}
                        returnDate={item.createdAt}
                        size={item.Size}
                        reason={item.reason || ''}
                        images={item.FailedItemImages?.map((image) => image.Image.filePath) || []}
                      />
                    </div>
                  );
                })}

                {/* Loading indicator */}
                {(hasMore || isFetching) && (
                  <div
                    className='flex justify-center items-center py-4'
                    ref={accumulatedItems.length < 3 ? loadingTriggerRef : null}
                  >
                    {isFetching && <SpinnerGapIcon size={24} className='text-[var(--primaryColor500)] animate-spin' />}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ErrorProductDetail;

'use client';

import React, { useRef, useState, useEffect } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { OrderCard, OrderFilter, SearchWithBarcode, TabSwitcher, ButtonCommon } from '../components';
import { OrderListLayoutProps } from '@/app/types/index';
import { ArrowLeft, SpinnerGap, FunnelSimple, X } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { Empty } from 'antd';
import { useMediaQuery } from 'react-responsive';
const OrderListLayout: React.FC<OrderListLayoutProps> = ({
  orders,
  filterValues,
  tabOptions = [],
  tabOptionsType = [],
  hasMore = false,
  isLoading = false,
  isFetching = false,
  isUpdatingStatus = false,
  onSearch,
  onApplyFilter,
  onClearFilter,
  onRemind,
  onReturnConfirm,
  onLoadMore,
  onReceiveAndPay,
  onCancelDepoisit,
  isManagement = false,
}) => {
  // Ref container scroll
  const scrollableRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const isLargeScreen = useMediaQuery({ minWidth: 1024 });

  useEffect(() => {
    if (isLargeScreen) {
      setShowFilterPopup(false);
    }
  }, [isLargeScreen]);

  // Toggle filter popup
  const toggleFilterPopup = () => {
    setShowFilterPopup((prev) => !prev);
  };

  // The filter component that will be conditionally placed
  const filterComponent = (
    <div
      className={`bg-white rounded-lg ${isManagement ? 'h-full w-[360px]' : 'h-[calc(100vh)] w-[460px] px-4'} 
      ${!isLargeScreen ? 'fixed top-0 right-0 bottom-0 z-90 shadow-xl transition-transform duration-300' : ''}
      ${!isLargeScreen && !showFilterPopup ? 'translate-x-full' : ''}
    `}
    >
      {!isLargeScreen && (
        <div className='flex justify-between items-center p-4 border-b'>
          <h2 className='text-lg font-medium'>Bộ lọc</h2>
          <button onClick={toggleFilterPopup} className='p-2 rounded-full hover:bg-gray-100'>
            <X size={24} />
          </button>
        </div>
      )}
      <OrderFilter
        initialFilter={filterValues}
        onApplyFilter={(filters) => {
          onApplyFilter(filters);
          if (!isLargeScreen) setShowFilterPopup(false);
        }}
        onClearFilter={() => {
          onClearFilter();
          if (!isLargeScreen) setShowFilterPopup(false);
        }}
        isManagement={isManagement}
        isLargeScreen={isLargeScreen}
      />
    </div>
  );

  // The order list component that will be conditionally placed
  const orderListComponent = (
    <div className={`flex-1 rounded-lg relative ${!isManagement ? 'p-6' : ''}`}>
      {isUpdatingStatus && (
        <div className='absolute inset-0 bg-black/10 flex items-center justify-center z-50 rounded-lg'>
          <div className='bg-white rounded-lg p-6 shadow-lg flex flex-col items-center'>
            <SpinnerGap size={32} className='text-[var(--primaryColor500)] animate-spin mb-3' />
            <p className='text-gray-700 font-medium'>Đang cập nhật trạng thái...</p>
          </div>
        </div>
      )}
      {!isManagement && (
        <div className='flex justify-between items-center gap-4 mb-4'>
          <ButtonCommon
            icon={<ArrowLeft size={20} />}
            onClick={() => router.push('/dashboard')}
            color='soft'
            radius='rounded'
            className='text-nowrap h-[48px]'
          >
            Trở Về
          </ButtonCommon>
          {tabOptions?.length > 0 && (
            <TabSwitcher
              options={tabOptions}
              className='flex-row-reverse !bg-[#0000000A] rounded-lg p-1'
              activeColorClass='!bg-[#F78248] rounded-lg'
              inactiveColorClass='!bg-transparent'
            />
          )}
          <SearchWithBarcode onSearch={onSearch} className='flex-1 rounded-lg' />
          {tabOptionsType?.length > 0 && (
            <TabSwitcher
              options={tabOptionsType}
              className='flex-row-reverse !bg-[#0000000A] rounded-lg p-1'
              activeColorClass='!bg-[#F78248] rounded-lg'
              inactiveColorClass='!bg-transparent'
            />
          )}
        </div>
      )}
      {isManagement && (
        <div className='flex justify-between items-center mb-4'>
          {tabOptionsType?.length > 0 && (
            <TabSwitcher
              options={tabOptionsType}
              className='flex-row-reverse !bg-[#0000000A] rounded-lg p-1'
              activeColorClass='!bg-[#F78248] rounded-lg'
              inactiveColorClass='!bg-transparent'
            />
          )}

          {!isLargeScreen && (
            <ButtonCommon
              icon={<FunnelSimple size={20} />}
              onClick={toggleFilterPopup}
              color='soft'
              radius='rounded'
              className='ml-auto'
            >
              Bộ lọc
            </ButtonCommon>
          )}
        </div>
      )}

      <div
        className={`overflow-y-auto scrollbar-hide ${!isManagement ? 'mt-8' : ''}`}
        id='scrollableDiv'
        ref={scrollableRef}
        style={{
          height: !isManagement ? 'calc(100vh - 135px)' : 'calc(100vh - 240px)',
        }}
      >
        {/* Initial loading state - show when loading and no orders yet */}
        {isLoading && (
          <div className='flex flex-col items-center justify-center h-full bg-white rounded-lg p-8'>
            <SpinnerGap size={40} className='text-[var(--primaryColor500)] animate-spin mb-4' />
            <p className='text-gray-500 font-medium'>Đang tải dữ liệu...</p>
          </div>
        )}

        {/* Orders list with InfiniteScroll */}
        {(orders.length > 0 || (!isLoading && orders.length === 0)) && (
          <InfiniteScroll
            dataLength={orders.length}
            next={onLoadMore || (() => {})}
            hasMore={hasMore}
            loader={
              (isLoading || isFetching) && (
                <div className='flex justify-center py-4 bg-white rounded-lg shadow-sm'>
                  <div className='flex items-center space-x-3'>
                    <div className='w-6 h-6 border-3 border-t-[var(--primaryColor500)] rounded-full animate-spin'></div>
                    <span className='text-[var(--textBlack56)]'>Đang tải thêm...</span>
                  </div>
                </div>
              )
            }
            endMessage={
              orders.length > 0 && (
                <p className='text-center py-4 text-[var(--textBlack56)]'>Đã hiển thị tất cả đơn hàng</p>
              )
            }
            scrollableTarget='scrollableDiv'
          >
            <div className='flex flex-col gap-6'>
              {orders.length > 0 ? (
                orders.map((order, index) => (
                  <div key={`${order.id}-${index}`}>
                    <OrderCard
                      order={order}
                      productCount={order.OrderItems?.length || 0}
                      onRemind={() => onRemind && onRemind(order.id)}
                      onReturnConfirm={() => onReturnConfirm && onReturnConfirm(order.id)}
                      onCancelDepoisit={() => onCancelDepoisit && onCancelDepoisit(order.id)}
                      onReceiveAndPay={() => onReceiveAndPay && onReceiveAndPay(order.id)}
                      className='rounded-lg bg-white'
                    />
                  </div>
                ))
              ) : !isLoading ? (
                <div className='text-center py-[60px] rounded-lg'>
                  <Empty description='Không có đơn hàng' className='text-gray-500' />
                </div>
              ) : null}
            </div>
          </InfiniteScroll>
        )}
      </div>

      {/* Nút hiển thị filter cho màn hình nhỏ không phải management mode */}
      {!isLargeScreen && !isManagement && (
        <button
          onClick={toggleFilterPopup}
          className='fixed bottom-6 right-6 bg-[var(--primaryColor500)] text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg z-80'
        >
          <FunnelSimple size={24} weight='fill' />
        </button>
      )}

      {/* Overlay khi hiển thị filter popup */}
      {!isLargeScreen && showFilterPopup && (
        <div className='fixed inset-0 bg-black/50 z-80' onClick={toggleFilterPopup} />
      )}
    </div>
  );

  return (
    <div className={`flex w-full bg-[var(--textBlack4)] ${isManagement ? 'p-5 gap-6' : 'p-0 gap-0'}`}>
      {isManagement ? (
        <>
          {/* Chỉ hiển thị filter component trực tiếp trên màn hình lớn */}
          {isLargeScreen && filterComponent}
          {orderListComponent}
          {/* Luôn render filter component cho popup nhưng chỉ hiển thị khi cần */}
          {!isLargeScreen && filterComponent}
        </>
      ) : (
        <>
          {orderListComponent}
          {/* Chỉ hiển thị filter component trực tiếp trên màn hình lớn */}
          {isLargeScreen && filterComponent}
          {/* Luôn render filter component cho popup nhưng chỉ hiển thị khi cần */}
          {!isLargeScreen && filterComponent}
        </>
      )}
    </div>
  );
};

export default OrderListLayout;

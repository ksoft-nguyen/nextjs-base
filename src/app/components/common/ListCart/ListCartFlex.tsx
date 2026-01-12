'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Product } from '@/app/types/product';

interface SupplierOrderCartProps {
  products: Product[];
  totalQuantity: number;
  totalPrice: number;
  topFlex?: string;
}

const ListCartFlex: React.FC<SupplierOrderCartProps> = ({ products, totalQuantity, totalPrice, topFlex }) => {
  // const { cartItems, clearCart, activeCartId } = useCart();
  console.log(products, totalQuantity, totalPrice, topFlex);
  const [showCartFlex, setShowCartFlex] = useState<boolean>(false);
  const cartRef = useRef<HTMLDivElement>(null);
  // const router = useRouter();
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cartRef.current && !cartRef.current.contains(event.target as Node)) {
        setShowCartFlex(false);
      }
    };

    if (showCartFlex) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    // Cleanup khi component unmount
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCartFlex]);

  // const cartList: ProductPayload[] = cartItems
  //   .map((item) => {
  //     const product = products.find((p) => p.id === item.productId);
  //     if (product) {
  //       totalQuantity += item.quantity;
  //       totalPrice += (product.salePrice ?? 0) * item.quantity;

  //       return {
  //         ...product,
  //         quantityBuy: item.quantity,
  //         selectSize: 'M',
  //       } as unknown as ProductPayload;
  //     }
  //     return null;
  //   })
  //   .filter((p): p is ProductPayload => p !== null);
  // console.log('cart :>> ', cartItems);

  // const tabOptions = [
  //   {
  //     key: 'products',
  //     label: 'Thuê đồ',
  //     icon: <Kanban size={18} />,
  //     path: '/shop',
  //   },
  //   {
  //     key: 'bills',
  //     label: 'Mua đồ',
  //     icon: <ListDashes size={18} />,
  //     path: '/shop/list-bill',
  //   },
  // ];
  return (
    <>
      {/* <CartSidebar top={topFlex ? topFlex : 'top-[160px]'} setShowCartFlex={setShowCartFlex} />
      {showCartFlex && (
        <div
          ref={cartRef}
          className='w-[460px] z-60 fixed top-[113px] text-[var(--textBlack56)]  bg-white py-3 px-6 right-[44px] rounded-lg shadow-2xl'
        >
          <div className='flex justify-between items-center h-12'>
            <p className='font-bold text-xl text-[#0000008F]'>GIỎ HÀNG #{activeCartId}</p>
            <p
              className='text-[#3B82F6] cursor-pointer'
              onClick={() => {
                clearCart();
              }}
            >
              Xóa giỏ hàng
            </p>
          </div>
          <div className='my-3'>
            <TabSwitcherCart
              options={tabOptions}
              className=' !bg-[#0000000A]  rounded-lg p-1'
              activeColorClass='!bg-[#F78248] rounded-lg'
              inactiveColorClass='!bg-transparent'
            />
          </div>
          <div className='h-[calc(100vh-600px)]  overflow-y-auto scroll-hide w-full relative z-100'>
            <div className='flex flex-col gap-4'>
              {cartList.map((product) => (
                <CartItem
                  key={product.id}
                  product={{
                    ...product,
                    // selectSize: Size.L,
                    totalQuantity: product.totalQuantity ?? 0,
                  }}
                />
              ))}
            </div>
          </div>
          <div className='py-6 px-3 my-3 bg-[#0000000A] rounded-lg'>
            <p className='leading-6 flex items-center'>
              <span className='min-w-[120px]'>Số lượng:</span>{' '}
              <span className='font-medium text-black'>{totalQuantity}</span>
            </p>
            <div className='border-b my-2 border-[var(--textBlack4)]'></div>
            <p className='font-bold text-base leading-8 flex items-center gap-2'>
              <span className='min-w-[120px]'>Tạm tính:</span>{' '}
              <span className='text-black'>{formatMoneyVND(totalPrice.toString())}</span> VND
            </p>
          </div>
          <ButtonCommon
            color='none'
            size='md'
            radius='rounded'
            className={` bg-[var(--primaryColor500)] px-3 w-full !py-3 text-white font-bold hover:bg-[var(--primaryColor300)] `}
            iconPosition='left'
            icon={<Infinity size={20} color='#fff' />}
            onClick={() => router.push('/shop/order/ad')}
          >
            Xác nhận thông tin đơn hàng
          </ButtonCommon>
        </div>
      )} */}
    </>
  );
};

export default ListCartFlex;

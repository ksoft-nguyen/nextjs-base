'use client';

import { useCart } from '@/app/context/cartContext';
import { Product } from '@/app/types/product';
import { ShoppingCart } from '@phosphor-icons/react';
import { Image } from 'antd';
import React from 'react';
import { ButtonCommon } from '../Button/ButtonCommon';
import { catagory1 } from '@/app/utils/importFile';
import { formatMoneyVND, getFilePath } from '@/app/utils';

interface CartProductProps {
  product: Product;
  setSelectProduct: React.Dispatch<React.SetStateAction<Product | null>>;
}

const CartProduct: React.FC<CartProductProps> = ({ product, setSelectProduct }) => {
  const { addToCart, cartItems } = useCart();
  // const cartSizeQuantityMap: Record<string, number> = {};

  // Object.values(cartMap || {}).forEach((cart) => {
  //   cart.items?.forEach((item) => {
  //     if (item.productId === product.id) {
  //       cartSizeQuantityMap[item.sizeId] = (cartSizeQuantityMap[item.sizeId] || 0) + Number(item.quantity);
  //     }
  //   });
  // });
  // const nextSize = product?.ProductSizes?.find((size) => {
  //   const sizeId = size.sizeId;
  //   const cartQty = cartSizeQuantityMap[sizeId] || 0;
  //   const productQty = Number(size.quantity ?? 0);
  //   const isAlreadyInCart = cartItems.some((item) => item.productId === product.id && item.sizeId === sizeId);
  //   return !isAlreadyInCart && cartQty < productQty;
  // });

  // const isOutOfSizes = !nextSize;

  // const handleAddToCart = () => {
  //   if (!product?.id || !nextSize) return;
  //   addToCart(product.id, nextSize.sizeId);
  // };
  const handleAddToCart = () => {
    if (!product?.id || !product.ProductSizes || product.ProductSizes.length === 0) return;

    // Get all sizes for this product
    const availableSizes = product.ProductSizes.map((size) => size.sizeId);

    // Find which sizes of this product are already in the active cart
    const sizesInCart = cartItems.filter((item) => item.productId === product.id).map((item) => item.sizeId);

    // Find the first size that's not already in the cart
    const nextSize = availableSizes.find((sizeId) => !sizesInCart.includes(sizeId));

    if (nextSize) {
      // Add the next size with quantity 1
      addToCart(product, nextSize, 1);
    } else {
      // All sizes are already in the cart, could show a message here
    }
  };

  return (
    <div className='w-full max-w-[300px] bg-white overflow-hidden p-3 rounded-lg'>
      <div
        className='customImage cartProduct relative w-full max-w-[300px] max-h-[300px] rounded-2xl overflow-hidden cursor-pointer'
        onClick={() => setSelectProduct(product)}
      >
        <Image
          src={
            product.ProductImages?.[0]?.Image?.filePath
              ? getFilePath() + '/' + product.ProductImages[0].Image.filePath
              : catagory1.src
          }
          preview={false}
          alt={product.name}
          style={{ width: '100%' }}
          className='w-full'
        />
      </div>
      <div>
        <div className='mt-2 w-[100%]'>
          <div>
            <p>
              <span className='text-gray-500 text-sm'>#{product?.code}</span>
            </p>
            <h3
              className='font-medium text-base cursor-pointer line-clamp-2 h-12'
              onClick={() => setSelectProduct(product)}
            >
              {product?.name}
            </h3>
            <div className='flex items-start justify-between w-[100%] gap-2'>
              <div>
                <p className='text-blue-600 font-semibold mt-2'>
                  {formatMoneyVND(product?.rentalPrice?.toString())} VNĐ/ngày
                </p>
                <p className='text-[#0000008F] text-xs mt-[6px]'>
                  {formatMoneyVND(product?.salePrice?.toString())} VNĐ
                </p>
              </div>

              <ButtonCommon
                className={`w-12 h-[52px] bg-blue-500 hover:bg-blue-600 
                  cursor-pointer
                  text-white rounded-lg flex items-center justify-center`}
                onClick={handleAddToCart}
                // isDisabled={isOutOfSizes}
              >
                <ShoppingCart size={20} />
              </ButtonCommon>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartProduct;

import { useCart } from '@/app/context/cartContext';
import { ProductPayload } from '@/app/types/product';
import { formatMoneyMax0Decimal, getFilePath } from '@/app/utils';
import { Image } from 'antd';
import React from 'react';
import SelectCommon from '../Select/SelectCommon';
import { Trash } from '@phosphor-icons/react';
import { InputCommon } from '../Input/InputCommon';
import { catagory1 } from '@/app/utils/importFile';
import { ButtonCommon } from '../Button/ButtonCommon';
import { OrderTypeEnum } from '@/app/types/order';
import { PaymentCartStatusEnum } from '@/app/types/cart';

type CartItemProps = {
  product: ProductPayload;
  sellProduct: OrderTypeEnum;
};

const CartItem: React.FC<CartItemProps> = ({ product, sellProduct }) => {
  const { updateQuantity, getItemQuantity, updateSize, cartMap, activeCartId, cartStatus, cartItems, updateItemPrice } =
    useCart();

  const quantity = product.id ? getItemQuantity(product.id, product.sizeId) : 0;
  const getMaxQuantity = () => {
    // const sizeId = product.sizeId;
    // const productId = product.id;
    // const sizeStock = Number(product?.sizeInfo?.quantity ?? 0);
    // let totalUsedQuantity = 0;
    // Object.entries(cartMap || {}).forEach(([cartId, cart]) => {
    //   if (cartId === activeCartId) return;
    //   cart.items?.forEach((item) => {
    //     if (item.productId === productId && item.sizeId === sizeId) {
    //       totalUsedQuantity += Number(item.quantity || 0);
    //     }
    //   });
    // });
    return Infinity; // Assuming no limit on quantity for now, can be adjusted based on business logic
  };

  const increment = () => {
    if (!product.id) return;
    const maxQuantity = getMaxQuantity();
    const newQuantity = Math.min(quantity + 1, maxQuantity);
    updateQuantity(product.id, product.sizeId, newQuantity);
  };

  const deleteItem = () => {
    if (!product.id) return;
    updateQuantity(product.id, product.sizeId, 0);
  };
  const decrement = () => {
    if (!product.id) return;
    const newQuantity = Math.max(quantity - 1, 1);
    updateQuantity(product.id, product.sizeId, newQuantity);
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!product.id) return;
    let value = parseInt(e.target.value, 10);
    if (!isNaN(value)) {
      const maxQuantity = getMaxQuantity();
      value = Math.min(value, maxQuantity);
      updateQuantity(product.id, product.sizeId, value);
    }
  };

  const selectedSizeIdsInCart = cartMap[activeCartId]?.items
    ?.filter((item) => item.productId === product.id)
    ?.map((item) => item.sizeId);

  const getUsedQuantityInCartMap = (sizeId: string) => {
    let total = 0;
    Object.values(cartMap || {}).forEach((cart) => {
      cart.items?.forEach((item) => {
        if (item.productId === product.id && item.sizeId === sizeId) {
          total += Number(item.quantity || 0);
        }
      });
    });
    return total;
  };

  const availableSizeOptions = product?.productSizesInfo
    ?.filter((size) => {
      return (
        (Number(size.quantity) - getUsedQuantityInCartMap(size.sizeId) > 0 &&
          !selectedSizeIdsInCart?.includes(size.sizeId)) ||
        size.sizeId === product.sizeId
      );
    })
    ?.map((size) => ({
      label: size?.Size?.code,
      value: size?.sizeId,
    }));

  const handleChangeSize = (newSizeId: string) => {
    if (!product.id || !product.sizeId) return;
    if (newSizeId === product.sizeId) return;

    updateSize(product.id, product.sizeId, newSizeId);
  };
  const currentCartItem = cartItems.find((item) => item.productId === product.id && item.sizeId === product.sizeId);
  const unitPrice =
    currentCartItem && currentCartItem.price !== null
      ? currentCartItem.price
      : sellProduct === OrderTypeEnum.RENT
      ? product.rentalPrice
      : product.salePrice;

  return (
    <div className='flex items-center gap-3 py-3 px-2 bg-[#00000005] rounded-xl '>
      <div className='customImage max-w-[90px]'>
        <Image
          src={
            product.ProductImages?.[0]?.Image?.filePath
              ? getFilePath() + '/' + product.ProductImages[0].Image.filePath
              : catagory1.src
          }
          alt={product.name}
          className='min-w-[90px] min-h-[90px] max-w-[90px] max-h-[90px] object-cover rounded-md'
        />
      </div>
      <div className='flex-1'>
        <div className='flex items-center justify-between'>
          <div className='font-semibold text-base'>
            {product.name}{' '}
            <span className='text-gray-400 text-sm'>#{product.code === 'FREE_SIZE' ? 'Free Size' : product.code}</span>
          </div>
          {(cartStatus === PaymentCartStatusEnum.Start || cartStatus === PaymentCartStatusEnum.Update_Order) && (
            <ButtonCommon className='bg-transparent cursor-pointer' onClick={deleteItem}>
              <Trash size={12} />
            </ButtonCommon>
          )}
        </div>
        <div className='flex items-center mt-2 gap-2 justify-between'>
          <div className='h-[21px]'>
            <SelectCommon
              variant='filled'
              value={product.sizeId}
              sizeSelect={'xs'}
              className='rounded text-sm'
              style={{ height: '24px', width: '100%' }}
              onChange={handleChangeSize}
              options={availableSizeOptions}
              popupMatchSelectWidth={false}
              disabled={
                cartStatus === PaymentCartStatusEnum.Done ||
                cartStatus === PaymentCartStatusEnum.Pending_1 ||
                cartStatus === PaymentCartStatusEnum.Pending_2
              }
            />
          </div>
          <div className='flex items-center justify-between gap-1 ml-4'>
            <ButtonCommon
              isDisabled={
                cartStatus === PaymentCartStatusEnum.Done ||
                cartStatus === PaymentCartStatusEnum.Pending_1 ||
                cartStatus === PaymentCartStatusEnum.Pending_2
              }
              className='!p-0 flex !min-w-6 !min-h-6 cursor-pointer justify-center items-center bg-[#0000000A] rounded-lg hover:bg-gray-200 active:bg-gray-300 transition-colors duration-100'
              onClick={decrement}
            >
              -
            </ButtonCommon>
            <InputCommon
              type='number'
              className='bg-white rounded-lg text-center w-6'
              value={quantity}
              twSize='xs'
              min={1}
              max={getMaxQuantity()}
              onChange={handleInputChange}
              disabled={
                cartStatus === PaymentCartStatusEnum.Done ||
                cartStatus === PaymentCartStatusEnum.Pending_1 ||
                cartStatus === PaymentCartStatusEnum.Pending_2
              }
              style={{ width: '49px', height: '24px' }}
            />
            <ButtonCommon
              isDisabled={
                cartStatus === PaymentCartStatusEnum.Done ||
                cartStatus === PaymentCartStatusEnum.Pending_1 ||
                cartStatus === PaymentCartStatusEnum.Pending_2
              }
              className='!p-0 flex !min-w-6 !min-h-6 cursor-pointer justify-center items-center bg-[#0000000A] rounded-lg hover:bg-gray-200 active:bg-gray-300 transition-colors duration-100'
              onClick={increment}
            >
              +
            </ButtonCommon>
          </div>
        </div>
        <div className='mt-2 text-sm text-gray-500 flex items-center gap-2 text-nowrap'>
          Đơn giá:
          <InputCommon
            type='text'
            className='bg-white rounded-lg text-right'
            value={formatMoneyMax0Decimal(unitPrice ?? 0)}
            onChange={(e) => {
              const raw = e.target.value.replace(/,/g, '').replace(/-/g, '');
              if (raw.trim() === '') {
                if (product.id && product.sizeId) {
                  updateItemPrice(product.id, product.sizeId, 0);
                }
                return;
              }
              const newPrice = parseInt(raw, 10);
              if (!isNaN(newPrice) && product.id && product.sizeId) {
                updateItemPrice(product.id, product.sizeId, newPrice);
              }
            }}
            disabled={
              cartStatus === PaymentCartStatusEnum.Done ||
              cartStatus === PaymentCartStatusEnum.Pending_1 ||
              cartStatus === PaymentCartStatusEnum.Pending_2
            }
            style={{ width: '100px', height: '24px' }}
            twSize='xs'
            min={0}
          />
          <span className='text-blue-600'>VNĐ</span>
        </div>
      </div>
    </div>
  );
};

export default CartItem;

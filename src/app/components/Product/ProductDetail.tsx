'use client';

import { Image } from 'antd';
import { CaretDown, Eye, ShoppingCart } from '@phosphor-icons/react';
import { catagory1 } from '@/app/utils/importFile';
import FilterSize from '../common/Filter/FilterSize/FilterSize';
import BarcodeCommon from '../common/Barcode/BarcodeCommon';
import { InputCommon } from '../common/Input/InputCommon';
import { formatMoneyVND, formatPrice, getFilePath } from '@/app/utils';
import { useEffect, useMemo, useState } from 'react';
import { ButtonCommon } from '../common/Button/ButtonCommon';
import { OrderItemsWithCode, Product } from '@/app/types/product';
import { useCart } from '@/app/context/cartContext';
import { OrderTypeEnum, OrderWithRelations } from '@/app/types/order';
import { vi } from 'date-fns/locale';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { OrderStatusColorMap, OrderStatusEnum, OrderStatusNameMap } from '@/app/types/status';
import { statusDot, statusText } from '../common/Card/OderCard';
import { checkDelayedRental } from '@/app/utils/order';

export default function ProductDetail({
  product,
  typeOrder,
}: {
  typeOrder: OrderTypeEnum;
  product: Product;
  products: Product[];
  setSelectProduct: React.Dispatch<React.SetStateAction<Product | null>>;
}) { 
  const [quantity, setQuantity] = useState<number>(1);
  const [selectSize, setSelectSize] = useState<string>(product?.ProductSizes?.[0]?.Size.id || '');
  const [selectedImage, setSelectedImage] = useState<string | undefined>(product?.firstImage?.filePath);
  const route = useRouter();
  const { addToCart } = useCart();
  // Calculate inventory stats for the selected size
  const selectedSizeInfo = product.ProductSizes.find((size) => size.Size.id === selectSize);
  const stockQuantity = selectedSizeInfo?.quantity || 0;
  const rentedQuantity = selectedSizeInfo?.rentQuantity || 0;
  const brokenQuantity = selectedSizeInfo?.brokenQuantity || 0;
  const [filteredOrderItems, setFilteredOrderItems] = useState<OrderItemsWithCode[]>([]);
  const orderItemsWithCode = useMemo(
    () =>
      product.rentingOrders?.flatMap((order) => {
        const orderItems = order.OrderItems || [];
        return orderItems
          .filter((item) => item.productId === product.id)
          .map((item) => ({
            ...item,
            isDelayed: checkDelayedRental(order as unknown as OrderWithRelations),
            orderCode: order.code,
            orderStatusCode: order?.Status?.code,
            rentalEndDate: order.rentalEndDate,
            rentalStartDate: order.rentalStartDate,
            total: order.total,
            overdueFee: order.overdueFee,
            orderId: item.orderId,
            description: order.description,
          }));
      }) || [],
    [product]
  );
  useEffect(() => {
    const filtered = orderItemsWithCode.filter((item) => item.sizeId === selectSize);
    setFilteredOrderItems(filtered);
  }, [selectSize, orderItemsWithCode]);
  useEffect(() => {
    if (product.ProductSizes && product.ProductSizes.length > 0) {
      setSelectSize(product.ProductSizes[0].Size.id);
    }
  }, [product]);

  const handleSizeChange = (size: { id: string; code: string }) => {
    setSelectSize(size.id);
  };

  const handleSelectImage = (filePath: string) => {
    setSelectedImage(filePath);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value)) {
      // updateQuantity(productId, value);
    }
  };
  const remainingQuantity = 9999;

  const increment = () => {
    const newQuantity = Math.min(quantity + 1, remainingQuantity);
    setQuantity(newQuantity);
  };

  const decrement = () => {
    const newQuantity = Math.max(quantity - 1, 1);
    setQuantity(newQuantity);
  };
  const handleAddToCart = () => {
    addToCart(product ?? '', selectSize, quantity);
  };

  useEffect(() => {
    setSelectedImage(product?.firstImage?.filePath);
  }, [product]);
  return (
    <div className='bg-white'>
      <div className='flex  p-4 justify-between gap-8 bg-white flex-wrap xl:flex-nowrap '>
        <div className='max-w-auto min-w-[300px] xl:max-w-[300px] w-full flex flex-col justify-between'>
          <div className='customImage relative'>
            <Image
              src={selectedImage ? getFilePath() + '/' + selectedImage : catagory1.src}
              style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }}
              alt='Ảnh sản phẩm'
              className='rounded-lg'
            />
          </div>

          <div
            className={`flex gap-6 ${
              (product?.ProductImages?.length ?? 0) < 5 ? 'justify-start' : 'justify-between'
            }  mt-4`}
          >
            {product?.ProductImages?.map((img, idx) => (
              <div
                key={idx}
                className={`customImage  relative rounded-md w-[25%] cursor-pointer `}
                onClick={() => handleSelectImage(img.Image.filePath)}
              >
                <Image
                  src={img.Image?.filePath ? getFilePath() + '/' + img.Image.filePath : catagory1.src}
                  alt={`Thumbnail ${idx}`}
                  className={`rounded-lg aspect-square ${
                    selectedImage === img.Image.filePath ? 'border-blue-500' : 'border-transparent'
                  }`}
                  preview={false}
                />
              </div>
            ))}
          </div>
        </div>
        <div className='flex flex-col gap-3 w-full'>
          <div className='flex justify-between items-center flex-wrap gap-6'>
            <div>
              <h1 className='text-[28px] font-bold flex items-center'>
                {' '}
                <span className='line-clamp-2'>{product.name}</span>{' '}
                <span className='ml-6 text-xl text-[#0000008F]'>#{product.code}</span>
              </h1>
              <p className='text-green-600 font-bold text-lg '>
                {formatMoneyVND(
                  typeOrder === OrderTypeEnum.SALE ? product.salePrice?.toString() : product.rentalPrice?.toString()
                )}{' '}
                VNĐ / Ngày
              </p>
            </div>
            <BarcodeCommon valueBarcode={product.barcode || '123456789'} displayGenerate={false} />
          </div>
          {product.description && <p className='text-sm text-gray-600'>{product.description}</p>}
          <FilterSize
            showSelectAll={false}
            sizes={product.ProductSizes.map((size) => {
              return { id: size.Size.id, code: size.Size.code };
            })}
            onChange={handleSizeChange}
            value={selectSize}
          />
          <div className='flex flex-col items-start '>
            <div className='flex items-center gap-3 '>
              <span className='font-bold text-base uppercase text-green-500 m-0 leading-8 min-w-[120px]'>Tồn kho </span>
              <span className='text-sm font-bold text-green-500 '>{stockQuantity}</span>
            </div>
            <div className='flex items-center gap-3'>
              <span className='font-bold text-base uppercase text-[#0000008F] m-0 leading-8 min-w-[120px]'>
                Đang thuê{' '}
              </span>
              <span className='text-sm font-bold text-gray-600'>{rentedQuantity}</span>
            </div>
            <div className='flex items-center gap-3'>
              <span className='font-bold text-base uppercase text-red-400 m-0 leading-8 min-w-[120px]'>Đã hư </span>
              <span className='text-sm font-bold text-red-400'>{brokenQuantity}</span>
            </div>
            <div className='flex items-center gap-3'>
              <span className='font-bold text-base uppercase text-[#0000008F] m-0 leading-8 min-w-[120px]'>Đã Thuê</span>
              <span className='text-sm font-bold text-gray-600'>{product.rentedProductCount}</span>
            </div>
          </div>
          <div className=''>
            <div className='flex items-center gap-3'>
              <div>
                <p className='font-bold text-base uppercase text-[#0000008F] m-0 leading-8'>Số lượng:</p>
                <div className='flex'>
                  <div
                    className='px-2 flex text-white min-w-8 cursor-pointer justify-center items-center bg-[#3B82F6] rounded-lg rounded-r-none hover:bg-[#3b76f6] active:bg-[#3B82F6] transition-colors duration-100'
                    onClick={decrement}
                  >
                    -
                  </div>
                  <InputCommon
                    type='number'
                    className='bg-white rounded-none border-none text-center w-6'
                    value={quantity}
                    twSize='xs'
                    onChange={handleInputChange}
                    style={{ width: '49px', height: '32px', border: 'none', borderRadius: 'none' }}
                  />
                  <div
                    className='px-2 flex text-white min-w-8 cursor-pointer justify-center items-center bg-[#3B82F6] rounded-lg rounded-l-none hover:bg-[#3b76f6] active:bg-[#3B82F6] transition-colors duration-100'
                    onClick={increment}
                  >
                    +
                  </div>
                </div>
              </div>
              <div>
                <p className='font-bold text-base uppercase text-[#0000008F] m-0 leading-8'>Tạm tính</p>
                <p className='font-bold text-xl'>
                  {formatMoneyVND(
                    (
                      quantity * (typeOrder === OrderTypeEnum.SALE ? product.salePrice ?? 0 : product.rentalPrice ?? 0)
                    ).toString()
                  )}{' '}
                  VNĐ
                </p>
              </div>
            </div>
          </div>

          {/* Add to cart */}
          <ButtonCommon
            color='none'
            size='md'
            radius='rounded'
            className='bg-[var(--primaryColor500)] px-3 !py-3 text-white font-bold hover:bg-[var(--primaryColor300)] w-[224px]'
            icon={<ShoppingCart size={20} color='#fff' />}
            onClick={handleAddToCart}
            isDisabled={selectSize === '' || remainingQuantity <= 0}
          >
            Thêm vào giỏ hàng
          </ButtonCommon>
        </div>
      </div>
      <h1 className='text-center mb-3 text-[#0000008F] text-[26px] font-bold'>CÁC ĐƠN HÀNG LIÊN QUAN</h1>
      <div className='mx-3'>
        {filteredOrderItems.length > 0 ? (
          filteredOrderItems.map((order) => (
            <div
              key={order.id}
              className='self-stretch inline-flex justify-start items-center gap-3 pd-card w-full p-3 mb-3 rounded-md bg-[#fafafa] '
            >
              <div className='relative'>
                <Image
                  src={
                    product?.firstImage?.filePath ? `${getFilePath()}/${product?.firstImage?.filePath}` : catagory1.src
                  }
                  alt={product.name}
                  className='2xl:!w-22 2xl:!h-22 !w-16 !h-16 rounded-lg object-cover'
                />
              </div>
              <div className='flex-1 inline-flex flex-col justify-start items-start gap-2.5'>
                <div className='self-stretch flex flex-wrap items-center gap-2'>
                  <span className='text-black 2xl:text-base text-sm  font-bold font-inter leading-normal'>
                    {product.name} ( SL: {order.quantity || 0} )
                  </span>
                  <span className='text-black/60 text-sm font-bold font-inter leading-tight'>#{product.code}</span>
                </div>

                <div className='flex flex-wrap justify-start items-center gap-2.5'>
                  {order.sizeId && (
                    <div className='2xl:h-min-6 h-min-4 px-2 bg-black/5 rounded-lg flex items-center gap-1'>
                      <span className='text-black/60 text-sm font-normal font-inter'>
                        {product.ProductSizes.find((item) => item.sizeId === order.sizeId)?.Size.code || ''}
                      </span>
                      <CaretDown size={14} className='text-black/60' />
                    </div>
                  )}
                  {order.rentalStartDate && (
                    <div className='2xl:h-min-6 h-min-4  bg-black/5 rounded-lg flex items-center'>
                      <span className='text-black/60 text-sm font-normal font-inter'>
                        Ngày thuê: {format(order.rentalStartDate, ' dd/MM/yyyy', { locale: vi })}
                      </span>
                    </div>
                  )}
                  {order.rentalEndDate && (
                    <div className='2xl:h-min-6 h-min-4  bg-black/5 rounded-lg flex items-center'>
                      <span className='text-black/60 text-sm font-normal font-inter'>
                        Ngày trả: {format(order.rentalEndDate, ' dd/MM/yyyy', { locale: vi })}
                      </span>
                    </div>
                  )}
                  {order.orderCode && (
                    <div className='2xl:h-min-6 h-min-4  bg-black/5 rounded-lg flex items-center'>
                      <span className='text-[var(--primaryColor500)] text-sm font-semibold font-inter'>
                        {' '}
                        {order.orderCode}
                      </span>
                    </div>
                  )}

                  <div className='flex items-center gap-2 ml-2'>
                    <div
                      className='w-3 h-3 p-[3px] rounded-md flex items-center'
                      style={{
                        background: order.isDelayed
                          ? 'radial-gradient(ellipse 50% 50% at 50% 50%, #FF5454 0%, rgba(59, 130, 246, 0) 100%)'
                          : `radial-gradient(ellipse 50% 50% at 50% 50%, ${
                              OrderStatusColorMap[order.orderStatusCode || '']
                            } 0%, rgba(59, 130, 246, 0) 100%)`,
                      }}
                    >
                      <div
                        className={statusDot({
                          status: order.orderStatusCode as OrderStatusEnum,
                        })}
                      ></div>
                    </div>
                    <span
                      className={statusText({
                        status: order.orderStatusCode as OrderStatusEnum,
                      })}
                    >
                      {order.isDelayed ? 'Đơn thuê trễ hẹn' : OrderStatusNameMap[order.orderStatusCode || '']}
                    </span>
                  </div>
                </div>
                <div className='self-stretch inline-flex justify-start items-center gap-2.5'>
                  <span className='text-black/60 text-sm font-medium font-inter'>Đơn giá:</span>
                  <span className='text-blue-500 text-sm font-medium font-inter'>
                    {formatPrice(order.total ?? 0)} VNĐ
                  </span>

                  {order.overdueFee && order.overdueFee > 0 && (
                    <>
                      <span className='text-black/60 text-sm font-medium font-inter'>Đền bù thêm:</span>
                      <span className='text-blue-500 text-sm font-medium font-inter'>
                        {formatPrice(order.overdueFee)} VNĐ
                      </span>
                    </>
                  )}
                </div>
                {order.description && (
                  <div className='text-black/60 text-sm gap-2 italic'>Ghi chú: {order.description}</div>
                )}
              </div>
              <div className='flex flex-col gap-2'>
                <ButtonCommon
                  color='soft'
                  radius='rounded'
                  onClick={() => route.push(`/management/list-order/return?orderId=${order.orderId}`)}
                  icon={<Eye size={16} />}
                >
                  Xem chi tiết
                </ButtonCommon>
              </div>
            </div>
          ))
        ) : (
          <div className='text-center text-gray-500 py-4'>Không có đơn hàng liên quan nào cho kích thước này</div>
        )}
      </div>
      {/* <div className='p-0 lg:p-4'>
        <h1 className='text-center mb-3 text-[#0000008F] text-[26px] font-bold'>CÁC SẢN PHẨM TƯƠNG TỰ</h1>
        <div className='grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 2xl:gap-6 max-w-[1512px] mx-auto'>
            {
              products
                ?.filter(
                  (p) => p.categoryId === product.categoryId && p.id !== product.id
                )
                .map((product) => (
                  <CartProduct
                    key={product.code}
                    product={product}
                    setSelectProduct={setSelectProduct}
                  />
                ))


            }
        </div>
      </div> */}
      {/* <div className='p-4'>
        <h1 className='text-center mb-3 text-[#0000008F] text-[26px] font-bold'>DANH MỤC SẢN PHẨM</h1>
        <div className='grid grid-cols-6 gap-6 max-w-[1512px] mx-auto'>
              <div  className='w-full'>
                <Image
                  src={catagory0.src}
                  alt='product'
                  className="rounded-lg"
                />
              </div>
                <div  className='w-full'>
                <Image
                  src={catagory1.src}
                  alt='product'
                  className="rounded-lg"
                />
              </div>
                <div  className='w-full'>
                <Image
                  src={catagory2.src}
                  alt='product'
                  className="rounded-lg"
                />
              </div>
                <div  className='w-full'>
                <Image
                  src={catagory3.src}
                  alt='product'
                  className="rounded-lg"
                />
              </div>
                <div  className='w-full'>
                <Image
                  src={catagory4.src}
                  alt='product'
                  className="rounded-lg"
                />
              </div>
                <div  className='w-full'>
                <Image
                  src={catagory5.src}
                  alt='product'
                  className="rounded-lg"
                />
              </div>
              <div  className='w-full'>
                <Image
                  src={catagory6.src}
                  alt='product'
                  className="rounded-lg"
                />
              </div>
        </div>
      </div> */}
    </div>
  );
}

import { Product } from '@/app/types/product';
import { formatPrice, getFilePath } from '@/app/utils';
import { logo } from '@/app/utils/importFile';
import { Wallet } from '@phosphor-icons/react';
import { Card, Typography, Image } from 'antd';

const { Text } = Typography;

const ProductCard: React.FC<{
  product: Product;
}> = ({ product }) => {
  return (
    <Card
      hoverable
      variant='outlined'
      key={product.id}
      className='overflow-hidden 
        w-full 
        sm:max-w-[240px] 
        md:max-w-[300px] 
        lg:max-w-[270px] 
        xl:max-w-[360px]
        p-2 sm:p-3 md:p-4'
      cover={
        <div
          className='relative 
          h-[236px] 
          sm:h-[180px] 
          md:h-[240px] 
          xl:h-[360px] 
          bg-white overflow-hidden flex justify-center items-center'
        >
          <Image
            src={
              product.ProductImages?.[0]?.Image?.filePath
                ? getFilePath() + '/' + product.ProductImages?.[0]?.Image?.filePath
                : logo.src
            }
            alt={product.name}
            width={'100%'}
            height={'100%'}
            className='object-cover !h-full !w-full'
            preview={false}
          />
        </div>
      }
    >
      <div className='text-center flex flex-col justify-center items-center gap-[4px]'>
        <Text
          className='line-clamp-1 
            text-sm sm:text-sm md:text-base 
            !leading-[20px] font-[500]'
        >
          {product.name}
        </Text>
        <div className='flex justify-center items-center gap-[4px]'>
          <Wallet size={14} weight='fill' />
          <Text className='text-xs sm:text-xs md:text-sm !text-[var(--textBlack56)] font-normal leading-[16px]'>
            {formatPrice(Number(product.rentalPrice) || 0)} VNĐ/ngày
          </Text>
        </div>
      </div>
    </Card>
  );
};

export default ProductCard;

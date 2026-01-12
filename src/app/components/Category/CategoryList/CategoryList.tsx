import React from 'react';
import { HashStraight, TShirt } from '@phosphor-icons/react';
import { Category } from '@/app/types/categories';
import { SwiperCategory } from '../..';
interface Props {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  setFilterCategorys: React.Dispatch<React.SetStateAction<string[]>>;
  allQuantity: number;
  limit: number; // số lượng category để chuyển sang Swiper
  className?: string; // tuỳ chỉnh responsive (lg:hidden, hidden lg:block)
}
const CategoryList: React.FC<Props> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  setFilterCategorys,
  allQuantity,
  limit,
  className = '',
}) => {
  if (!categories) return <></>;
  const renderCategoryItem = (
    id: string | null,
    name: string,
    count: number,
    isSelected: boolean,
    icon?: React.ReactNode
  ) => (
    <div
      onClick={() => {
        onSelectCategory(id);
        setFilterCategorys([]);
      }}
      className={`rounded-lg w-auto cursor-pointer px-3 py-2 shadow-xl ${isSelected ? 'bg-[#F78248]' : 'bg-white'}`}
    >
      <div className='flex items-center gap-2 h-auto'>
        {icon}
        <h3 className={`text-base font-bold line-clamp-1 ${isSelected ? 'text-white' : 'text-black'}`}>{name}</h3>
        <p className={isSelected ? 'text-[#FFFFFF8F]' : 'text-[#0000008F]'}>({count})</p>
      </div>
    </div>
  );
  return (
    <div className={className}>
      {categories.length > limit ? (
        <div className='w-[calc(100vw-283px)] lg:w-[calc(100vw-510px)]'>
          <SwiperCategory
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={onSelectCategory}
            setFilterCategorys={setFilterCategorys}
            allQuantity={allQuantity}
          />
        </div>
      ) : (
        <div className='flex gap-6 my-6 flex-wrap'>
          {renderCategoryItem(
            null,
            'Tất cả',
            allQuantity,
            selectedCategoryId === null,
            <HashStraight color={selectedCategoryId === null ? '#fff' : '#F78248'} size={20} weight='fill' />
          )}

          {categories.map((category, index) =>
            renderCategoryItem(
              category.id,
              category.name,
              category.productCount || 0,
              selectedCategoryId === category.id,
              <TShirt className={selectedCategoryId === category.id ? 'text-white' : 'text-[#F78248]'} size={20} />
            )
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryList;

'use client';
import { Checkbox } from 'antd';
import { useState } from 'react';
import { DownOutlined } from '@ant-design/icons';
import { Category } from '@/app/types/categories';

interface FilterCategoryProps {
  categories: Category[];
  filterCategory: string[];
  setFilterCategory: React.Dispatch<React.SetStateAction<string[]>>;
  className?: string;
  isDamaged?: boolean;
}

const FilterCategory: React.FC<FilterCategoryProps> = ({
  categories,
  setFilterCategory,
  filterCategory,
  className = '',
  isDamaged = false,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(categories.map((c) => [c.name, true]))
  );

  const toggleCategory = (name: string) => {
    setExpanded((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleCheckboxChange = (checked: boolean, value: string) => {
    setFilterCategory((prev) => (checked ? [...prev, value] : prev.filter((id) => id !== value)));
  };

  const categoryParent = categories.filter((item) => item.level === 0);

  return (
    <div className={'w-full space-y-4 px-6 h-[calc(100vh-490px)] rounded-lg overflow-auto ' + className}>
      <h2 className='font-bold text-base uppercase text-[#0000008F] m-0 leading-8'>Danh mục</h2>

      {categoryParent.map((category) => {
        const isExpanded = expanded[category.name];

        return (
          <div key={category.id}>
            <div className='flex items-center justify-between'>
              <Checkbox
                className='h-8 !items-center flex'
                value={category.id}
                checked={filterCategory.includes(category.id)}
                onChange={(e) => handleCheckboxChange(e.target.checked, e.target.value)}
              >
                {category.name} ({!isDamaged ? category.productCount : category.failedProductCount})
              </Checkbox>

              {(category.children?.length ?? 0) > 0 && (
                <span
                  className={`cursor-pointer px-1 transition-transform duration-300 ${
                    isExpanded ? 'rotate-0' : 'rotate-180'
                  }`}
                  onClick={() => toggleCategory(category.name)}
                >
                  <DownOutlined />
                </span>
              )}
            </div>

            {/* 👉 Animate toggle show/hide */}
            <div
              className={`transition-all duration-300 ease-in-out overflow-hidden ${
                isExpanded ? 'max-h-[500px] opacity-100 scale-y-100' : 'max-h-0 opacity-0 scale-y-95'
              } origin-top`}
            >
              <div className='pl-7 mt-2 flex flex-col gap-2'>
                {category.children?.map((sub) => (
                  <Checkbox
                    className='h-8 !items-center flex'
                    key={sub.id}
                    value={sub.id}
                    checked={filterCategory.includes(sub.id)}
                    onChange={(e) => handleCheckboxChange(e.target.checked, e.target.value)}
                  >
                    {sub.name} (
                    {!isDamaged
                      ? categories.find((item) => item.id === sub.id)?.productCount
                      : categories.find((item) => item.id === sub.id)?.failedProductCount}
                    )
                  </Checkbox>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FilterCategory;

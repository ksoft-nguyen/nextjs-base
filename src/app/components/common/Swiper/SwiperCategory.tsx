import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Grid } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import { HashStraight, TShirt } from '@phosphor-icons/react';
import { Category } from '@/app/types/categories';
interface Props {
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  setFilterCategorys: React.Dispatch<React.SetStateAction<string[]>>;
  allQuantity: number;
}
const SwiperCategory: React.FC<Props> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  setFilterCategorys,
  allQuantity,
}) => {
  return (
    <div className="my-4 md:my-6 lg:my-8 space-y-3 md:space-y-4">
      {/* First row */}
      <Swiper
        slidesPerView="auto"
        spaceBetween={12}
        freeMode={true}
        modules={[FreeMode]}
        className="w-full"
        breakpoints={{
          640: {
            spaceBetween: 16,
          },
          768: {
            spaceBetween: 16,
          },
          1024: {
            spaceBetween: 16,
          },
        }}
      >
        <SwiperSlide className="!w-fit">
          <div
            onClick={() => {
              onSelectCategory(null)
              setFilterCategorys([])
            }}
            className={`rounded-lg cursor-pointer px-3 py-2 md:px-4 md:py-3 shadow-xl whitespace-nowrap transition-all duration-200 ${
              selectedCategoryId === null ? "bg-[#F78248]" : "bg-white"
            }`}
          >
            <div className="flex items-center gap-2 h-auto">
              <HashStraight color={selectedCategoryId === null ? "#fff" : "#F78248"} size={20} weight="fill" />
              <h3
                className={`text-sm md:text-base font-bold ${selectedCategoryId === null ? "text-white" : "text-black"}`}
              >
                Tất cả
              </h3>
              <p
                className={`text-sm md:text-base ${selectedCategoryId === null ? "text-[#FFFFFF8F]" : "text-[#0000008F]"}`}
              >
                ({allQuantity})
              </p>
            </div>
          </div>
        </SwiperSlide>
        {categories?.slice(0, Math.ceil(categories.length / 3))?.map((category, index) => {
          const isSelected = selectedCategoryId === category.id
          return (
            <SwiperSlide key={index} className={`!w-fit ${index === categories?.slice(0, Math.ceil(categories.length / 3))?.length - 1 ? 'pr-[16px]' : ''}`}>
              <div
                onClick={() => {
                  onSelectCategory(category.id)
                  setFilterCategorys([])
                }}
                className={`rounded-lg cursor-pointer px-3 py-2 md:px-4 md:py-3 shadow-xl whitespace-nowrap transition-all duration-200 ${
                  isSelected ? "bg-[#F78248]" : "bg-white"
                }`}
              >
                <div className="flex items-center gap-2 h-auto">
                  <TShirt className={isSelected ? "text-white" : "text-[#F78248]"} size={20} />
                  <h3
                    className={`text-sm md:text-base font-bold line-clamp-1 ${isSelected ? "text-white" : "text-black"}`}
                  >
                    {category.name}
                  </h3>
                  <p className={`text-sm md:text-base ${isSelected ? "text-[#FFFFFF8F]" : "text-[#0000008F]"}`}>
                    ({category.productCount})
                  </p>
                </div>
              </div>
            </SwiperSlide>
          )
        })}
      </Swiper>

      {/* Second row */}
      {categories?.length > Math.ceil((categories?.length || 0) / 3) && (
        <Swiper
          slidesPerView="auto"
          spaceBetween={12}
          freeMode={true}
          modules={[FreeMode]}
          className="w-full"
          breakpoints={{
            640: {
              spaceBetween: 16,
            },
            768: {
              spaceBetween: 16,
            },
            1024: {
              spaceBetween: 16,
            },
          }}
        >
          {categories
            ?.slice(Math.ceil(categories?.length / 3), Math.ceil(((categories?.length || 0) * 2) / 3))
            ?.map((category, index) => {
              const isSelected = selectedCategoryId === category.id
              return (
                <SwiperSlide key={index} className={`!w-fit ${index === categories
                  ?.slice(Math.ceil(categories?.length / 3), Math.ceil(((categories?.length || 0) * 2) / 3))?.length - 1 ? 'pr-[16px]' : ''}`}>
                  <div
                    onClick={() => {
                      onSelectCategory(category.id)
                      setFilterCategorys([])
                    }}
                    className={`rounded-lg cursor-pointer px-3 py-2 md:px-4 md:py-3 shadow-xl whitespace-nowrap transition-all duration-200 ${
                      isSelected ? "bg-[#F78248]" : "bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 h-auto">
                      <TShirt className={isSelected ? "text-white" : "text-[#F78248]"} size={20} />
                      <h3
                        className={`text-sm md:text-base font-bold line-clamp-1 ${isSelected ? "text-white" : "text-black"}`}
                      >
                        {category.name}
                      </h3>
                      <p className={`text-sm md:text-base ${isSelected ? "text-[#FFFFFF8F]" : "text-[#0000008F]"}`}>
                        ({category.productCount})
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              )
            })}
        </Swiper>
      )}

      {/* Third row */}
      {categories?.length > Math.ceil(((categories?.length || 0) * 2) / 3) && (
        <Swiper
          slidesPerView="auto"
          spaceBetween={12}
          freeMode={true}
          modules={[FreeMode]}
          className="w-full"
          breakpoints={{
            640: {
              spaceBetween: 16,
            },
            768: {
              spaceBetween: 16,
            },
            1024: {
              spaceBetween: 16,
            },
          }}
        >
          {categories?.slice(Math.ceil(((categories?.length || 0) * 2) / 3)).map((category, index) => {
            const isSelected = selectedCategoryId === category.id
            return (
              <SwiperSlide key={index} className={`!w-fit ${index === categories?.slice(Math.ceil(((categories?.length || 0) * 2) / 3))?.length - 1 ? 'pr-[16px]' : ''}`}>
                <div
                  onClick={() => {
                    onSelectCategory(category.id)
                    setFilterCategorys([])
                  }}
                  className={`rounded-lg cursor-pointer px-3 py-2 md:px-4 md:py-3 shadow-xl whitespace-nowrap transition-all duration-200 ${
                    isSelected ? "bg-[#F78248]" : "bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2 h-auto">
                    <TShirt className={isSelected ? "text-white" : "text-[#F78248]"} size={20} />
                    <h3
                      className={`text-sm md:text-base font-bold line-clamp-1 ${isSelected ? "text-white" : "text-black"}`}
                    >
                      {category.name}
                    </h3>
                    <p className={`text-sm md:text-base ${isSelected ? "text-[#FFFFFF8F]" : "text-[#0000008F]"}`}>
                      ({category.productCount})
                    </p>
                  </div>
                </div>
              </SwiperSlide>
            )
          })}
        </Swiper>
      )}
    </div>
  )
};

export default SwiperCategory;

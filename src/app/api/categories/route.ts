import { CategoryAttributes, CategoryInput, ProductSize } from '@/app/models';
import CategoryRepository from '@/app/repositories/categories.repository';
import ProductRepository from '@/app/repositories/product.repository';
import { withDBInit } from '@/app/utils/connectDb';
import { pick } from 'lodash';
import { NextResponse } from 'next/server';
import { Op } from 'sequelize';

const getCategories = async (req: Request) => {
  try {
    const categoryRepository = new CategoryRepository();
    const productRepository = new ProductRepository();
    const { searchParams } = new URL(req.url);
    const input = Object.fromEntries(searchParams.entries());
    const params: CategoryInput = {
      ...input,
    };

    const [categories, products, failedProducts] = await Promise.all([
      categoryRepository.paginateByCriteria(params),
      productRepository.find({
        where: {
          isActive: true,
        },
      }),
      productRepository.find({
        include: [
          {
            model: ProductSize,
            where: {
              brokenQuantity: {
                [Op.or]: {
                  [Op.gt]: 0,
                  [Op.not]: null,
                },
              },
            },
          },
        ],
      }),
    ]);

    categories.rows.forEach((category) => {
      const totalQuantity = products
        .filter((product) => product.categoryId === category.id)
        .reduce((sum) => sum + 1, 0);
      
      const failedQuantity = failedProducts
        .filter((product) => product.categoryId === category.id)
        .reduce((sum) => sum + 1, 0);

      category.setDataValue('productCount', totalQuantity);
      category.setDataValue('failedProductCount', failedQuantity);
    });

    return NextResponse.json({ ...categories, success: true });
  } catch (error) {
    return NextResponse.json(
      {
        message: (error as Error).message,
        errorData: error,
        success: false,
        error: true,
      },
      { status: 500 }
    );
  }
};

const createCategory = async (req: Request) => {
  try {
    const body = await req.json();
    const input = pick(body, [...CategoryAttributes, 'subCategoriesInfo']) as CategoryInput;
    const subCategoriesInfo = input.subCategoriesInfo;
    if (input?.categoryId) {
      input.level = 1;
    } else {
      input.level = 0;
    }

    const categoryRepository = new CategoryRepository();
    const existingCategory = await categoryRepository.findOne({
      where: { code: input.code },
    });
    if (existingCategory) {
      return NextResponse.json({ message: 'Mã danh mục đã tồn tại', success: false }, { status: 400 });
    }
    const category = await categoryRepository.create(input);
    let createdSubCategories = [];
    if (Array.isArray(subCategoriesInfo) && subCategoriesInfo.length > 0) {
      const subCategories = subCategoriesInfo.map((item) => ({
        ...pick(item, CategoryAttributes),
        categoryId: category.id,
        level: 1,
      }));

      createdSubCategories = await categoryRepository.bulkCreate(subCategories);
      category.setDataValue('children', createdSubCategories);
    }

    return NextResponse.json({ data: category, success: true });
  } catch (error) {
    return NextResponse.json(
      {
        message: (error as Error).message,
        errorData: error,
        success: false,
        error: true,
      },
      { status: 500 }
    );
  }
};

export const GET = withDBInit(getCategories);
export const POST = withDBInit(createCategory);

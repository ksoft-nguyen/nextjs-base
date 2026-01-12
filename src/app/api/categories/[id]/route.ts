import { Category, CategoryAttributes, CategoryInput } from '@/app/models';
import CategoryRepository from '@/app/repositories/categories.repository';
import { BaseProps } from '@/app/types';
import { withDBInit } from '@/app/utils/connectDb';
import { pick } from 'lodash';
import { NextResponse } from 'next/server';

const getCategoryById = async (req: Request, props: BaseProps) => {
  try {
    const categoryRepository = new CategoryRepository();
    const { searchParams } = new URL(req.url);
    const filters = Object.fromEntries(searchParams.entries());
    const { id } = await props.params;

    if (!id) {
      return NextResponse.json({ message: 'Missing category id', success: false }, { status: 400 });
    }

    const category = await categoryRepository.findOneByCriteria(filters, {
      where: { id: id },
    });

    if (!category) {
      return NextResponse.json({ message: 'Category not found', success: false }, { status: 404 });
    }

    return NextResponse.json({ data: category, success: true });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message, errorData: error, success: false, error: true }, { status: 500 });
  }
};

const updateCategory = async (req: Request, props: BaseProps) => {
  try {
    const body = await req.json();
    const updateData = pick(body, [...CategoryAttributes, 'subCategoriesInfo']) as CategoryInput;
    const subCategoriesInfo = updateData.subCategoriesInfo;
    const { id } = await props.params;

    if (!id) {
      return NextResponse.json({ message: 'Missing category id', success: false }, { status: 400 });
    }

    const categoryRepository = new CategoryRepository();
    const existingCategoryCode = await categoryRepository.findOne({
      where: { code: updateData.code },
    });
    if (existingCategoryCode && existingCategoryCode.id !== id) {
      return NextResponse.json({ message: 'Mã danh mục đã tồn tại', success: false }, { status: 400 });
    }
    const existingCategory = await categoryRepository.findOne({
      where: { id },
      include: [
        {
          model: Category,
          as: 'children',
        },
      ],
    });
    if (!existingCategory) {
      return NextResponse.json({ message: 'Category not found', success: false }, { status: 404 });
    }

    const updatedCategory = await existingCategory.update({ ...updateData, updatedAt: new Date() });

    if (Array.isArray(subCategoriesInfo)) {
      const existingSubCategories = existingCategory.children || [];
      const existingMap = new Map(existingSubCategories.map((item) => [item.id, item]));
      const incomingIds = new Set<string>();

      const toCreate = [];
      const toUpdate = [];

      for (const sub of subCategoriesInfo) {
        if (sub?.id && existingMap.has(sub.id)) {
          incomingIds.add(sub.id);
          toUpdate.push({ ...sub, categoryId: id, level: 1 });
        } else {
          toCreate.push({ ...sub, categoryId: id, level: 1 });
        }
      }

      const subCategoryRepo = new CategoryRepository();

      const [createdSubCategories, updatedSubCategories] = await Promise.all([
        toCreate.length > 0 && subCategoryRepo.bulkCreate(toCreate),
        toUpdate.length > 0 &&
          subCategoryRepo.bulkUpdate(toUpdate, {
            updateOnDuplicate: ['name', 'code', 'updatedAt'],
            conflictAttributes: ['id'],
          }),
      ]);

      const deleteIds = existingSubCategories.filter((sub) => !incomingIds.has(sub.id)).map((sub) => sub.id);

      if (deleteIds.length > 0) {
        await subCategoryRepo.delete({ where: { id: deleteIds } });
      }

      updatedCategory.setDataValue('children', [...(createdSubCategories || []), ...(updatedSubCategories || [])]);
    }

    return NextResponse.json({ data: updatedCategory, success: true });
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

const deleteCategory = async (req: Request, props: BaseProps) => {
  try {
    const { id } = await props.params;

    if (!id) {
      return NextResponse.json({ message: 'Missing category id', success: false }, { status: 400 });
    }

    const categoryRepository = new CategoryRepository();
    const affected = await categoryRepository.delete({
      where: { id },
    });

    return NextResponse.json({ deleted: affected, success: true });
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

export const GET = withDBInit(getCategoryById);
export const PUT = withDBInit(updateCategory);
export const DELETE = withDBInit(deleteCategory);

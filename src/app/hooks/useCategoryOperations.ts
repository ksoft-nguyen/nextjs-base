'use client';

import { useCallback, useState } from 'react';
import { CategoryRecord } from '../types/categories';
import { Form, message } from 'antd';
import { QueryParams } from '../types';
import { useUrlParams } from './useUrlParams';
import { CategoryInput } from '../models';
import { useGenerateCodeMutation } from '../services/sequence.service';
import { useRouter } from 'next/navigation';
import { categoryApiService } from '../services/categoryService';

export const useCategoryOperations = () => {
  //State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [categoryEdit, setCategoryEdit] = useState<CategoryRecord | null>(null);
  const [categoryDelete, setCategoryDelete] = useState<CategoryRecord | null>(null);
  const [form] = Form.useForm();
  const route = useRouter();
  const [messageApi, contextHolder] = message.useMessage();
  const [filteredQuery, setFilteredQuery] = useState<QueryParams>({
    level: 0,
    limit: 10,
    page: 1,
    orderBy: 'updatedAt,desc',
  });
  const { addChangeParamToUrl, removeChangeParamFromUrl } = useUrlParams();
  const { data, isLoading, isFetching, refetch } = categoryApiService.useGetAllCategoriesQuery({
    query: filteredQuery,
  });
  const [createCategory, { isLoading: isCreating }] = categoryApiService.useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = categoryApiService.useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: isDeleting }] = categoryApiService.useDeleteCategoryMutation();
  const [generateCode, { isLoading: isGenerating }] = useGenerateCodeMutation();
  // Operations
  const handleToggleStatus = useCallback(
    async (checked: boolean, record: CategoryRecord) => {
      try {
        const data = await updateCategory({
          id: record.id as string,
          code: record.code as string,
          isActive: checked as boolean,
        });
        if (data?.error) {
          throw new Error((data?.error as { message: string })?.message as string);
        }
        await messageApi.success(
          `Danh mục ${record.name} đã được ${checked ? 'kích hoạt' : 'hủy kích hoạt'} thành công`
        );
        addChangeParamToUrl();
      } catch (error) {
        console.error('Error updating Category status:', error);
        messageApi.error(`Không thể cập nhật trạng thái Danh mục ${record.name}. Vui lòng thử lại sau.`);
      }
    },
    [updateCategory, addChangeParamToUrl]
  );
  const handleEdit = useCallback(
    (record: CategoryRecord): void => {
      setCategoryEdit(record);
      form.setFieldsValue({
        code: record.code,
        name: record.name,
        isActive: record.isActive,
        description: record.description,
      });
    },
    [form]
  );
  const handleDelete = useCallback((record: CategoryRecord): void => {
    setCategoryDelete(record);
    setIsDeleteModalOpen(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!categoryDelete) return;

    try {
      const data = await deleteCategory(categoryDelete.id as string);
      if (data?.error) {
        throw new Error(
          (
            data?.error as {
              data: {
                message: string;
              };
            }
          )?.data?.message
        );
      }
      await messageApi.success(`Danh mục ${categoryDelete.name} được xóa thành công`);
      removeChangeParamFromUrl();
      setIsDeleteModalOpen(false);
      setCategoryDelete(null);
    } catch (error) {
      console.error('Error deleting category:', error);
      messageApi.error(`Xoá danh mục ${categoryDelete.name} thất bại. Vui lòng thử lại sau.`);
    }
  }, [categoryDelete, deleteCategory, removeChangeParamFromUrl]);
  const cancelDelete = useCallback(() => {
    setIsDeleteModalOpen(false);
    setCategoryDelete(null);
  }, []);

  const handleCopy = useCallback(
    (record: CategoryRecord): void => {
      setCategoryEdit(null);
      form.setFieldsValue({
        ...record,
        name: `${record.name} (Bản sao)`,
        code: '',
      });
      setIsModalOpen(true);
    },
    [form]
  );

  const handleAddNew = useCallback((): void => {
    setCategoryEdit(null);
    form.resetFields();
    setIsModalOpen(true);
  }, [form]);

  const handleCancel = useCallback((): void => {
    setIsModalOpen(false);
    setCategoryEdit(null);
    form.resetFields();
  }, [form]);

  const handleSubmit = useCallback(
    async (
      values: CategoryInput & {
        subCategoriesInfo?: CategoryInput[];
      }
    ): Promise<void> => {
      try {
        if (categoryEdit) {
          const data = await updateCategory({
            id: categoryEdit.id as string,
            ...values,
          } as CategoryInput);
          if (data?.error) {
            throw new Error(
              (
                data?.error as {
                  data: {
                    message: string;
                  };
                }
              )?.data?.message
            );
          }
          await messageApi.success(`Danh mục ${values.name} đã được cập nhật thành công`);
          route.push('/management/category?newChange=true');
        } else {
          const data = await createCategory({
            ...values,
          });
          if (data?.error) {
            throw new Error(
              (
                data?.error as {
                  data: {
                    message: string;
                  };
                }
              )?.data?.message
            );
          }
          await messageApi.success(`Danh mục ${values.name} đã được thêm thành công`);
          route.push('/management/category?newChange=true');
        }

        setIsModalOpen(false);
        form.resetFields();
      } catch (error) {
        console.error('Error submitting category:', error);
        messageApi.error(
          error
            ? `${(error as Error).message}. Không thể lưu danh mục.`
            : 'Không thể lưu khách hàng. Vui lòng thử lại sau.',
          4
        );
      }
    },
    [categoryEdit, form, updateCategory, route, createCategory]
  );
  const handlePagination = useCallback((query: QueryParams) => {
    setFilteredQuery({
      ...query,
      orderBy: query?.orderBy || 'updatedAt,desc',
    });
  }, []);
  // Generate new category code
  const generateNewCode = useCallback(async (): Promise<string> => {
    try {
      const response = await generateCode({ code: 'DM' }).unwrap();
      return response || `DM${Date.now().toString().slice(-4)}`;
    } catch (error) {
      console.error('Error generating code:', error);
      return `DM${Date.now().toString().slice(-4)}`;
    }
  }, [generateCode]);
  const isSubmitting = isCreating || isUpdating || isDeleting || isLoading || isGenerating || isFetching;
  return {
    isLoading: isSubmitting,
    isFetching,
    refetch,
    data,

    // State
    isModalOpen,
    isDeleteModalOpen,
    categoryEdit,
    categoryDelete,
    form,
    contextHolder,

    // Operations
    generateNewCode,
    handleToggleStatus,
    handleEdit,
    handleDelete,
    confirmDelete,
    cancelDelete,
    handleCopy,
    handleAddNew,
    handleCancel,
    handleSubmit,
    handlePagination,
  };
};

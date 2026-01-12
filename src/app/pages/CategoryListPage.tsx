'use client';
import React, { Key, useState } from 'react';
import { AddCategoryModal, ButtonCommon, ColumnSelector, TableCommon } from '../components';
import { Plus } from '@phosphor-icons/react';
import { ColumnsType } from 'antd/es/table';
import { Columns } from '../types';
import { getFilePath, getFilteredColumns } from '../utils';
import { CategoryRecord } from '../types/categories';
import { useCategoryOperations } from '../hooks/useCategoryOperations';
import { useRouter } from 'next/navigation';
import { Image } from 'antd';
import { logo } from '../utils/importFile';
const limit = 10;
const CategoryListPage: React.FC = () => {
  const route = useRouter();
  const {
    data,
    isLoading,
    handleToggleStatus,
    handleDelete,
    handleCopy,
    isModalOpen,
    handleSubmit,
    generateNewCode,
    handleCancel,
    categoryEdit,
    form,
    handlePagination,
    handleEdit,
    contextHolder,
  } = useCategoryOperations();
  const categoryColumns: ColumnsType<CategoryRecord> = [
    {
      title: 'MÃ DANH MỤC',
      dataIndex: 'code',
      key: 'code',
      filterSearch: true,
      sorter: (a: CategoryRecord, b: CategoryRecord) => (a.code || '').localeCompare(b.code || ''),
      showSorterTooltip: false,
    },
    {
      title: 'TÊN DANH MỤC',
      dataIndex: 'name',
      key: 'name',
      filterSearch: true,
      sorter: (a: CategoryRecord, b: CategoryRecord) => (a.name || '').localeCompare(b.name || ''),
      showSorterTooltip: false,
    },
    {
      title: 'HÌNH ẢNH',
      dataIndex: 'filePath',
      key: 'filePath',
      render: (text: string) => (
        <Image
          src={text ? getFilePath() + '/' + text : logo.src}
          alt='Category'
          className='object-cover rounded-md'
          style={{ width: 64, height: 64 }}
        />
      ),
    },
    {
      title: 'TRẠNG THÁI',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 200,
      showSorterTooltip: false,
      filterSearch: true,
      sorter: (a: CategoryRecord, b: CategoryRecord) => (a.isActive ? 1 : 0) - (b.isActive ? 1 : 0),
      filters: [
        { text: 'Kích hoạt', value: true },
        { text: 'Chưa kích hoạt', value: false },
      ],
    },
    {
      title: 'MÔ TẢ',
      dataIndex: 'description',
      key: 'description',
      filterSearch: true,
      sorter: (a: CategoryRecord, b: CategoryRecord) => (a.description || '').localeCompare(b.description || ''),
      showSorterTooltip: false,
    },
  ];
  const categoryColumnsCheck: Columns[] = categoryColumns.map((column) => ({
    key: column.key as string,
    title: column.title as string,
  }));

  const [checkedList, setCheckedList] = useState<(Key | undefined)[]>(categoryColumns.map((column) => column.key));
  const handleEditCategory = (record: CategoryRecord) => {
    handleEdit(record);
    route.push(`/management/category/edit/${record.id}`);
  };
  // Wrap handlers to show loading state during operations
  const wrappedHandlers = {
    handleToggleStatus: async (checked: boolean, record: CategoryRecord) => {
      try {
        await handleToggleStatus(checked, record);
      } catch (error) {
        console.error('Error updating status:', error);
      }
    },

    handleDelete: (record: CategoryRecord) => {
      try {
        handleDelete(record);
      } catch (error) {
        console.error('Error deleting record:', error);
      }
    },
  };
  return (
    <>
      {contextHolder}
      <AddCategoryModal
        isOpen={isModalOpen}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
        onGenerate={generateNewCode}
        isLoading={isLoading}
        editingCategory={categoryEdit}
        form={form}
      />
      <div className='flex flex-col h-full relative'>
        {/* Header */}
        <div className='w-full bg-white border-b border-gray-200'>
          <div className='flex justify-between items-center px-6 py-4 flex-wrap sm:px-2 '>
            <h1 className='text-xl font-bold text-[var(--textBlack100)] sm:mb-2'>DANH SÁCH DANH MỤC</h1>

            <div className='flex items-center gap-3'>
              <ColumnSelector
                allColumns={categoryColumnsCheck}
                selectedColumns={checkedList}
                onChange={(selected) => setCheckedList(selected)}
              />
              <ButtonCommon
                icon={<Plus size={20} />}
                color='primary'
                as='a'
                href='/management/category/create'
                onClick={() => {
                  route.push('/management/category/create');
                }}
                size='xs'
                radius='rounded'
              >
                Thêm danh mục mới
              </ButtonCommon>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className='flex-grow bg-white'>
          <TableCommon<CategoryRecord>
            columns={getFilteredColumns(categoryColumns, checkedList)}
            dataSource={data?.rows || []}
            defaultPageSize={limit}
            editLink='/management/category/edit/'
            onEdit={handleEditCategory}
            onCopy={handleCopy}
            searchable={true}
            tableProps={{
              scroll: { x: 'max-content' },
              size: 'large',
              loading: isLoading,
              style: {
                minHeight: `calc(100vh - 275px)`,
                display: 'flex',
                flexDirection: 'column',
                padding: '0',
              },
            }}
            count={data?.count}
            onPaginationChange={handlePagination}
            handleToggleStatus={wrappedHandlers.handleToggleStatus}
          />
        </div>
      </div>
    </>
  );
};

export default CategoryListPage;

'use client';
import React, { useState, useEffect, useCallback, ReactNode } from 'react';
import { Table, Button, Space, Tooltip, Tag, Progress, Divider, Radio } from 'antd';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import {
  Status,
  type TableCommonProps,
  type StatusRecord,
  type CategoryRecord,
  type VersionRecord,
  type StockRecord,
  type ExtendedColumnType,
} from '@/app/types/table';
import { Copy, Eye, Funnel, MagnifyingGlass, PencilSimple, TrashSimple } from '@phosphor-icons/react';
import IconSort from '../Icon/IconSort';
import type { FilterDropdownProps, SortOrder } from 'antd/es/table/interface';
import { InputCommon } from '../Input/InputCommon';
import { ButtonCommon } from '../Button/ButtonCommon';
import Highlighter from 'react-highlight-words';
import { useSearchParams } from 'next/navigation';
import SelectComponent from '../Select/SelectComponent';
import Pagination from '../Pagination/PaginationCommon';
import { BaseRecord } from '@/app/types';
import { CustomerWithBaseUser, CustomerWithRelations } from '@/app/types/customer';
import { BaseUser } from '@/app/types/baseUser';
import { Order } from '@/app/types/order';
import Link from 'next/link';
import MemberRankBadge from '../Badge/MembershipTierBadge';
import { MemberRank, Product } from '@/app/models';
import { MemberRankType } from '@/app/types/memberRank';
import { SwitchCommon } from '../..';

// Type guards for better type safety
const hasStatusProperty = (record: BaseRecord<unknown>): record is BaseRecord<unknown> & StatusRecord => {
  return 'status' in record || 'status.name' in record;
};

const hasCategoryProperty = (record: BaseRecord<unknown>): record is BaseRecord<unknown> & CategoryRecord => {
  return 'category' in record || 'category.name' in record;
};

const hasVersionProperty = (record: BaseRecord<unknown>): record is BaseRecord<unknown> & VersionRecord => {
  return 'version' in record;
};

const hasStockProperty = (record: BaseRecord<unknown>): record is BaseRecord<unknown> & StockRecord => {
  return 'stock' in record;
};

// Utility function to safely get nested property
// const getNestedProperty = <T extends BaseRecord>(record: T, path: string): unknown => {
//   if (path.includes(".")) {
//     const [parent, child] = path.split(".")
//     const parentValue = record[parent]
//     if (parentValue && typeof parentValue === "object" && child in parentValue) {
//       return (parentValue as Record<string, unknown>)[child]
//     }
//   }
//   return record[path]
// }

// Utility function to get status value safely
const getStatusValue = (record: BaseRecord<unknown>): string | undefined => {
  if (hasStatusProperty(record)) {
    const statusName = record['status.name'];
    const status = record.status;
    return statusName || status;
  }
  return undefined;
};

// Utility function to get category value safely
const getCategoryValue = (record: BaseRecord<unknown>): string | undefined => {
  if (hasCategoryProperty(record)) {
    const categoryName = record['category.name'];
    const category = record.category;
    return categoryName || category;
  }
  return undefined;
};

// Type guard to check if column has extended properties
const isExtendedColumn = <T extends BaseRecord<unknown>>(
  col: ColumnType<T>
): col is ColumnType<T> & ExtendedColumnType<T> => {
  return typeof col === 'object' && col !== null;
};

const TableCommon = <T extends BaseRecord<unknown>>({
  columns,
  dataSource,
  searchable = true,
  actions = { edit: true, delete: true, copy: true, view: true },
  onEdit,
  onView,
  onDelete,
  onCopy,
  defaultPageSize = 10,
  pageSizeOptions = ['5', '10', '20', '50', '100'],
  tableProps,
  count,
  onPaginationChange,
  handleToggleStatus,
  editLink,
  viewLink,
}: TableCommonProps<T>): React.ReactElement => {
  const params = useSearchParams();

  // State for search filters
  const [searchText, setSearchText] = useState<Record<string, string | string[]>>({});
  const [searchedColumn, setSearchedColumn] = useState('');
  const [filteredData, setFilteredData] = useState<Record<string, string | string[]>>();
  const [data, setData] = useState<T[]>(dataSource);
  const [pagination, setPagination] = useState({
    current: 1,
    limit: defaultPageSize,
  });

  const checkBoxRef = React.useRef<HTMLDivElement>(null);

  // Update filteredData when dataSource changes
  useEffect(() => {
    setData(dataSource);
  }, [dataSource]);

  // Apply search filters
  useEffect(() => {
    setPagination((prev) => ({ ...prev, current: 1 }));
    setFilteredData(searchText);
  }, [searchText]);

  const getPaginatedData = useCallback(() => {
    if (onPaginationChange) {
      return onPaginationChange({
        page: pagination.current,
        limit: pagination.limit,
        ...filteredData,
      });
    }
    return [];
  }, [filteredData, onPaginationChange, pagination]);

  useEffect(() => {
    getPaginatedData();
  }, [pagination]);
  // Handle pagination change
  const handlePaginationChange = (page: number, pageSize?: number) => {
    setPagination({
      current: page,
      limit: pageSize || pagination.limit,
    });
  };

  // Handle page size change
  const handlePageSizeChange = (current: number, size: number) => {
    setPagination({
      current,
      limit: size,
    });
  };

  // Handle search input change

  const handleSearch = (columnKey: string, value: string | string[]): void => {
    const valueArray = Array.isArray(value) && value?.length > 1 ? value : Array.isArray(value) ? value[0] : value;
    setSearchText((prev) => {
      const prevSearchBy = Array.isArray(prev.searchBy) ? prev.searchBy : [];

      let newSearchBy: string[] = prevSearchBy;

      // Tạo searchKey
      const searchKey = valueArray && Array.isArray(valueArray) ? valueArray.join(',') : String(valueArray || '');

      // Nếu searchKey hợp lệ → thêm columnKey nếu chưa có
      if (searchKey) {
        if (!newSearchBy.includes(columnKey)) {
          newSearchBy = [...newSearchBy, columnKey];
        }

        return {
          ...prev,
          searchKey,
          searchBy: newSearchBy,
        };
      }

      // Nếu searchKey không hợp lệ → xoá columnKey khỏi searchBy
      newSearchBy = newSearchBy.filter((key) => key !== columnKey);

      const updated: Record<string, string | string[]> = {
        ...prev,
        searchBy: newSearchBy,
      };

      // Nếu searchBy rỗng → xoá luôn cả searchBy và searchKey
      if (newSearchBy.length === 0) {
        delete updated.searchBy;
        delete updated.searchKey;
      }

      return updated;
    });
    setSearchedColumn(columnKey);
  };

  const handleReset = (clearFilters: () => void, columnKey: string, confirm?: FilterDropdownProps['confirm']) => {
    const newSearchText = { ...searchText };
    // Xoá key cụ thể (ví dụ: newSearchText['code'])
    delete newSearchText[columnKey];
    // Nếu có searchBy là mảng → lọc bỏ columnKey
    if (Array.isArray(newSearchText.searchBy)) {
      newSearchText.searchBy = newSearchText.searchBy.filter((key) => key !== columnKey);
      // Nếu searchBy rỗng sau khi lọc → xoá luôn searchKey và searchBy
      if (newSearchText.searchBy.length === 0) {
        delete newSearchText.searchBy;
        delete newSearchText.searchKey;
      }
    }
    setSearchText(newSearchText);
    clearFilters();
    if (confirm) {
      confirm();
    }
  };

  const colorTag = (statusKey: keyof typeof Status) => {
    const statusEnum = Status[statusKey];

    const DANG_THUE = [Status.DANG_THUE || Status.DA_TRA_HANG].includes(statusEnum);
    const DA_MUA = statusEnum === Status.DA_MUA;
    const DA_DAT_COC = statusEnum === Status.DA_DAT_COC;
    const BO_COC = statusEnum === Status.BO_COC;

    const getStatusColor = (): string => {
      return 'var(--textWhite)';
    };

    const getStatusBgColor = (): string => {
      if (DANG_THUE) return 'var(--sematicSuccessColor500)';
      if (DA_MUA) return 'var(--secondaryColor500)';
      if (DA_DAT_COC) return 'var(--primaryColor500)';
      if (BO_COC) return 'var(--sematicErrorColor500)';
      return '';
    };

    return {
      statusEnum,
      getStatusColor,
      getStatusBgColor,
    };
  };
  // Status rendering utilities
  const getStatusDisplay = (record: T): React.ReactNode => {
    const statusValue = getStatusValue(record);
    if (!statusValue) return null;

    const statusKey = statusValue.toString().toUpperCase() as keyof typeof Status;
    const { statusEnum, getStatusColor, getStatusBgColor } = colorTag(statusKey);

    return (
      <Tag
        style={{
          color: getStatusColor(),
          backgroundColor: getStatusBgColor(),
          border: 'none',
          borderRadius: '9999px',
          fontSize: '14px',
          lineHeight: '32px',
          padding: '0 12px',
        }}
      >
        {statusEnum || statusValue}
      </Tag>
    );
  };

  // Check if status allows editing
  const isStatusEditable = (record: T): boolean => {
    const statusValue = getStatusValue(record);
    if (!statusValue) return true;

    const restrictedStatuses = ['WAIT_CONFIRM', 'PAYMENT_DEFERRENCE', 'PAID', 'WAIT_PAYMENT'];
    return !restrictedStatuses.includes(statusValue.toString());
  };

  // Add search inputs to columns
  const getColumns = (): ColumnsType<T> => {
    let newColumns = [...columns];

    if (searchable) {
      newColumns = newColumns.map((col) => {
        if ('dataIndex' in col && col.dataIndex) {
          const dataIndex = String(col.dataIndex);

          return {
            ...col,
            title: (): React.ReactNode => (
              <div className='flex items-center gap-2'>
                {col.title && <span className='font-bold'>{String(col.title)}</span>}
              </div>
            ),
            filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters, close }) => (
              <div className='p-2 !flex !flex-col'>
                <div>
                  {col.filters ? (
                    <div>
                      <Radio.Group
                        ref={checkBoxRef}
                        options={(col.filters || []).map((filter) => ({
                          label: String(filter.text),
                          value: typeof filter.value === 'string' ? filter.value : Number(filter.value),
                        }))}
                        onChange={(e) => {
                          const selectedValue = e.target.value;
                          handleSearch(dataIndex, [String(selectedValue)]); // Still pass as array if your handleSearch expects it
                          setSelectedKeys([String(selectedValue)]);
                        }}
                        className='!flex !flex-col gap-2'
                      />
                    </div>
                  ) : (
                    <InputCommon
                      placeholder={`Tìm kiếm ${String(col.title || '').toLowerCase()}`}
                      value={selectedKeys?.length > 1 ? selectedKeys.join(', ') : String(selectedKeys[0] || '')}
                      defaultValue={searchText[dataIndex]}
                      onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
                      className='w-full'
                      onPressEnter={() => {
                        // Handle enter press if needed
                      }}
                      prefix={<MagnifyingGlass size={16} />}
                    />
                  )}
                </div>
                <Divider style={{ margin: '8px 0' }} />
                <Space>
                  <ButtonCommon
                    color='primary'
                    onClick={() => handleSearch(dataIndex, selectedKeys as string[])}
                    size='xxs'
                    style={{ width: 90 }}
                    radius='rounded'
                  >
                    Tìm kiếm
                  </ButtonCommon>
                  {!['status', 'status.id', 'category', 'category.name'].includes(dataIndex) && !col.filters && (
                    <ButtonCommon
                      color='outline'
                      onClick={() => clearFilters && handleReset(clearFilters, dataIndex, confirm)}
                      size='xxs'
                      radius='rounded'
                      style={{ width: 90 }}
                    >
                      Xoá
                    </ButtonCommon>
                  )}
                  <ButtonCommon
                    color='outline'
                    onClick={() => close && close()}
                    size='xxs'
                    radius='rounded'
                    style={{ width: 90 }}
                  >
                    Đóng
                  </ButtonCommon>
                </Space>
              </div>
            ),
            filterIcon: (): React.ReactNode => <>{isExtendedColumn(col) && col.filterSearch && <Funnel size={18} />}</>,
            sortIcon: (props: { sortOrder: SortOrder }) => {
              return <IconSort props={props} />;
            },
            render: (text: unknown, record: T, index: number): React.ReactNode => {
              const columnKey = col.key as string;

              // Handle different column types
              if (columnKey === 'status' || columnKey === 'status.name') {
                return getStatusDisplay(record);
              }

              if (columnKey === 'process') {
                const stockValue = hasStockProperty(record) ? Number(record.stock || 0) : 0;
                return (
                  <Progress
                    percent={stockValue}
                    showInfo={false}
                    strokeColor={stockValue < 50 ? 'var(--sematicErrorColor500)' : 'var(--sematicSuccessColor500)'}
                    size='small'
                  />
                );
              }

              if (columnKey === 'category' || columnKey === 'category.name' || columnKey === 'Category.name') {
                return <>{getCategoryValue(record)}</>;
              }

              if (columnKey === 'version') {
                if (hasVersionProperty(record)) {
                  const isDisabled = isExtendedColumn(col) ? col.disable : false;
                  return (
                    <SelectComponent
                      disabled={isDisabled ? true : false}
                      data={(record.dataSelect || []).map((item) => ({
                        value: item.value,
                        label: item.label,
                      }))}
                      placeholder='Tìm kiếm version'
                      value={{
                        value: String(record.version || ''),
                        label: `Ver ${String(record.version || '')}`,
                      }}
                    />
                  );
                }
                return null;
              }
              if (columnKey === 'isActive') {
                const newRecord = record as unknown as Product;
                return (
                  <>
                    {handleToggleStatus ? (
                      <>
                        <SwitchCommon
                          label={newRecord?.isActive ? 'Kích hoạt' : 'Chưa kích hoạt'}
                          isActive={newRecord?.isActive}
                          record={record}
                          onToggle={handleToggleStatus}
                        />
                      </>
                    ) : (
                      <>
                        <p
                          className={`text-white flex items-center justify-center rounded-3xl max-w-fit px-3 h-8  ${
                            newRecord?.isActive ? 'bg-[var(--sematicSuccessColor500)]' : 'bg-[var(--textBlack56)]'
                          }`}
                        >
                          {newRecord?.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                        </p>
                      </>
                    )}
                  </>
                );
              }
              if (columnKey.includes('BaseUser')) {
                const field = columnKey.split('.')[1] as unknown as keyof BaseUser;
                const recordNew = record as unknown as CustomerWithBaseUser;
                if (field) {
                  return (
                    <>
                      <>{recordNew?.BaseUser?.[field] || '---'}</>
                    </>
                  );
                }
              }
              if (columnKey.includes('MemberRank')) {
                const field = columnKey.split('.')[1] as unknown as keyof MemberRank;
                const recordNew = record as unknown as CustomerWithRelations;
                if (field === 'key') {
                  return (
                    <>
                      {recordNew?.MemberRank?.name ? (
                        <>
                          <MemberRankBadge
                            color={recordNew?.MemberRank?.color || ''}
                            type={(recordNew?.MemberRank?.key as MemberRankType) || MemberRankType.GOLD}
                            name={recordNew?.MemberRank?.name || 'Member Ship'}
                          />
                        </>
                      ) : (
                        <>---</>
                      )}
                    </>
                  );
                }
              }
              if (columnKey.includes('remainOrders')) {
                const field = columnKey.split('.')[1] as unknown as keyof Order;
                const recordNew = record as unknown as CustomerWithRelations;
                if (field === 'code') {
                  if (recordNew?.remainOrders?.length === 0) {
                    return <>---</>;
                  }
                  return (
                    <>
                      <span>
                        <Link
                          href={
                            recordNew?.remainOrders?.[0]?.id
                              ? `/management/list-order/return?orderId=${recordNew?.remainOrders?.[0]?.id}`
                              : ''
                          }
                          style={{ textDecoration: 'underline' }}
                        >
                          {recordNew?.remainOrders?.[0]?.[field] || ''}
                        </Link>{' '}
                        {recordNew?.totalOrders && <p>+{recordNew?.totalOrders ? recordNew?.totalOrders - 1 : 0}</p>}
                      </span>
                    </>
                  );
                }
                if (field === 'statusId') {
                  if (!recordNew?.orderStatus) {
                    return <>---</>;
                  }
                  const { getStatusColor, getStatusBgColor } = colorTag(
                    (recordNew?.orderStatus as keyof typeof Status) || ''
                  );
                  return (
                    <>
                      <Tag
                        style={{
                          color: getStatusColor(),
                          backgroundColor: getStatusBgColor(),
                          border: 'none',
                          borderRadius: '9999px',
                          fontSize: '14px',
                          lineHeight: '32px',
                          padding: '0 12px',
                        }}
                      >
                        {Status[recordNew?.orderStatus as keyof typeof Status] || '-'}
                      </Tag>
                    </>
                  );
                }
              }
              // Default rendering with search highlighting
              if (searchedColumn === dataIndex) {
                return (
                  <Highlighter
                    highlightStyle={{
                      backgroundColor: 'var(--highlightColor)',
                      padding: 0,
                    }}
                    searchWords={[String(searchText[dataIndex]) || '']}
                    autoEscape
                    textToHighlight={React.isValidElement(text) ? '' : String(text || '')}
                  />
                );
              }

              if (col.render) {
                return col.render(text, record, index) as ReactNode;
              }

              return <>{String(text || '')}</>;
            },
          };
        }
        return col;
      });
    }

    // Add actions column if needed
    if (actions && (actions.edit || actions.delete || actions.copy)) {
      newColumns.push({
        title: 'ACTIONS',
        key: 'Actions',
        fixed: 'right',
        width: 120,
        className: 'actions-custom-column',
        render: (_: unknown, record: T, index: number): React.ReactNode => {
          const isEditable = isStatusEditable(record);

          return (
            <Space
              size='small'
              className={`w-full flex justify-center items-center h-full ${
                params.get('newChange') && index === 0
                  ? 'bg-[var(--primaryColor50)]'
                  : index % 2 !== 0
                  ? 'bg-[var(--textBlack2)]'
                  : ''
              }`}
            >
              {actions.edit && onEdit && (
                <>
                  {editLink ? (
                    <Link href={`${editLink}${record.id}`}>
                      <Tooltip title={isEditable ? 'Chỉnh sửa' : 'Xem'}>
                        <Button
                          icon={isEditable ? <PencilSimple size={18} /> : <Eye size={18} />}
                          type='text'
                          onClick={(e) => {
                            e.preventDefault();
                            if (isEditable) {
                              onEdit(record);
                            } else if (onView) {
                              onView(record);
                            }
                          }}
                        />
                      </Tooltip>
                    </Link>
                  ) : (
                    <Tooltip title={isEditable ? 'Chỉnh sửa' : 'Xem'}>
                      <Button
                        icon={isEditable ? <PencilSimple size={18} /> : <Eye size={18} />}
                        type='text'
                        onClick={() => {
                          if (isEditable) {
                            onEdit(record);
                          } else if (onView) {
                            onView(record);
                          }
                        }}
                      />
                    </Tooltip>
                  )}
                </>
              )}
              {actions.copy && onCopy && (
                <Tooltip title='Tạo bản sao'>
                  <Button icon={<Copy size={18} />} type='text' onClick={() => onCopy(record)} />
                </Tooltip>
              )}
              {actions.view && onView && (
                <>
                  {viewLink ? (
                    <Link href={`${viewLink}${record.id}`}>
                      <Tooltip title='Xem'>
                        <Button icon={<Eye size={18} />} type='text' onClick={() => onView(record)} />
                      </Tooltip>
                    </Link>
                  ) : (
                    <Tooltip title='Xem'>
                      <Button icon={<Eye size={18} />} type='text' onClick={() => onView(record)} />
                    </Tooltip>
                  )}
                </>
              )}
              {actions.delete && onDelete && (
                <Tooltip title='Xoá'>
                  <Button
                    icon={<TrashSimple size={18} />}
                    disabled={!isEditable}
                    type='text'
                    onClick={() => onDelete(record)}
                  />
                </Tooltip>
              )}
            </Space>
          );
        },
      });
    }

    return newColumns;
  };

  return (
    <div className='table-container'>
      <Table
        columns={getColumns()}
        dataSource={data}
        rowKey={(record: T): string => {
          const recordId =
            (record as unknown as BaseRecord<unknown> & { id: string })?.id ||
            (record as unknown as { key: string })?.key;
          if (typeof recordId === 'string' || typeof recordId === 'number') {
            return String(recordId);
          }
          return JSON.stringify(record);
        }}
        pagination={false}
        className='w-full px-[24px]'
        rowClassName={(record: T, index: number): string =>
          params.get('newChange') && index === 0
            ? 'bg-[var(--primaryColor50)] new-change-row'
            : index % 2 !== 0
            ? 'bg-[var(--textBlack2)]'
            : ''
        }
        {...tableProps}
      />
      <Pagination
        current={pagination.current}
        pageSize={pagination.limit}
        total={count || 0}
        pageSizeOptions={pageSizeOptions}
        onChange={handlePaginationChange}
        onPageSizeChange={handlePageSizeChange}
        className='border-t border-gray-200'
      />
    </div>
  );
};

export default TableCommon;

import { FormInstance } from "antd";
import { ColumnsType, TableProps } from "antd/es/table";
import { Key, ReactNode } from "react";
import { Attributes, GroupOption, Includeable, Model, OrderItem, IncludeOptions as SqIncludeOptions, WhereOptions } from "sequelize";
import { OrderWithRelations } from "./order";
import { OrderItemWithRelations } from "./orderItem";
import { Dayjs } from "dayjs";
import { PaymentMethods } from "./payment";
export type ChildrenProps = {
  children: ReactNode;
};
export type Loading = 'idle' | 'pending' | 'succeeded' | 'failed';

export type SearchParams = { search: string; page: string; limit: string; include?: string };

export type IncludeOptions = {
  [key: string]: (required?: boolean, options?: SqIncludeOptions) => Promise<SqIncludeOptions> | SqIncludeOptions;
};
export type BaseRecord<T> = { id?: string } & Record<keyof T, string | number | boolean | null | undefined | React.ReactNode | Date>;
export type CriteriaOptions<M extends Model> = {
  where?: WhereOptions<Attributes<M>>;
  include?: { [key: string]: Includeable };
  group?: GroupOption;
  order?: OrderItem[];
  distinct?: boolean;
};
export type StepFunctionModel<M extends Model> = {
  original: null | M;
  updated: M;
};
export enum MethodReceive {
  STORE = "STORE",
  DELIVERY = "DELIVERY"
}
export enum Status {
  ACTIVE = 'Đang hoạt động',
  DRAFT = 'Bản nháp',
  INACTIVE = 'Ngừng hoạt động',
  PAID = 'Đơn đã thanh toán',
  DRAFT_PAYMENT = 'Đơn nháp',
  PAYMENT_DEFERRENCE = 'Thanh toán sau',
  WAIT_PAYMENT = 'Đơn đợi thanh toán',
  WAIT_CONFIRM = 'Đơn đợi xác nhận',
}
export interface PropsPassRequirement {
  email: string;
  isPasswordDuplicate: boolean;
  form: FormInstance;
}
export interface CommonSliderProps {
  title?: string;
  value?: number[];
  onChange: (value: number[]) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  width?: string;
  show?: boolean
}
export interface PaginationProps {
  current: number;
  total: number;
  pageSize: number;
  pageSizeOptions?: string[];
  onChange?: (page: number, pageSize?: number) => void;
  onPageSizeChange?: (current: number, size: number) => void;
  showTotal?: boolean;
  totalTextFormat?: (current: number, pageSize: number, total: number) => string;
  showSizeChanger?: boolean;
  pageSizeText?: string;
  maxVisiblePages?: number;
  className?: string;
}
export interface SelectOption extends BaseRecord<unknown> {
  value: string | number;
  label: string;
}
export interface ActionsConfig {
  edit?: boolean;
  delete?: boolean;
  copy?: boolean;
}
export type QueryParams = {
  search?: string;
  page?: string | number;
  limit?: string | number | 'unlimited';
  include?: string;
  orderBy?: string;
  subQuery?: boolean;
  filter?: string;
  sort?: string;
  startDate?: string;
  endDate?: string;
  // Search parameters
  searchKey?: string | number;
  searchBy?: string | string[];

  // Any other dynamic parameters
  [key: string]: string | number | boolean | string[] | Date | undefined;
};
export interface TableCommonProps<T extends BaseRecord<unknown>> {
  columns: ColumnsType<T>;
  dataSource: T[];
  searchable?: boolean;
  actions?: ActionsConfig;
  onEdit?: (record: T) => void;
  onView?: (record: T) => void;
  onDelete?: (record: T) => void;
  onCopy?: (record: T) => void;
  defaultPageSize?: number;
  pageSizeOptions?: string[];
  tableProps?: Omit<TableProps<T>, 'columns' | 'dataSource' | 'pagination' | 'onChange'>;
  count?: number;
  onPaginationChange: (query: QueryParams) => void;
}
export interface CollapseCommonProps {
  title?: string;
  defaultActive?: boolean;
  positionIcon?: 'start' | 'end';
  collapseKey: string | number;
  children: React.ReactNode;
  className?: string;
  size?: 'md' | 'xl' | 'sm';
  hideExpandIcon?: boolean;
  disableCollapse?: boolean;
}
export interface OrderFilterValues {
  customerName?: string;
  customerAddress?: string;
  customerPhone?: string;
  code?: string;
  rentalStartDate?: Date | null;
  createdAt?: Date | null;
  statusId?: string;
  priceRange?: [number, number];
  staffId?: string;
}
export interface ProcessedFilterValues {
  customerId?: string;
  code?: string;
  rentalStartDate?: string | Dayjs;
  createdAt?: string | Dayjs;
  statusId?: string;
  staffId?: string;
  priceRange?: [number, number];
  description?: string;
  'total[gte]'?: number;
  'total[lte]'?: number;
  customerAddress?: string;
}

export interface OrderFilterProps {
  initialFilter?: OrderFilterValues;
  onApplyFilter: (filter: OrderFilterValues) => void;
  onClearFilter: () => void;
  isManagement?: boolean;
  isLargeScreen?: boolean;

}

export interface TabOption {
  key: string;
  label: string;
  icon?: React.ReactNode;
  path: string;
}
export interface OrderListLayoutProps {
  // Data
  orders: OrderWithRelations[];
  filterValues: OrderFilterValues;

  // Display options
  tabOptions?: TabOption[];
  isManagement?: boolean;
  tabOptionsType?: TabOption[];
  // Infinite scroll props
  hasMore?: boolean;
  isLoading?: boolean;
  isFetching?: boolean;
  isUpdatingStatus?: boolean;
  // Event handlers
  onSearch?: (value: string) => void;
  onScanBarcode?: () => void;
  onApplyFilter: (values: OrderFilterValues) => void;
  onClearFilter: () => void;
  onDetail: (orderId: string) => void;
  onRemind?: (orderId: string) => void;
  onReturnConfirm?: (orderId: string) => void;
  onCancelDepoisit?: (orderId: string) => void;
  onReceiveAndPay?: (orderId: string) => void;
  onLoadMore?: () => void;
}
export interface Columns {
  key: string;
  title: string;
}

export interface ColumnSelectorProps {
  allColumns: Columns[];
  selectedColumns: (Key | undefined)[] | undefined;
  onChange: (selected: string[]) => void;
  className?: string;
  placeholder?: string;
  buttonText?: string;
}

export const TAG_TYPES = {
  Category: 'Category',
  Customer: 'Customer',
  Sequelize: 'Sequelize',
  Province: 'Province',
  District: 'District',
  Ward: 'Ward',
  // Add more as needed
} as const;

export interface ImageResponsive {
  id?: string;
  imageId: string;
  order: number;
  productVersionId?: string;
  image: ImagePayload[];
}
export interface ImagePayload {
  id?: string;
  filePath: string;
  name: string;
  isDefault?: boolean;
  url?: string;
  width?: string;
  height?: string;
  order?: number;
}
export interface ToolbarProps {
  isActive?: boolean;
  isEdit?: boolean;
  isCopy?: boolean;
  isLoading: boolean;
  onInactive?: () => void;
  onCancel?: () => void;
  onPublish: () => void;
  onActive?: (isActive: boolean) => void;

  isView?: boolean;
}
export interface ToolbarProductProps extends ToolbarProps {
  version?: number;
  barcode?: string | undefined;
  nameProduct?: string;
  points?: number;
  entityName?: string;
  customButtons?: React.ReactNode;
  isLandingDisplay?: boolean;
  onLandingDisplayChange?: (isLandingDisplay: boolean) => void;
}
export interface OrderSummaryProps {
  done?: boolean;
  order: OrderWithRelations;
  orderItems: OrderItemWithRelations[];
  showDepositSection?: boolean;
  showLateFeeSection?: boolean;
  showCompensationSection?: boolean;
  compensationFeeValue?: number;  // Add this line
  lateFeeValue?: number;
  isReadOnly?: boolean;
  onSaveLateFee?: (newLateFee: number, paymentTypeId: string, type: 'lateFee' | 'refund') => void;
  onSaveDeposit?: (amount: number, paymentTypeId: string) => void; // Callback for saving deposit
  paymentMethods?: PaymentMethods[];
  onSummaryChange?: (summary: {
    totalQuantity: number;
    subtotal: number;
    lateFee: number;
    compensationFee: number;
  }) => void;
}
export interface ProductErrorFormProps {
  productInfo?: {
    id: string;
    name: string;
    size: string;
    quantity: number;
    imageUrl?: string;
    sku?: string;
  };
  onSubmit?: (data: {
    reason: string;
    images: File[];
    compensationConfirmed: boolean;
    compensationAmount: number;
    errorQuantity: number;
  }) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export interface ProductErrorInfo {
  productId: string;
  reason: string;
  images: File[];
  compensationConfirmed: boolean;
  compensationAmount: number;
  errorQuantity: number;
}

export interface ValidationErrors {
  [key: string]: {
    name?: string
    description?: string
  }
}
export interface OrderStats {
  traDoCount: number;
  choThueCount: number;
  banHangCount: number;
}

export interface RevenueStats {
  banDo: number;
  choThue: number;
  doHu: number;
  tienCoc: number;
  phuThu: number;
}

export interface PaymentMethodStats {
  tienMat: number;
  chuyenKhoan: number;
}

export interface OrderDataCol {
  date: string;
  choThue: number;
  banHang: number;
  doHu: number;
  traHang: number;
  tienCoc?: number;
  phuThu?: number;
}

export interface ChartData {
  name: string;
  value: number;
  percentage: number;
  color: string;
  displayValue: string;
}

export interface useDashboardOperationsProps {
  orderStats?: OrderStats;
  revenueStats?: RevenueStats;
  orderDataCol?: OrderDataCol[];
}

export type BaseProps = {
  params: Promise<{
    id: string;
  }>;
};

export type MessageType = 'success' | 'error' | 'warning' | 'info';

export enum ROLE {
  ADMIN = 'admin',
  STAFF = 'staff',
  MARKETER = 'marketer'
}
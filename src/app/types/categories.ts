export interface SubCategory {
  id: string;
  name: string;
  note?: string;
}

export interface Category {
  id: string;
  code: string;
  name: string;
  categoryId: string;
  children?: SubCategory[];
  productCount?: number;
  failedProductCount?: number;
  level?: number;
  isActive?: boolean
}
import { FormInstance } from "antd";
import { BaseRecord, ToolbarProps } from ".";
import { CategoryInput } from "../models";
import { Product } from "./product";

export interface CategoryRecord extends BaseRecord<unknown> {
  id?: string;
  name?: string;
  isActive?: boolean;
  order?: number;
  level?: number;
  filePath?: string;
  code?: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  uuid?: string;
  subCategoriesInfo?: CategoryRecord[];
}

export interface AttributeChildrenCategoryProps {
  type?: string;
  placeholderTitle?: string;
  placeholderInputPrice?: string;
  placeholderSellPrice?: string;
  onDelete?: () => void;
  placeholderConversionValue?: string;
  placeholderNote?: string;
  buttonName?: string;
  isEdits?: boolean;
}
export interface ToolbarCategoryProps extends ToolbarProps {
  nameCategory?: string;
  code?: string;
}

export interface AddCategoryModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onSubmit: (values: CategoryInput) => Promise<void>;
  onGenerate: () => Promise<string>;
  form: FormInstance;
  isLoading?: boolean;
  editMode?: boolean;
  editingCategory?: CategoryRecord | null;
}

export interface ChildrenCategoryProps {
  data: CategoryRecord[]
  setData: (data: CategoryRecord[]) => void
  isLoading: boolean
}

export interface ProductListWithCategoryFilterProps {
  categories: Category[];
  products: Product[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  setSelectProduct: React.Dispatch<React.SetStateAction<Product | null>>;
  isLoading: boolean;
  setFilterCategorys: React.Dispatch<React.SetStateAction<string[]>>;
  setLimit: React.Dispatch<React.SetStateAction<number>>;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  page: number;
  limit: number;
  hasMore: boolean;
  allQuantity: number;
}
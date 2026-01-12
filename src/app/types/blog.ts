
import { BaseRecord } from ".";
import { Category } from "./categories";
import { KOL } from "./kol";
import { Product } from "./product";


export interface Blog {
  id: string;
  code: string;
  title: string;
  description: string;
  thumbnail?: string;
  categoryId?: string;
  Category?: Category;
  isActive: boolean;
  createdAt: Date;
  updatedAt?: Date;
  BlogProducts?: BlogProduct[];
  BlogKols?: BlogKol[];
  productIds?: string[];
  kolIds?: string[];
  slug?: string;
  color?: string;
}
export interface BlogProduct {
  id: string;
  blogId: string;
  productId: string;
  Product?: Product;
}
export interface BlogKol {
  id: string;
  blogId: string;
  kolId: string;
  Kol?: KOL;
}
export interface BlogRecord extends BaseRecord<unknown> {
  id: string; // Mã bài viết
  code: string; // Mã bài viết
  title: string; // Tên bài viết
  thumbnail?: string; // Hình ảnh bài viết
  Category?: Category;

  isActive: boolean; // Trạng thái bài viết
  createdAt: Date; // Ngày tạo bài viết
}

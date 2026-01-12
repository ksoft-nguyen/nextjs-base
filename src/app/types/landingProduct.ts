// export class LandingProduct extends Model<InferAttributes<LandingProduct>, InferCreationAttributes<LandingProduct>> {
//   declare id: CreationOptional<string>;
//   declare landingPageId: string;
//   declare productId: string;
//   declare order: number;
//   declare createdAt: CreationOptional<Date>;
//   declare updatedAt: CreationOptional<Date>;
//   declare deletedAt: CreationOptional<Date>;
// }

import LandingPage from "./landingPage";
import { Product } from "./product";

export default interface LandingProduct {
  id?: string;
  landingPageId?: string;
  LandingPage?: LandingPage;
  Product?: Product;
  productId: string;
  order: number;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}
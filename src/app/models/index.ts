import User from './User';
import { Category, CategoryInput, CategoryAttributes } from './Category';
import { MemberRank, MemberRankInput, MemberRankKey, MemberRankAttributes } from './MemberRank';

import { Product, ProductInput, ProductAttributes } from './Product';
import { ProductSize, ProductSizeInput, ProductSizeAttributes } from './ProductSize';
import { Size, SizeInput, SizeAttributes } from './Size';
import { BaseUser, BaseUserInput, BaseUserAttributes } from './BaseUser';
import { Staff, StaffInput, StaffAttributes } from './Staff';
import { Customer, CustomerInput, CustomerAttributes } from './Customer';
import { Order, OrderInput, OrderAttributes } from './Order';
import { OrderItem, OrderItemInput, OrderItemAttributes } from './OrderItem';
import { Status, StatusInput, StatusAttributes } from './Status';
import { Sequence } from './Sequence';
import { ReturnOrderItem, ReturnOrderItemInput, ReturnOrderItemAttributes } from './ReturnOrderItem';
import { Image, ImageInput, ImageAttributes } from './Image';
import { FailedItemImage, FailedItemImageInput, FailedItemImageAttributes } from './FailedItemImage';
import { ProductImage, ProductImageInput, ProductImageAttributes } from './ProductImage';
import { Province } from './Province';
import { District } from './District';
import { Ward } from './Ward';
import { PaymentType } from './PaymentType';
import { Notification, NotificationInput, NotificationAttributes } from './Notification';
import { OrderPayment, OrderPaymentInput, OrderPaymentAttributes } from './OrderPayment';
import {
  ReturnOrderItemPayment,
  ReturnOrderItemPaymentInput,
  ReturnOrderItemPaymentAttributes,
} from './ReturnOrderItemPayment';
import { LandingPage, LandingPageInput, LandingPageAttributes } from './LandingPage';
import { Blog, BlogInput, BlogAttributes } from './Blog';
import { Banner, BannerInput, BannerAttributes } from './Banner';
import { BannerCard, BannerCardInput, BannerCardAttributes } from './BannerCard';
import { LandingBlog, LandingBlogInput, LandingBlogAttributes } from './LandingBlog';
import { LandingProduct, LandingProductInput, LandingProductAttributes } from './LandingProduct';
import { BlogProduct } from './BlogProduct';
import { AdsBanner, AdsBannerAttributes, AdsBannerInput } from './AdsBanner';
import { Page, PageInput, PageAttributes } from './Page';
import { Contact, ContactInput, ContactAttributes } from './Contact';
import { Kol, KolInput } from './Kol';
import { TiktokVideo, TiktokVideoInput, TiktokVideoAttributes } from './TiktokVideo';
import { ProductKol, ProductKolInput } from './ProductKol';
import { BlogKol, BlogKolAttributes, BlogKolInput } from './BlogKol';
import { LandingKol, LandingKolAttributes, LandingKolInput } from './LandingKol';
import { ProductFeedbackImage, ProductFeedbackImageInput } from './ProductFeedbackImage';
import { Role } from './Roles';
export {
  User,
  Category,
  CategoryAttributes,
  Product,
  ProductAttributes,
  ProductSize,
  ProductSizeAttributes,
  Size,
  SizeAttributes,
  MemberRank,
  MemberRankAttributes,
  BaseUser,
  BaseUserAttributes,
  Staff,
  StaffAttributes,
  Customer,
  CustomerAttributes,
  Order,
  OrderAttributes,
  OrderItem,
  OrderItemAttributes,
  Status,
  StatusAttributes,
  Sequence,
  ReturnOrderItem,
  ReturnOrderItemAttributes,
  Image,
  ImageAttributes,
  FailedItemImage,
  FailedItemImageAttributes,
  ProductImage,
  ProductImageAttributes,
  Province,
  District,
  Ward,
  Notification,
  NotificationAttributes,
  PaymentType,
  OrderPayment,
  OrderPaymentAttributes,
  ReturnOrderItemPayment,
  ReturnOrderItemPaymentAttributes,
  LandingPage,
  LandingPageAttributes,
  Blog,
  BlogAttributes,
  Banner,
  BannerAttributes,
  BannerCard,
  BannerCardAttributes,
  LandingBlog,
  LandingBlogAttributes,
  LandingProduct,
  LandingProductAttributes,
  BlogProduct,
  AdsBanner,
  AdsBannerAttributes,
  Page,
  PageAttributes,
  Contact,
  ContactAttributes,
  Kol,
  TiktokVideo,
  TiktokVideoAttributes,
  ProductKol,
  BlogKol,
  BlogKolAttributes,
  LandingKol,
  LandingKolAttributes,
  ProductFeedbackImage,
  Role,
};
export type {
  MemberRankInput,
  MemberRankKey,
  CategoryInput,
  ProductInput,
  ProductSizeInput,
  SizeInput,
  BaseUserInput,
  StaffInput,
  CustomerInput,
  OrderInput,
  OrderItemInput,
  StatusInput,
  ReturnOrderItemInput,
  ImageInput,
  FailedItemImageInput,
  ProductImageInput,
  NotificationInput,
  OrderPaymentInput,
  ReturnOrderItemPaymentInput,
  LandingPageInput,
  BlogInput,
  LandingBlogInput,
  LandingProductInput,
  BannerInput,
  BannerCardInput,
  AdsBannerInput,
  KolInput,
  TiktokVideoInput,
  ProductKolInput,
  BlogKolInput,
  LandingKolInput,
  PageInput,
  ContactInput,
  ProductFeedbackImageInput,
};
Category.belongsTo(Category, {
  as: 'parent',
  foreignKey: 'categoryId',
});
Category.hasMany(Category, {
  as: 'children',
  foreignKey: 'categoryId',
});
MemberRank.hasMany(Customer, {
  foreignKey: 'memberRankId',
});
Category.hasMany(Product, {
  foreignKey: 'categoryId',
});

// Product
Product.belongsTo(Category, {
  foreignKey: 'categoryId',
});
Product.hasMany(ProductSize, {
  foreignKey: 'productId',
});
Product.hasMany(ProductImage, {
  foreignKey: 'productId',
});
Product.hasMany(ProductFeedbackImage, {
  foreignKey: 'productId',
});
Product.hasMany(ProductKol, {
  foreignKey: 'productId',
});
Product.belongsToMany(Kol, {
  through: ProductKol,
  foreignKey: 'productId',
});

// Size
Size.hasMany(ProductSize, {
  foreignKey: 'sizeId',
});

// ProductSize
ProductSize.belongsTo(Product, {
  foreignKey: 'productId',
});
ProductSize.belongsTo(Size, {
  foreignKey: 'sizeId',
});

// Staff
Staff.belongsTo(BaseUser, {
  foreignKey: 'baseUserId',
});
Staff.belongsTo(Role, {
  foreignKey: 'roleId',
});
Staff.hasMany(Customer, {
  foreignKey: 'createdById',
});

// Customer
Customer.belongsTo(BaseUser, {
  foreignKey: 'baseUserId',
});
Customer.belongsTo(MemberRank, {
  foreignKey: 'memberRankId',
});
Customer.hasMany(Order, {
  foreignKey: 'customerId',
});
Customer.belongsTo(Staff, {
  foreignKey: 'createdById',
});
// Order
Order.belongsTo(Customer, {
  foreignKey: 'customerId',
});
Order.belongsTo(Staff, {
  foreignKey: 'staffId',
});
Order.belongsTo(Status, {
  foreignKey: 'statusId',
});
Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
});
Order.hasMany(ReturnOrderItem, {
  foreignKey: 'orderId',
});
Order.belongsTo(Ward, {
  foreignKey: 'wardId',
});
Order.belongsTo(PaymentType, {
  foreignKey: 'paymentTypeId',
});
Order.hasMany(OrderPayment, {
  foreignKey: 'orderId',
});

// OrderItem
OrderItem.belongsTo(Order, {
  foreignKey: 'orderId',
});
OrderItem.belongsTo(Product, {
  foreignKey: 'productId',
});
OrderItem.belongsTo(Size, {
  foreignKey: 'sizeId',
});

// BaseUser
BaseUser.hasOne(Staff, {
  foreignKey: 'baseUserId',
});
BaseUser.hasOne(Customer, {
  foreignKey: 'baseUserId',
});
BaseUser.belongsTo(Ward, {
  foreignKey: 'wardId',
});

// ReturnOrderItem
ReturnOrderItem.belongsTo(Order, {
  foreignKey: 'orderId',
});
ReturnOrderItem.belongsTo(Product, {
  foreignKey: 'productId',
});
ReturnOrderItem.belongsTo(Size, {
  foreignKey: 'sizeId',
});
ReturnOrderItem.hasMany(FailedItemImage, {
  foreignKey: 'returnOrderItemId',
});
ReturnOrderItem.belongsTo(PaymentType, {
  foreignKey: 'paymentTypeId',
});
ReturnOrderItem.hasMany(ReturnOrderItemPayment, {
  foreignKey: 'returnOrderItemId',
});

// FailedItemImage
FailedItemImage.belongsTo(ReturnOrderItem, {
  foreignKey: 'returnOrderItemId',
});
FailedItemImage.belongsTo(Image, {
  foreignKey: 'imageId',
});

// ProductFeedbackImage
ProductFeedbackImage.belongsTo(Product, {
  foreignKey: 'productId',
});
ProductFeedbackImage.belongsTo(Image, {
  foreignKey: 'imageId',
});
// ProductImage
ProductImage.belongsTo(Product, {
  foreignKey: 'productId',
});
ProductImage.belongsTo(Image, {
  foreignKey: 'imageId',
});

// Province
Province.hasMany(District, {
  foreignKey: 'provinceId',
});

// District
District.belongsTo(Province, {
  foreignKey: 'provinceId',
});
District.hasMany(Ward, {
  foreignKey: 'districtId',
});

// Ward
Ward.belongsTo(District, {
  foreignKey: 'districtId',
});
Ward.hasMany(BaseUser, {
  foreignKey: 'wardId',
});
// Notification
Notification.belongsTo(Order, {
  foreignKey: 'orderId',
});

Order.hasMany(Notification, {
  foreignKey: 'orderId',
});
// OrderPayment
OrderPayment.belongsTo(PaymentType, {
  foreignKey: 'paymentTypeId',
});
OrderPayment.belongsTo(Order, {
  foreignKey: 'orderId',
});

// LandingPage
LandingPage.hasMany(LandingProduct, {
  foreignKey: 'landingPageId',
});
LandingPage.hasMany(Banner, {
  foreignKey: 'landingPageId',
});
LandingPage.hasMany(BannerCard, {
  foreignKey: 'landingPageId',
});
LandingPage.hasMany(LandingBlog, {
  foreignKey: 'landingPageId',
});
LandingPage.hasMany(LandingKol, {
  foreignKey: 'landingPageId',
});
LandingPage.hasMany(TiktokVideo, {
  foreignKey: 'landingPageId',
});

// LandingProduct
LandingProduct.belongsTo(LandingPage, { foreignKey: 'landingPageId' });
LandingProduct.belongsTo(Product, { foreignKey: 'productId' });

// Banner
Banner.belongsTo(LandingPage, { foreignKey: 'landingPageId' });

// BannerCard
BannerCard.belongsTo(LandingPage, { foreignKey: 'landingPageId' });

// LandingBlog
LandingBlog.belongsTo(LandingPage, { foreignKey: 'landingPageId' });
LandingBlog.belongsTo(Blog, { foreignKey: 'blogId' });
// LandingKol
LandingKol.belongsTo(LandingPage, { foreignKey: 'landingPageId' });
LandingKol.belongsTo(Kol, { foreignKey: 'kolId' });
// BlogProduct
BlogProduct.belongsTo(Blog, { foreignKey: 'blogId' });
BlogProduct.belongsTo(Product, { foreignKey: 'productId' });
//BlogKol
BlogKol.belongsTo(Blog, { foreignKey: 'blogId' });
BlogKol.belongsTo(Kol, { foreignKey: 'kolId' });
// Blog
Blog.hasMany(BlogKol, { foreignKey: 'blogId' });
Blog.hasMany(BlogProduct, { foreignKey: 'blogId' });
Blog.belongsTo(Category, { foreignKey: 'categoryId' });
Blog.hasMany(LandingBlog, { foreignKey: 'blogId' });

// KOL
Kol.hasMany(TiktokVideo, {
  foreignKey: 'kolId',
});
Kol.hasMany(ProductKol, {
  foreignKey: 'kolId',
});
Kol.belongsToMany(Product, {
  through: ProductKol,
  foreignKey: 'kolId',
});
Kol.hasMany(BlogKol, {
  foreignKey: 'kolId',
});

// TiktokVideo
TiktokVideo.belongsTo(Kol, {
  foreignKey: 'kolId',
});

// ProductKol
ProductKol.belongsTo(Product, {
  foreignKey: 'productId',
});
ProductKol.belongsTo(Kol, {
  foreignKey: 'kolId',
});

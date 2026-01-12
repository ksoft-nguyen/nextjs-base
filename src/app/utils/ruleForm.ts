import { Rule } from 'antd/es/form';
import { validateEmail, validateNoLeadingSpace } from './form';

export const requiredProductName: Rule = {
  required: true,
  message: 'Tên sản phẩm không được bỏ trống',
};

export const requiredDanhMucCode: Rule = {
  required: true,
  message: 'Mã danh mục không được bỏ trống',
};

export const requiredProductCode: Rule = {
  required: true,
  message: 'Mã sản phẩm không được bỏ trống',
};
export const requireName: Rule = {
  required: true,
  message: 'Tên không được bỏ trống',
};
export const requiredCategory: Rule = {
  required: true,
  message: 'Danh mục không được bỏ trống',
};

export const requiredRentalPrice: Rule = {
  required: true,
  message: 'Giá cho thuê không được bỏ trống',
};
export const requiredQuantitySize: Rule = {
  required: true,
  message: 'Số lương không được bỏ trống',
};
export const requiredSize: Rule = {
  required: true,
  message: 'Kích thước không được bỏ trống',
};


export const requiredSalePrice: Rule = {
  required: true,
  message: 'Giá bán không được bỏ trống',
};


export const requiredRule = (label: string): Rule => ({
  required: true,
  message: `${label} không được để trống`,
});
export const phoneNumberRule = (): Rule => ({
  pattern: /^(0|\+84)[0-9]{9,10}$/,
  message: 'Số điện thoại không hợp lệ.',
});

export const emailRule = (): Rule => ({
 type: 'email',
    message: 'Email không hợp lệ.',
});

export const emailRules: Rule[] = [
  {
    validator: (_, value) => validateEmail(value),
  },
  {
    validator: (_, value) => validateNoLeadingSpace(_, value),
  },
];



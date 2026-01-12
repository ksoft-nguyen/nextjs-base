import { Rule } from "antd/es/form";

export const validateEmail = (email: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!email) return resolve();

    const emailRegex =
      /^(?!.*\s)([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+)\.([a-zA-Z]{2,63})$/;
    const invalidCharRegex = /[^a-zA-Z0-9._%+-]/;

    if (!emailRegex.test(email)) {
      return reject("Email không đúng định dạng!");
    }

    const [localPart, domain] = email.split("@");
    if (!/^[a-zA-Z0-9._-]+$/.test(localPart)) {
      return reject("Local-Part không hợp lệ!");
    }

    if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}$/.test(domain)) {
      return reject("Tên miền không hợp lệ!");
    }

    if (/\s/.test(email)) {
      return reject("Email không được chứa khoảng trắng!");
    }

    if ((domain.match(/\./g) || []).length > 2) {
      return reject("Domain không được chứa quá 2 dấu chấm!");
    }

    if (invalidCharRegex.test(domain)) {
      return reject("Tên miền không được chứa ký tự đặc biệt!");
    }

    return resolve();
  });
};
export const emailRules: Rule[] = [
  { required: true, message: 'Vui lòng nhập email!' },
  {
    validator: (_, value) => validateEmail(value),
  },
  {
    validator: (_, value) => validateNoLeadingSpace(_, value),
  },
];
export const passwordRules: Rule[] = [{ required: true, message: 'Vui lòng nhập mật khẩu!' }];
export const passNewRules = (email: string | undefined): Rule[] => [
  { required: true, message: 'Vui lòng nhập mật khẩu mới' },
  {
    validator: (_, value) => {
      if (!value) return Promise.resolve();
      const emailUsernamePart = email?.split('@')[0] || '';
      const usernameAtPattern = new RegExp(`${emailUsernamePart}@`, 'i');
      if ((value.length < 8 && value.length > 0) || usernameAtPattern.test(value)) {
        return Promise.reject(new Error('Mật khẩu không hợp lệ'));
      } else if (value.length > 32) {
        return Promise.reject(new Error('Mật khẩu không được vượt quá 32 ký tự'));
      }
      if (!/[A-Z]/.test(value) || !/[a-z]/.test(value)) {
        return Promise.reject(new Error('Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường'));
      }
      if (!/[0-9]/.test(value) || !/[@#]/.test(value)) {
        return Promise.reject(new Error('Mật khẩu phải chứa ít nhất 1 số, 1 ký tự đặc biệt (@ hoặc #)'));
      }
      return Promise.resolve();
    },
  },
];
export const validateNoLeadingSpace = (_: unknown, value: string) => {
  if (typeof value === "string" && value.startsWith(" ")) {
    return Promise.reject("Không được bắt đầu bằng khoảng trắng!");
  }
  return Promise.resolve();
};
export const confirmPasswordRules = (getFieldValue: (field: string) => string | undefined): Rule[] => [
  { required: true, message: 'Vui lòng xác nhận mật khẩu' },
  {
    validator: (_, value) => {
      if (!value || getFieldValue('password') === value) {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Mật khẩu không khớp, vui lòng thử lại'));
    },
  },
];

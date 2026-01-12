import React from 'react';
import { Form } from 'antd';
import { CheckCircle, XCircle } from '@phosphor-icons/react';
import { PropsPassRequirement } from '@/app/types';
import { iconDot } from '@/app/utils/importFile';
import Image from 'next/image';
const PasswordRequirementsItem: React.FC<PropsPassRequirement> = ({ email, form, isPasswordDuplicate }) => {
  const getIcon = (isValid: boolean) => (
    <span className={`mr-2 mt-1 flex items-center ${isValid ? 'text-green-500' : 'text-red-500'}`}>
      {isValid ? <CheckCircle size={16} /> : <XCircle size={16} />}
    </span>
  );
  return (
    <Form.Item shouldUpdate>
      {() => {
        const passwordValue = form.getFieldValue('password');
        const passwordValueLowercase = passwordValue?.toLowerCase();
        const isLengthValid = passwordValue && passwordValue.length >= 8;
        const emailUsernamePart = email?.split('@')[0].toLowerCase() || '';
        const usernameAtPattern = new RegExp(`${emailUsernamePart}@`, 'i');
        // const doesNotContainUsernamePart = passwordValue && !usernameAtPattern.test(passwordValue);
        const doesNotContainUsernamePart =
          passwordValue &&
          !passwordValueLowercase.includes(emailUsernamePart) &&
          !usernameAtPattern.test(passwordValueLowercase);
        return (
          <div className='text-sm'>
            {passwordValue && (
              <>
                <div
                  className={`${isLengthValid ? 'text-[var(--sematicSuccessColor500)]' : 'text-[var(--sematicErrorColor500)]'} flex items-center leading-[22px]`}
                >
                  {getIcon(isLengthValid)}
                  Chứa ít nhất 8 kí tự
                </div>
                <div
                  className={`${doesNotContainUsernamePart ? 'text-[var(--sematicSuccessColor500)]' : 'text-var[var(--sematicErrorColor500)]'} flex items-center leading-[22px]`}
                >
                  {getIcon(doesNotContainUsernamePart)}
                  Không chứa tên hoặc địa chỉ email của bạn
                </div>
              </>
            )}
            {isPasswordDuplicate && (
              <div className='text-[var(--textGray)] flex items-center leading-[22px]'>
                <Image src={iconDot} width={16} height={16} alt='icon dot' className='mr-2 mt-1' />
                Không sử dụng mật khẩu trước đó
              </div>
            )}
          </div>
        );
      }}
    </Form.Item>
  );
};

export default PasswordRequirementsItem;

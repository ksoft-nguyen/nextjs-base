import React, { useCallback, useEffect, useState } from 'react';
import { Form } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Background,
  ButtonCommon,
  FormCommon,
  InputCommon,
  NotificationModal,
  PasswordRequirementsItem,
  showAlertNotification,
} from '../components';
import AuthLayout from '../layout/AuthLayout';
import { confirmPasswordRules, passNewRules } from '../utils/form';
const ResetPassword: React.FC = () => {
  const [form] = Form.useForm();
  const location = useLocation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);
  const passwordResetToken = queryParams.get('passwordResetToken');
  const [isPasswordDuplicate, setIsPasswordDuplicate] = useState<boolean>(false);
  const [isNotification] = useState<boolean>(false);
  const [email] = useState<string>('');
  const [expiredAt] = useState<Date | null>(null);

  const [timeLeft, setTimeLeft] = useState<string>('');
  //   const { onVerify, onResetPass, loading } = useAuthContext();

  const maskEmail = (email: string): string => {
    const [name, domain] = email.split('@');
    if (name.length <= 2) {
      return `${name[0]}***@${domain}`;
    }
    const visibleFirst = name[0];
    const visibleLast = name.slice(-2);
    const stars = '*'.repeat(name.length - (1 + 2));
    return `${visibleFirst}${stars}${visibleLast}@${domain}`;
  };

  const handleVerify = useCallback(async () => {
    try {
      if (passwordResetToken) {
        // const res = await onVerify({ token: passwordResetToken });
        // if (res?.success) {
        //   setEmail(res.email);
        //   if (res.expiredAt) {
        //     setExpiredAt(new Date(res.expiredAt));
        //   }
        // } else {
        //   navigate('/forgot-password');
        // }
      }
    } catch (error) {
      // navigate('/forgot-password');
      console.log(error);
      showAlertNotification({
        type: 'error',
        title: 'Lỗi',
        message: 'Liên kết đặt lại mật khẩu đã hết hạn. Vui lòng nhập lại email của bạn.',
        duration: 4,
        onClose: () => {
          navigate('/forgot-password');
        },
      });
    }
  }, [passwordResetToken, navigate]);

  useEffect(() => {
    if (!passwordResetToken) {
      navigate('/forgot-password');
    } else {
      handleVerify();
    }
  }, [passwordResetToken, navigate, handleVerify]);

  // this for countdown time left
  useEffect(() => {
    if (!expiredAt) return;
    const timer = setInterval(() => {
      const now = new Date();
      const diff = expiredAt.getTime() - now.getTime();

      if (diff <= 0) {
        clearInterval(timer);
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${minutes} phút ${seconds.toString().padStart(2, '0')} giây`);
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, [expiredAt]);
  const handleResetPass = async () => {
    try {
      await form.validateFields();
      // const password = form.getFieldValue('password');
      // const token = passwordResetToken!;
      // const res = await onResetPass({ email, password, token, frontendUrl: window.location.origin });
      // if (res.success) {
      //   setIsNotification(true);
      // } else {
      //   setIsPasswordDuplicate(true);
      // }
    } catch (error) {
      setIsPasswordDuplicate(true);
      console.log(error);
    }
  };
  return (
    <>
      {isNotification ? (
        <>
          <Background>
            <NotificationModal
              title='Cập nhật mật khẩu thành công'
              label={`Mật khẩu đã được thay đổi thành công `}
              buttonLabel='Đăng nhập'
              onClick={() => {
                navigate('/login');
              }}
            />
          </Background>
        </>
      ) : (
        <AuthLayout>
          <div className='text-center gap-[4px] flex flex-col'>
            <h3 className='text-[24px] font-[700] leading-[32px] text-[var(--textBlack1E)]'>Đặt lại mật khẩu</h3>
            <p className='text-[var(--textGray)] font-[400] text-[14px] leading-[22px]'>
              Vui lòng đặt lại mật khẩu mới cho tài khoản
            </p>
            <span>{maskEmail(email)}</span>
          </div>
          <FormCommon form={form} layout='vertical' className='form-liemlam form-verify'>
            <Form.Item label='Mật khẩu mới:' name='password' rules={passNewRules(email)} hasFeedback>
              <InputCommon
                type='password'
                placeholder='Nhập vào mật khẩu mới của bạn...'
                onChange={() => setIsPasswordDuplicate(false)}
              />
            </Form.Item>
            <PasswordRequirementsItem email={email} isPasswordDuplicate={isPasswordDuplicate} form={form} />
            <div className='text-[var(--sematicWarningColorCus)] flex items-center leading-[22px]'>
              {timeLeft && (
                <>
                  <ClockCircleOutlined size={16} className='mr-2' />
                  Link reset password sẽ hết hạn sau {timeLeft}
                </>
              )}
            </div>
            <Form.Item
              label='Xác nhận mật khẩu mới:'
              name='passwordConfirm'
              dependencies={['password']}
              rules={confirmPasswordRules(form.getFieldValue)}
              hasFeedback
            >
              <InputCommon type='password' placeholder='Xác nhận mật khẩu của bạn...' />
            </Form.Item>
          </FormCommon>
          <ButtonCommon
            color='basic'
            fullWidth
            radius='rounded'
            size='md'
            // disabled={loading}
            onClick={handleResetPass}
            // loading={loading}
          >
            Đặt lại mật khẩu
          </ButtonCommon>
        </AuthLayout>
      )}
    </>
  );
};

export default ResetPassword;

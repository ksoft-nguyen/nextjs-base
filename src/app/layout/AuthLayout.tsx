import React from 'react';
import { logo } from '@/app/utils/importFile';
import { Background } from '../components';
import Image from 'next/image';
interface AuthLayoutProps {
  children: React.ReactNode;
}
const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <>
      <Background>
        <div className='bg-[var(--bgWhite85)] p-[24px] pb-[32px] rounded-[32px] w-[468px] gap-[10px]'>
          <div className=' rounded-[16px] w-[420px] gap-[24px] flex flex-col'>
            <div className='text-center'>
              <Image src={logo.src} alt='Logo' width={132} height={132} className='mx-auto rounded-[32px]' />
            </div>
            {children}
          </div>
        </div>
      </Background>
    </>
  );
};

export default AuthLayout;

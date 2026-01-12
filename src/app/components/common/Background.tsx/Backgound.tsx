import { bg } from '@/app/utils/importFile';
import React from 'react';

interface BackgroundProps {
  children: React.ReactNode;
}
const Background = ({ children }: BackgroundProps) => (
  <div className='min-h-screen bg-cover bg-center backdrop-blur-md' style={{ backgroundImage: `url(${bg.src})` }}>
    <div className='backdrop-blur-[8px] min-h-screen w-full flex items-center justify-center overflow-auto '>
      {children}
    </div>
  </div>
);

export default Background;

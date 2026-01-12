import React, { ReactNode } from 'react';

interface StickySidebarLayoutProps {
  children: ReactNode;
  className?: string;
  top?: number | string;
}

const StickySidebarLayout: React.FC<StickySidebarLayoutProps> = ({ children, className = '', top = 202 }) => {
  const topValue = typeof top === 'number' ? `${top}px` : top;
  return (
    <div className={`sticky overflow-hidden z-20 ${className}`} style={{ top: topValue }}>
      {children}
    </div>
  );
};

export default StickySidebarLayout;

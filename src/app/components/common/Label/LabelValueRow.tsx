'use client';

import React from 'react';

interface LabelValueRowProps {
  label: string;
  value: string | number;
  className?: string;
}

const LabelValueRow: React.FC<LabelValueRowProps> = ({ label, value, className = '' }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className='text-black/60 text-sm font-normal'>{label}</span>
      <span className='text-black/80 text-sm font-medium'>{value}</span>
    </div>
  );
};

export default LabelValueRow;

'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamic import CKEditor with loading
const CKEditor = dynamic(() => import('./CKEditorClient'), {
  ssr: false,
  loading: () => <p className='text-gray-500 italic'>Đang tải trình soạn thảo...</p>,
});

interface CKEditorWrapperProps {
  value?: string;
  onChange?: (data: string) => void;
  placeholder?: string;
}

const CKEditorWrapper: React.FC<CKEditorWrapperProps> = ({ value, onChange, placeholder }) => {
  return <CKEditor value={value} onChange={onChange} placeholder={placeholder} />;
};

export default CKEditorWrapper;

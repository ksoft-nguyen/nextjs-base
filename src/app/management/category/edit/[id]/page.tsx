import { CreateCategory } from '@/app/pages';
import React from 'react';

export const metadata = {
  title: 'Chỉnh sửa danh mục',
};
function Category({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div>
      <CreateCategory params={params} />
    </div>
  );
}

export default Category;

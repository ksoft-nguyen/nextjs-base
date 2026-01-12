import ProductListPage from '@/app/pages/ProductListPage';

export const metadata = {
  title: 'Sản phẩm',
};
export default function ProductPage() {
  // bạn có thể fetch dữ liệu từ backend hoặc dùng mock
  // ví dụ: const product = await getProductById(id)

  return (
    <div className=''>
      <ProductListPage />
    </div>
  );
}

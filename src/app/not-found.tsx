import { Button, Result } from "antd";
export default function NotFound() {
  return (
    // <WrapperLayout>
    <main>
      <Result
        status="403"
        title="Sắp ra mắt"
        extra={<Button href="/">Quay về trang chủ</Button>}
      />
    </main>
    // </WrapperLayout>
  );
}

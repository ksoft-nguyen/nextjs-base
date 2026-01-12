"use client";
import { Layout, theme } from "antd";
import { Content } from "antd/es/layout/layout";
import { ChildrenProps } from "../types";
import Navbar from "./Navbar";

export default function MainLayout({ children }: ChildrenProps) {
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();
  return (
    <Layout style={{ background: "#f5f5f5" }}>
      <Layout>
        <Navbar />
        <Content
          style={{
            // padding: '0 150px',
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}

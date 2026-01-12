'use client';

import React, { useRef } from 'react';
import { Modal, Button, Space, Typography } from 'antd';
import { PrinterOutlined, CloseOutlined } from '@ant-design/icons';
import { useReactToPrint } from 'react-to-print';
import { OrderWithRelations } from '@/app/types/order';
import PrintableInvoice from './PrintableInvoice';
import toast from 'react-hot-toast';

const { Title, Text } = Typography;

interface InvoiceProps {
  order: OrderWithRelations;
  open: boolean;
  onClose?: () => void;
  onPrint?: () => void;
}

const Invoice: React.FC<InvoiceProps> = ({ order, open, onClose, onPrint }) => {
  
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Receipt-${order.code}`,
    pageStyle: `
       @page {
      size: 50mm auto;
      margin: 0;
    }
    
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        color-adjust: exact;
        margin: 0;
        padding: 0;
        font-family: 'Courier New', monospace;
      }
      
      .receipt-container {
        width: 50mm !important;
        max-width: 50mm !important;
        margin: 0 !important;
        padding: 1.5mm !important;
        box-shadow: none !important;
        font-size: 7px !important;
      }
    }
  `,
    onBeforePrint: async () => {
      console.log('Preparing to print receipt...');
    },
    onAfterPrint: () => {
      console.log('Receipt printed successfully');
      toast.success('Hóa đơn đã được in thành công!');
      onPrint?.();
    },
    onPrintError: (errorLocation, error) => {
      console.error(`Error occurred while printing at ${errorLocation}:`, error);
      toast.error('Có lỗi xảy ra khi in hóa đơn. Vui lòng thử lại sau.');
      console.error('Print error:', error);
    },
  });

  return (
    <Modal
      title={
        <Space align='center'>
          <div
            style={{
              width: '32px',
              height: '32px',
              backgroundColor: '#e6f7ff',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PrinterOutlined style={{ color: '#1890ff' }} />
          </div>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Hóa đơn (55mm)
            </Title>
            <Text type='secondary' style={{ fontSize: '12px' }}>
              Mã đơn: {order.code}
            </Text>
          </div>
        </Space>
      }
      open={open}
      onCancel={onClose}
      width={700}
      style={{ top: 20 }}
      styles={{ body: { padding: '24px', backgroundColor: '#f5f5f5', maxHeight: '80vh', overflowY: 'auto' } }}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '12px', color: '#666' }}>
            <div>Đảm bảo máy in được kết nối !</div>
          </div>

          <Space>
            <Button onClick={onClose} size='large'>
              Hủy
            </Button>
            <Button type='primary' icon={<PrinterOutlined />} onClick={handlePrint} disabled={!order} size='large'>
              In hóa đơn
            </Button>
          </Space>
        </div>
      }
      closeIcon={<CloseOutlined />}
      maskClosable={true}
      keyboard={true}
    >
      {/* Receipt Preview */}
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '1px solid #d9d9d9',
          maxWidth: '320px',
          margin: '0 auto',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <PrintableInvoice ref={printRef} order={order} />
      </div>
    </Modal>
  );
};

export default Invoice;

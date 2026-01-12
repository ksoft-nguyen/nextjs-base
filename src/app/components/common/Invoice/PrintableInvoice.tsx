'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { OrderWithRelations } from '@/app/types/order';
import { formatPrice, formatDate } from '@/app/utils';
import { OrderPaymentTypeEnum } from '@/app/types/orderPayment';

interface PrintableInvoiceProps {
  order: OrderWithRelations;
}

const PrintableInvoice = React.forwardRef<HTMLDivElement, PrintableInvoiceProps>(({ order }, ref) => {
  const subtotal = order.OrderItems?.reduce((sum, item) => sum + item.price * item.quantity, 0) || 0;

  const subtotalReturned =
    order.ReturnOrderItems?.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0) || 0;
  const depositPayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.COC) || [];
  }, [order?.OrderPayments]);

  const extraFeePayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.PHU_THU) || [];
  }, [order?.OrderPayments]);
  const refundPayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.HOAN_TIEN) || [];
  }, [order?.OrderPayments]);
  const salePayments = useMemo(() => {
    return order?.OrderPayments?.filter((payment) => payment.type === OrderPaymentTypeEnum.BAN_HANG) || [];
  }, [order?.OrderPayments]);
  const totalDeposit = useMemo(() => {
    return depositPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [depositPayments]);

  const totalExtraFee = useMemo(() => {
    return extraFeePayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [extraFeePayments]);
  const totalRefund = useMemo(() => {
    return refundPayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [refundPayments]);
  const totalSale = useMemo(() => {
    return salePayments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }, [salePayments]);
  // const total = subtotal - discountAmount;

  const numberToWords = (amount: number): string => {
    const units = ['', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
    const tens = [
      '',
      '',
      'hai mươi',
      'ba mươi',
      'bốn mươi',
      'năm mươi',
      'sáu mươi',
      'bảy mươi',
      'tám mươi',
      'chín mươi',
    ];
    const scales = ['', 'nghìn', 'triệu', 'tỷ'];

    if (amount === 0) return 'không đồng';

    const convertGroup = (num: number): string => {
      if (num === 0) return '';

      const hundreds = Math.floor(num / 100);
      const remainder = num % 100;
      const tensDigit = Math.floor(remainder / 10);
      const onesDigit = remainder % 10;

      let result = '';

      if (hundreds > 0) {
        result += units[hundreds] + ' trăm ';
      }

      if (tensDigit > 1) {
        result += tens[tensDigit] + ' ';
        if (onesDigit > 0) {
          result += units[onesDigit] + ' ';
        }
      } else if (tensDigit === 1) {
        result += 'mười ';
        if (onesDigit > 0) {
          result += units[onesDigit] + ' ';
        }
      } else if (onesDigit > 0) {
        result += units[onesDigit] + ' ';
      }

      return result.trim();
    };

    const groups: number[] = [];
    let tempAmount = amount;

    while (tempAmount > 0) {
      groups.push(tempAmount % 1000);
      tempAmount = Math.floor(tempAmount / 1000);
    }

    let result = '';
    for (let i = groups.length - 1; i >= 0; i--) {
      if (groups[i] > 0) {
        result += convertGroup(groups[i]);
        if (i > 0) {
          result += ' ' + scales[i] + ' ';
        }
      }
    }

    return result.trim() + ' đồng';
  };
  const printDate = new Date();
  const qrBankSrc = `https://img.vietqr.io/image/970407-6886021195-compact.png?amount=${
    Number(totalSale) + (Number(totalDeposit) || 0) + Number(totalExtraFee) - Number(totalRefund || 0)
  }&addInfo=${order.code}&accountName=PHAM THI PHUONG TRINH`;
  return (
    <div ref={ref} className='print-content'>
      <style jsx>{`
        .print-content {
          width: 100%;
          max-width: 300px; /* Preview size */
          margin: 0 auto;
          padding: 12px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: white;
          color: black;
          line-height: 1.1;
          font-size: 10px;
        }

        @media print {
          .print-content {
            width: 55mm !important;
            max-width: 55mm !important;
            padding: 2mm !important;
            margin: 0 !important;
            box-shadow: none !important;
            font-size: 7px !important;
          }

          @page {
            size: 50mm auto;
            margin: 0;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
        }

        .invoice-header {
          text-align: center;
          margin-bottom: 10px;
          border-bottom: 1px solid #000;
          padding-bottom: 5px;
        }

        .company-name {
          font-size: 10px;
          font-weight: bold;
          margin-bottom: 4px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .company-address {
          font-size: 10px;
          color: #333;
          margin-bottom: 2px;
        }

        .invoice-section {
          margin-bottom: 10px;
        }

        .section-title {
          font-weight: bold;
          margin-bottom: 4px;
          font-size: 11px;
        }
        .print-date {
          font-size: 9px;
          text-align: center;
          margin-top: 2px;
          color: #333;
        }
        .section-content {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .invoice-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          padding: 1px 0;
        }
        .address-label {
          min-width: 40px !important;
        }
        .center-text {
          text-align: center;
        }

        .products-table {
          width: 100%;
          border-collapse: collapse;
          margin: 8px 0;
        }

        .products-table th,
        .products-table td {
          border: 0.5px solid #333;
          padding: 3px 2px;
          font-size: 9px;
          text-align: left;
        }

        .products-table th {
          font-weight: bold;
          text-align: center;
        }

        .col-product {
          width: 35%;
        }
        .col-qty {
          width: 10%;
          text-align: center;
        }
        .col-price {
          width: 30%;
          text-align: right;
        }
        .col-total {
          width: 25%;
          text-align: right;
        }
        @media print {
          .products-table th,
          .products-table td {
            padding: 1px 1px !important;
            font-size: 9px !important;
          }

          .products-table th {
            font-size: 9px !important;
          }
        }
        .summary-section {
          border-top: 1px solid #000;
          padding-top: 5px;
          margin-top: 10px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          padding: 2px 0;
        }

        .summary-total {
          font-weight: bold;
          font-size: 11px;
          border-top: 0.5px solid #333;
          padding-top: 4px;
          margin-top: 4px;
        }

        .amount-words {
          font-style: italic;
          font-size: 9px;
          margin-top: 4px;
          text-align: center;
          word-wrap: break-word;
        }

        .bank-info {
          padding: 5px;
          margin: 10px 0;
          border: 0.5px solid #333;
        }

        .bank-title {
          font-weight: bold;
          margin-bottom: 4px;
          font-size: 8px;
          text-align: center;
        }

        .bank-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 2px;
          font-size: 9px;
        }

        .qr-section {
          text-align: center;
          margin-top: 10px;
        }

        .qr-image-container {
          width: 120px;
          height: 120px;
          margin: 5px auto;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        @media print {
          .qr-image-container {
            width: 120px !important;
            height: 120px !important;
          }
        }
        .footer-note {
          font-size: 9px;
          text-align: center;
          margin-top: 10px;
          color: #555;
          line-height: 1.2;
        }
      `}</style>

      {/* Header */}
      <div className='invoice-header'>
        <div className='company-name'>TỦ ĐỒ </div>
        <div className='company-address'>541/64 Đ. Huỳnh Văn Bánh, Phường 13, Phú Nhuận, Thành phố Hồ Chí Minh</div>
      </div>

      {/* Invoice Type & Number */}
      <div className='invoice-section'>
        <div className='section-content'>
          <div className='center-text section-title'>
            {order.type === 'RENT' ? 'PHIẾU CHO THUÊ' : 'HÓA ĐƠN BÁN HÀNG'}
          </div>
          <div className='center-text'>Số: {order.code}</div>
          <div className='center-text print-date'>Ngày in: {formatDate(printDate)}</div>
        </div>
      </div>

      {/* Customer Info */}
      <div className='invoice-section'>
        <div className='section-content'>
          <div className='invoice-row'>
            <span>Tên khách hàng:</span>
            <span>{order.customerName}</span>
          </div>
          <div className='invoice-row'>
            <span>Số điện thoại:</span>
            <span>{order.customerPhone || 'Chưa cập nhật'}</span>
          </div>
          {order.type === 'SALE' && (
            <div className='invoice-row'>
              <span>Ngày bán:</span>
              <span>{formatDate(order.createdAt)}</span>
            </div>
          )}
          {order.type === 'RENT' && order.rentalStartDate && (
            <div className='invoice-row'>
              <span>Ngày thuê:</span>
              <span>{formatDate(order.rentalStartDate)}</span>
            </div>
          )}
          {order.type === 'RENT' && order.rentalEndDate && (
            <div className='invoice-row'>
              <span>Ngày trả:</span>
              <span>{formatDate(order.rentalEndDate)}</span>
            </div>
          )}
          {order.type === 'RENT' && order.overdueReturnDate && (
            <div className='invoice-row'>
              <span>Gia hạn tới:</span>
              <span>{formatDate(order.overdueReturnDate)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className='invoice-section'>
        <table className='products-table'>
          <thead>
            <tr>
              <th className='col-product'>SP</th>
              <th className='col-qty'>SL</th>
              <th className='col-price'>Đơn giá</th>
              <th className='col-total'>T.Tiền</th>
            </tr>
          </thead>
          <tbody>
            {order.OrderItems?.map((item, index) => (
              <tr key={index}>
                <td>
                  {item.Product?.name}
                  {item.Size?.code && <div style={{ fontSize: '7px' }}>Size: {item.Size.code}</div>}
                </td>
                <td className='col-qty'>{item.quantity}</td>
                <td className='col-price'>{formatPrice(item.price)}</td>
                <td className='col-total'>{formatPrice(item.price * item.quantity)}</td>
              </tr>
            ))}
            {order.ReturnOrderItems?.map((item, index) => (
              <tr key={index}>
                <td>
                  {item.Product?.name}
                  {item.Size?.code && <div style={{ fontSize: '8px' }}>Size: {item.Size.code}</div>}
                </td>
                <td className='col-qty'>{item.quantity}</td>
                <td className='col-price'>{formatPrice(item.price || 0)}</td>
                <td className='col-total'>{formatPrice((item.price || 0) * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className='summary-section'>
        <div className='summary-row'>
          <span>Tổng tiền hàng:</span>
          <span>{formatPrice(subtotal + subtotalReturned)} đ</span>
        </div>
        <div className='summary-row'>
          <span>Tiền cọc:</span>
          <span>{formatPrice(totalDeposit || 0)} đ</span>
        </div>
        {totalExtraFee > 0 && (
          <div className='summary-row'>
            <span>Phụ thu:</span>
            <span>{formatPrice(totalExtraFee || 0)} đ</span>
          </div>
        )}
        {totalRefund > 0 && (
          <div className='summary-row'>
            <span>Hoàn tiền:</span>
            <span>{formatPrice(totalRefund || 0)} đ</span>
          </div>
        )}
        {order.memberDiscount !== 0 && (
          <div className='summary-row'>
            <span>Chiết khấu thành viên:</span>
            <span>{order.memberDiscount ? `${order.memberDiscount}%` : '0%'}</span>
          </div>
        )}

        <div className='summary-row'>
          <span>Chiết khấu khác:</span>
          <span>
            {order.discountUnit === 'PERCENT' ? `${order.discount}%` : `${formatPrice(order.discount || 0)} đ`}
          </span>
        </div>

        <div className='summary-row summary-total'>
          <span>TỔNG CỘNG:</span>
          <span>
            {formatPrice(
              Number(totalSale) + (Number(totalDeposit) || 0) + Number(totalExtraFee) - Number(totalRefund || 0)
            )}{' '}
            đ
          </span>
        </div>
        <div className='amount-words'>
          Bằng chữ:{' '}
          {numberToWords(
            Math.round(
              Number(totalSale) + (Number(totalDeposit) || 0) + Number(totalExtraFee || 0) - Number(totalRefund || 0)
            )
          )}
        </div>
      </div>

      {/* Bank Info */}
      <div className='bank-info'>
        <div className='bank-title'>THÔNG TIN CHUYỂN KHOẢN</div>
        <div className='bank-row'>
          <span>Ngân hàng:</span>
          <span>TECHCOMBANK</span>
        </div>
        <div className='bank-row'>
          <span>Số tài khoản:</span>
          <span> 6886021195</span>
        </div>
        <div className='bank-row'>
          <span>Tên tài khoản:</span>
          <span>PHAM THI PHUONG TRINH</span>
        </div>
      </div>

      {/* QR Code */}
      <div className='qr-section'>
        <div className='qr-image-container'>
          <Image
            src={qrBankSrc}
            alt='QR Code thanh toán'
            width={120}
            height={120}
            priority
            unoptimized
            style={{
              width: '120px',
              height: '120px',
              objectFit: 'contain',
            }}
          />
        </div>
      </div>
      {/* Footer */}
      <div className='footer-note'>
        <i>
          Đơn đã chốt không nhân đổi trả.
          <br />
          Vui lòng kiểm tra kỹ trước khi thanh toán.
        </i>
        <br />
        Hotline hỗ trợ: 0935 021 195
      </div>
    </div>
  );
});

PrintableInvoice.displayName = 'PrintableInvoice';

export default PrintableInvoice;

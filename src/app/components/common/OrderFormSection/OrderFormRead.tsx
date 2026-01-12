'use client';

import React, { useCallback, useState } from 'react';
import { Form, Row, Col, Checkbox, FormInstance, Radio } from 'antd';
import { MemberRankType } from '@/app/types/memberRank';
import CommonToolbarHeader from '../Header/CommonToolbarHeader';
import { formatDate, formatNumberFinal } from '@/app/utils';
import { Typography } from 'antd';
const { Text } = Typography;
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { useCart } from '@/app/context/cartContext';
import { Status } from '@/app/types/status';
import { OrderWithRelations } from '@/app/types/order';
import { useConfirmReturn } from '@/app/hooks/useConfirmReturn';
import TextArea from 'antd/es/input/TextArea';
import { Check, PencilSimple, X } from '@phosphor-icons/react';
import { useOrderService } from '@/app/hooks/useOrderService';
import { MethodReceive } from '@/app/types';
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
interface OrderFormReadProps {
  form: FormInstance;
  barcode: string;
  customerName: string;
  rankName: string;
  rankKey: MemberRankType;
  point: number;
  dataStatus: Status[];
  messageApi?: import('antd/es/message/interface').MessageInstance;
}

export default function OrderFormRead({
  form,
  barcode,
  customerName,
  rankName,
  rankKey,
  point,
  dataStatus,
  messageApi,
}: OrderFormReadProps) {
  const { formData, idOrder, updateFormData, activeCartId } = useCart();
  const statusObj = dataStatus?.find((s) => s.id === formData?.statusId);

  const statusName = statusObj?.name ?? '';
  const statusCode = statusObj?.code ?? '';

  const statusTypeMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error' | 'done'> = {
    DA_MUA: 'done',
    DA_DAT_COC: 'primary',
    DANG_THUE: 'success',
    DA_TRA_HANG: 'default',
    BO_COC: 'error',
    DA_HUY: 'error',
  };

  const statusType = statusTypeMap[statusCode] ?? 'default';
  const {
    // Data
    order,
  } = useConfirmReturn({ orderId: idOrder ?? null });
  const [isEditing, setIsEditing] = useState(false);
  const [description, setDescription] = useState(formData?.description || '');
  const { useUpdateOrder } = useOrderService();
  const updateOrderMutation = useUpdateOrder();
  const handleUpdateDescription = useCallback(
    async (description: string) => {
      try {
        if (!order?.id) {
          return;
        }
        await updateOrderMutation.mutateAsync({
          id: order.id,
          data: { statusId: order?.Status?.id, description: description },
        });
        updateFormData(activeCartId, { ...formData, description: description });
        messageApi?.success('Cập nhập mô tả thành công');
        setIsEditing(false);
      } catch {
        messageApi?.success('Cập nhập mô tả thất bại');
      }
    },
    [order, updateFormData]
  );
  const handleSave = () => {
    handleUpdateDescription(description);
  };

  return (
    <div className='flex flex-col gap-6 h-full'>
      <div>
        <CommonToolbarHeader
          items={[
            { label: 'Mã đơn hàng:', value: order?.code ?? barcode },
            { label: 'Tên khách hàng:', value: order?.Customer?.BaseUser.name ?? customerName },
            { label: 'Điểm tích luỹ', value: `${formatNumberFinal(order?.Customer?.points ?? point)}` },
          ]}
          memberRankKey={order?.Customer?.MemberRank?.key || rankKey}
          memberRankName={order?.Customer?.MemberRank?.name || rankName}
          color={order?.Customer?.MemberRank?.color}
          status={{ text: statusName ?? '', type: statusType }}
          onPrint={() => {}}
          order={order as OrderWithRelations}
        />
      </div>
      <div className='bg-white px-6 py-3'>
        <h1 className='text-[15px] 2xl:text-[18px] 2xl:leading-7 text-black font-bold mb-3'>Thông tin đơn hàng</h1>
        <div className='px-6'>
          <Form form={form} layout='vertical' className='px-6'>
            <Row gutter={[24, 12]}>
              <Col span={8}>
                <Form.Item
                  label={<span className='text-[var(--textBlack56)] leading-5'>Họ và tên</span>}
                  className='!mb-0'
                >
                  <Text className='font-medium text-black'>{order?.Customer?.BaseUser.name ?? customerName}</Text>
                </Form.Item>
              </Col>

              <Col span={8} />
              <Col span={8} />

              <Col span={8}>
                <Form.Item
                  label={<span className='text-[var(--textBlack56)] leading-5'>Mã đơn hàng</span>}
                  className='!mb-0'
                >
                  <Text className='font-medium text-black'>{formData?.code}</Text>
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label={<span className='text-[var(--textBlack56)] leading-5'>Số điện thoại</span>}
                  className='!mb-0'
                >
                  <Text className='font-medium text-black'>{formData?.customerPhone || '---'}</Text>
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item label={<span className='text-[var(--textBlack56)] leading-5'>Email</span>} className='!mb-0'>
                  <Text className='font-medium text-black'>{formData?.customerEmail || '---'}</Text>
                </Form.Item>
              </Col>
              {/* 
                    {(['cityName', 'districtName', 'provinceName'] as const).map((field) => (
                    <Col span={8} key={field}>
                        <Form.Item
                        label={
                            <span className='text-[var(--textBlack56)] leading-5'>
                            {field === 'cityName' ? 'Thành phố' : field === 'districtName' ? 'Quận' : 'Phường'}
                            </span>
                        }
                        className='!mb-0'
                        >
                        <Text className='font-medium text-black'>{formData?.[field] || '---'}</Text>
                        </Form.Item>
                    </Col>
                    ))} */}

              <Col span={24}>
                <Form.Item label='Số nhà, tên đường' className='!mb-0'>
                  <Text className='font-medium text-black'>{formData?.customerAddress || '---'}</Text>
                </Form.Item>
              </Col>

              <Col span={24}>
                <Checkbox disabled checked={formData?.isSaveCustomer}>
                  Lưu thông tin khách hàng
                </Checkbox>
              </Col>

              {statusCode !== 'DA_MUA' && (
                <>
                  <Col span={8}>
                    <Form.Item
                      label={<span className='text-[var(--textBlack56)] leading-5'>Ngày thuê</span>}
                      className='!mb-0'
                    >
                      <Text className='font-medium text-black'>
                        {formData?.rentalStartDate ? formatDate(formData.rentalStartDate) : '---'}
                      </Text>
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item
                      label={<span className='text-[var(--textBlack56)] leading-5'>Ngày trả</span>}
                      className='!mb-0'
                    >
                      <Text className='font-medium text-black'>
                        {formData?.rentalEndDate ? formatDate(formData.rentalEndDate) : '---'}
                      </Text>
                    </Form.Item>
                  </Col>

                  <Col span={8}>
                    <Form.Item
                      label={<span className='text-[var(--textBlack56)] leading-5'>Thời gian thuê</span>}
                      className='!mb-0'
                    >
                      <Text className='font-medium text-black'>{formData?.rentalPeriod || '---'}</Text>
                    </Form.Item>
                  </Col>
                </>
              )}

              <Col span={24}>
                <Form.Item label='Mô tả' className='!mb-0'>
                  {isEditing ? (
                    <div className='flex gap-3 items-end'>
                      <TextArea
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className='mb-2'
                      />
                      <div className='flex gap-2 mt-2'>
                        {/* <DoneRoundedIcon
                                    onClick={handleSave}
                                    sx={{ fontSize: 20, color: 'var(--sematicSuccessColor500)', cursor: 'pointer' }}
                                    /> */}
                        <Check
                          size={20}
                          onClick={handleSave}
                          className='text-[var(--sematicSuccessColor500)] cursor-pointer'
                        />
                        <X
                          size={20}
                          onClick={() => setIsEditing(false)}
                          className='text-[var(--sematicErrorColor500)] cursor-pointer'
                        />
                        {/* <CloseRoundedIcon
                                    onClick={() => setIsEditing(false)}
                                    sx={{ fontSize: 20, color: 'var(--sematicErrorColor500)', cursor: 'pointer' }}
                                    /> */}
                      </div>
                    </div>
                  ) : (
                    <div className='flex gap-2.5 items-start'>
                      <Text className='font-medium text-black whitespace-pre-line'>
                        {formData?.description || '---'}
                      </Text>
                      <PencilSimple size={20} onClick={() => setIsEditing(true)} className='cursor-pointer' />
                    </div>
                  )}
                </Form.Item>
              </Col>

              <Col span={24}>
                <p className='font-semibold mb-2'>Phương thức giao hàng</p>
                <Form.Item
                  name='receiveMethod'
                  rules={[{ required: true, message: 'Vui lòng chọn phương thức giao hàng' }]}
                  className='mb-3'
                >
                  <Radio.Group disabled={true} className='flex flex-wrap gap-4'>
                    <Radio value={MethodReceive.STORE}>Nhận tại cửa hàng</Radio>
                    <Radio value={MethodReceive.DELIVERY}>Giao hàng</Radio>
                  </Radio.Group>
                </Form.Item>
                {/* <Form.Item className='!mb-0'>
                        <Checkbox disabled checked={formData?.isNotify}>
                            Thông báo nhắc trả hàng trước 1 ngày qua Zalo
                        </Checkbox>
                    </Form.Item> */}
              </Col>
            </Row>
          </Form>
        </div>
      </div>

      <div className='bg-white px-6 py-3 h-full'>
        <h1 className='text-[15px] 2xl:text-[18px] 2xl:leading-7 text-black font-bold mb-3'>
          Thông tin nhân viên tạo đơn
        </h1>
        <div className='px-6'>
          <Form form={form} layout='vertical' className='px-6'>
            <Row gutter={[24, 12]}>
              <Col span={8}>
                <Form.Item
                  label={<span className='text-[var(--textBlack56)] leading-5'>Họ và tên</span>}
                  className='!mb-0'
                >
                  <Text className='font-medium text-black'>{formData?.nameStaff || '---'}</Text>
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label={<span className='text-[var(--textBlack56)] leading-5'>Mã nhân viên</span>}
                  className='!mb-0'
                >
                  <Text className='font-medium text-black'>{formData?.codeStaff || '---'}</Text>
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label={<span className='text-[var(--textBlack56)] leading-5'>Số điện thoại</span>}
                  className='!mb-0'
                >
                  <Text className='font-medium text-black'>{formData?.phoneStaff || '---'}</Text>
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label={<span className='text-[var(--textBlack56)] leading-5'>Ngày tạo đơn</span>}
                  className='!mb-0'
                >
                  <Text className='font-medium text-black'>
                    {formData?.createdTime ? dayjs(formData.createdTime).format('DD/MM/YYYY') : '---'}
                  </Text>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </div>
      </div>
    </div>
  );
}

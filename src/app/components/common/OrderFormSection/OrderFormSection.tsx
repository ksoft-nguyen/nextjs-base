'use client';

import React, { useEffect, useState } from 'react';
import { Form, Row, Col, Checkbox, DatePicker, FormInstance, Radio } from 'antd';
import { CalendarBlank } from '@phosphor-icons/react';
import { InputCommon } from '../Input/InputCommon';
import SelectCommon from '../Select/SelectCommon';
import { MemberRankType } from '@/app/types/memberRank';
import CommonToolbarHeader from '../Header/CommonToolbarHeader';
import LabelWithRequired from '../Label/LabelWithRequired';
import { formatNumberFinal } from '@/app/utils';
import { useStaffService } from '@/app/hooks/useStaffService';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { useCart } from '@/app/context/cartContext';
import { useCustomerService } from '@/app/hooks/useCustomerService';
import { emailRule, phoneNumberRule, requiredRule } from '@/app/utils/ruleForm';
import { CustomerWithBaseUser } from '@/app/types/customer';
// import { District, Province, Ward } from '@/app/types/address';
import { ButtonCommon } from '../Button/ButtonCommon';
import { checkCode, createCode } from '@/app/libs/api/sequenceApi';
import AutoCompleteCommon from '../AutoComplete/AutoComplete';
import { useConfirmReturn } from '@/app/hooks/useConfirmReturn';
import { PaymentCartStatusEnum } from '@/app/types/cart';
import { MethodReceive } from '@/app/types';
import { useSessionReady } from '@/app/hooks/useSessionReady';
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);
interface OrderFormSectionProps {
  form: FormInstance;
  barcode: string;
  customerName: string;
  rankName: string;
  rankKey: MemberRankType;
  point: number;
  typeOrder: string;
  setMemberDiscount: React.Dispatch<React.SetStateAction<number>>;
  setMemberPoints: React.Dispatch<React.SetStateAction<number>>;
  setQuantityDateRental?: React.Dispatch<React.SetStateAction<number>>;
  // provinceData: Province[];
  // districtData: District[];
  // wardData: Ward[];
  // setSelectedProvince: React.Dispatch<React.SetStateAction<string | undefined>>;
  // setSelectedDistrict: React.Dispatch<React.SetStateAction<string | undefined>>;
  // selectedProvince: string | undefined;
  // selectedDistrict: string | undefined;
}

export default function OrderFormSection({
  form,
  barcode,
  customerName,
  rankName,
  rankKey,
  typeOrder,
  setMemberDiscount,
  setQuantityDateRental,
  // provinceData,
  // districtData,
  // wardData,
  // setSelectedProvince,
  // setSelectedDistrict,
  // selectedProvince,
  // selectedDistrict,
  setMemberPoints,
}: OrderFormSectionProps) {
  const { useGetStaffs } = useStaffService();
  const { useGetCustomers } = useCustomerService();
  const { cartStatus, activeCartId, formData, idOrder } = useCart();
  const [fakeName, setFakeName] = useState<string>('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerWithBaseUser | null>(null);
  const { getIdFilter, role, id } = useSessionReady();
  const { data: dataStaff, isLoading: loadingStaff } = useGetStaffs({
    include: 'BaseUser',
    limit: 'unlimited',
  });
  const { data: dataCustomer, isLoading: loadingCustomer } = useGetCustomers({
    include: 'BaseUser.Ward|MemberRank|Orders',
    limit: 'unlimited',
    ...getIdFilter({ fieldName: 'createdById' }),
  });
  const {
    // Data
    order,
  } = useConfirmReturn({ orderId: idOrder ?? null });

  // const provinceOptions =
  //   provinceData
  //     ?.sort((a, b) => {
  //       if (a.name === 'Thành phố Hồ Chí Minh') return -1;
  //       if (b.name === 'Thành phố Hồ Chí Minh') return 1;
  //       return 0;
  //     })
  //     .map((item) => ({ label: item.name, value: item.id })) || [];

  // const districtOptions = districtData?.map((item) => ({ label: item.name, value: item.id })) || [];

  // const wardOptions = wardData?.map((item) => ({ label: item.name, value: item.id })) || [];

  // const handleChange = (field: string, value: string) => {
  //   const findLabel = (opts: { label: string; value: string }[]) => opts.find((opt) => opt.value === value)?.label;

  //   if (field === 'city') {
  //     setSelectedProvince(value);
  //     setSelectedDistrict(undefined);
  //     form.setFieldsValue({
  //       district: undefined,
  //       province: undefined,
  //       cityName: findLabel(provinceOptions),
  //     });
  //   } else if (field === 'district') {
  //     setSelectedDistrict(value);
  //     form.setFieldsValue({
  //       province: undefined,
  //       districtName: findLabel(districtOptions),
  //     });
  //   } else if (field === 'province') {
  //     form.setFieldsValue({
  //       provinceName: findLabel(wardOptions),
  //     });
  //   }
  // };

  const emailNotDuplicateRule = (dataCustomerRows: CustomerWithBaseUser[]) => ({
    validator(_: unknown, value: string) {
      if (!value) return Promise.resolve();

      const emailExists = dataCustomerRows.some(
        (customer) => customer.BaseUser.email && customer.BaseUser.email.toLowerCase() === value.toLowerCase()
      );
      const currentValues = form.getFieldsValue(true);
      return emailExists && currentValues.customerId === currentValues.customerName
        ? Promise.reject(new Error('Email đã tồn tại trong danh sách khách hàng cũ!'))
        : Promise.resolve();
    },
  });
  const numberNotDuplicateRule = (dataCustomerRows: CustomerWithBaseUser[]) => ({
    validator(_: unknown, value: string) {
      if (!value) return Promise.resolve();

      const emailExists = dataCustomerRows.some(
        (customer) =>
          customer.BaseUser.phoneNumber && customer.BaseUser.phoneNumber.toLowerCase() === value.toLowerCase()
      );
      const currentValues = form.getFieldsValue(true);
      return emailExists && currentValues.customerId === currentValues.customerName
        ? Promise.reject(new Error('Số điện thoại đã tồn tại trong danh sách khách hàng cũ!'))
        : Promise.resolve();
    },
  });
  const handleSelectStaff = React.useCallback(
    (selectedBaseUserId: string) => {
      const selectedStaff = dataStaff?.rows?.find((staff) => staff.id === selectedBaseUserId);

      if (selectedStaff) {
        form.setFieldsValue({
          nameStaff: selectedStaff.BaseUser.name,
          codeStaff: selectedStaff.BaseUser.code,
          phoneStaff: selectedStaff.BaseUser.phoneNumber,
          shift: 'Ca 1',
        });
      }
    },
    [dataStaff, form]
  );
  const handleDateChange = React.useCallback(() => {
    const start = form.getFieldValue('rentalStartDate');
    const end = form.getFieldValue('rentalEndDate');

    if (dayjs.isDayjs(start) && dayjs.isDayjs(end)) {
      const diff = end.diff(start, 'day');
      const days = diff >= 0 ? diff + 1 : 0;

      form.setFieldsValue({
        rentalPeriod: days > 0 ? `${days} ngày` : '',
      });

      if (setQuantityDateRental) {
        setQuantityDateRental(days);
      }
    } else {
      form.setFieldsValue({
        rentalPeriod: '',
      });
    }
  }, [form]);

  const handleGenerateCode = async () => {
    try {
      const response = await createCode({ code: 'OD' });
      if (response?.data) {
        form.setFieldsValue({ code: response.data });
      }
    } catch (error) {
      console.error('Lỗi tạo mã:', error);
    }
  };
  const handleSelectCustomer = (value: string | number) => {
    const stringValue = String(value);
    const customer = dataCustomer?.rows.find((customer) => customer.id === stringValue);
    setSelectedCustomer(customer ?? null);

    const currentValues = form.getFieldsValue(true);
    const newCustomerValues = customer
      ? {
          customerId: customer.id,
          customerName: customer.BaseUser.name,
          customerPhone: customer.BaseUser.phoneNumber,
          customerEmail: customer.BaseUser.email,
          customerAddress: customer.BaseUser.address,
          memberDiscount: customer.MemberRank?.discount,
          memberPoints: customer.points,
          memberRankKey: customer.MemberRank?.key,
          memberRankName: customer.MemberRank?.name,
        }
      : {
          customerPhone: currentValues.customerPhone,
          customerId: stringValue,
          customerName: stringValue,
          customerEmail: currentValues.customerEmail,
          customerAddress: currentValues.customerAddress,
          memberDiscount: 0,
          memberPoints: 0,
          memberRankKey: 'MEMBERSHIP',
          memberRankName: 'Member Ship',
        };

    setFakeName(newCustomerValues.customerName);
    setMemberDiscount(newCustomerValues.memberDiscount ?? 0);
    setMemberPoints(newCustomerValues.memberPoints ?? 0);
    form.setFieldsValue(newCustomerValues);
  };
  const handleSelectPhoneNumber = (value: string | number) => {
    const stringValue = String(value);
    const customer = dataCustomer?.rows.find((customer) => customer.BaseUser.phoneNumber === stringValue);
    setSelectedCustomer(customer ?? null);
    const currentValues = form.getFieldsValue(true);
    const newCustomerValues = customer
      ? {
          customerId: customer.id,
          customerName: customer.BaseUser.name,
          customerPhone: customer.BaseUser.phoneNumber,
          customerEmail: customer.BaseUser.email,
          customerAddress: customer.BaseUser.address,
          memberDiscount: customer.MemberRank?.discount,
          memberRankKey: customer.MemberRank?.key,
          memberRankName: customer.MemberRank?.name,
          memberPoints: customer.points,
        }
      : {
          customerId: currentValues.customerName,
          customerName: currentValues.customerName,
          customerPhone: stringValue,
          customerEmail: currentValues.customerEmail,
          customerAddress: currentValues.customerAddress,
          memberDiscount: 0,
          memberPoints: 0,
          memberRankKey: 'MEMBERSHIP',
          memberRankName: 'Member Ship',
        };
    setFakeName(newCustomerValues.customerName);
    setMemberDiscount(newCustomerValues.memberDiscount ?? 0);
    setMemberPoints(newCustomerValues.memberPoints ?? 0);
    form.setFieldsValue(newCustomerValues);
  };
  React.useEffect(() => {
    if (dataStaff?.rows?.length) {
      const firstStaff = dataStaff.rows?.find((staff) => staff.id === id);
      form.setFieldsValue({
        staffId: firstStaff?.id,
        nameStaff: firstStaff?.BaseUser.name,
        codeStaff: firstStaff?.BaseUser.code,
        phoneStaff: firstStaff?.BaseUser.phoneNumber,
        shift: 'Ca 1',
      });
    }
  }, [dataStaff, form]);
  useEffect(() => {
    setFakeName(customerName);
  }, [customerName]);
  useEffect(() => {
    const generateCodeIfNeeded = async () => {
      if (formData?.code === '' || !formData?.code) {
        try {
          const response = await createCode({ code: 'OD' });
          if (response?.data) {
            form.setFieldsValue({ code: response.data });
          }
        } catch (error) {
          console.error('Error generating code:', error);
        }
      }
    };
    generateCodeIfNeeded();
  }, [formData]);
  useEffect(() => {
    const timeout = setTimeout(() => {
      const staffId = form.getFieldValue('staffId');
      form.setFieldValue('createdTime', dayjs(new Date()));
      handleSelectStaff(staffId);
      handleDateChange();
    }, 0);

    return () => clearTimeout(timeout);
  }, [form, handleDateChange, handleSelectStaff, cartStatus, activeCartId]);

  return (
    <div className='flex flex-col gap-6 h-full'>
      <div>
        <CommonToolbarHeader
          items={[
            { label: 'Mã đơn hàng:', value: barcode },
            { label: 'Tên khách hàng:', value: order?.Customer?.BaseUser.name || fakeName },
            {
              label: 'Điểm tích luỹ',
              value: `${formatNumberFinal((order?.Customer?.points || selectedCustomer?.points) ?? 0)}`,
            },
          ]}
          color={order?.Customer?.MemberRank?.color || selectedCustomer?.MemberRank?.color}
          memberRankKey={(order?.Customer?.MemberRank?.key || selectedCustomer?.MemberRank?.key) ?? rankKey}
          memberRankName={(order?.Customer?.MemberRank?.name || selectedCustomer?.MemberRank?.name) ?? rankName}
        />
      </div>
      <div className='bg-white px-6 py-3'>
        <h1 className='text-[15px] 2xl:text-[18px] 2xl:leading-7 text-black font-bold mb-3'>Thông tin đơn hàng</h1>
        <div className='px-6'>
          <Form
            initialValues={{
              isSaveCustomer: true,
            }}
            form={form}
            layout='vertical'
            className='px-6'
          >
            <Row gutter={[24, 12]}>
              <Col span={8}>
                <Form.Item name='customerName' className='!hidden'>
                  <InputCommon twSize='sm' disabled type='text' placeholder='Nhập họ tên...' className='!px-3 ' />
                </Form.Item>
                <Form.Item
                  label={<LabelWithRequired label='Họ và tên' />}
                  required={false}
                  name='customerId'
                  rules={[requiredRule('Họ và tên')]}
                  className='!mb-0'
                >
                  <AutoCompleteCommon
                    sizeSelect='sm'
                    loading={loadingCustomer}
                    placeholderSelect='Chọn hoặc nhập vào họ tên'
                    options={dataCustomer?.rows.map((customer) => ({
                      label: customer.BaseUser.name,
                      value: customer.id,
                    }))}
                    onChange={(val) => {
                      const matched = dataCustomer?.rows.find((customer) => customer.id === val);
                      if (matched) {
                        setFakeName(matched.BaseUser.name);
                        form.setFieldValue('customerName', matched.BaseUser.name);
                      } else {
                        setFakeName(val as string);
                        form.setFieldValue('customerName', val as string);
                      }
                      form.setFieldsValue({ customerId: val });
                    }}
                    onSelect={(val) => {
                      handleSelectCustomer(val);
                    }}
                  />
                </Form.Item>
              </Col>

              <Col span={8} />
              <Col span={8} />

              <Col span={8}>
                <Form.Item
                  label={<LabelWithRequired label='Mã đơn hàng' />}
                  required={false}
                  name='code'
                  rules={[
                    requiredRule('Mã đơn hàng'),
                    {
                      validator: async (_, value) => {
                        if (!value) return Promise.resolve();
                        const res = await checkCode({
                          table: 'Products',
                          field: 'code',
                          value,
                        });
                        if (res?.existed) {
                          return Promise.reject('Mã đơn hàng đã tồn tại!');
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                  className='!mb-0'
                >
                  <InputCommon
                    twSize='sm'
                    disabled
                    type='text'
                    placeholder='Nhập vào mã...'
                    className='!px-3 '
                    variantStatus='generate'
                    addonAfterNode={
                      <ButtonCommon
                        className='bg-transparent text-[var(--primaryColor500)] font-bold'
                        onClick={handleGenerateCode}
                      >
                        Generate
                      </ButtonCommon>
                    }
                  />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label={<LabelWithRequired label='Số điện thoại' />}
                  required={false}
                  name='customerPhone'
                  rules={[
                    requiredRule('Số điện thoại'),
                    phoneNumberRule(),
                    numberNotDuplicateRule(dataCustomer?.rows || []),
                  ]}
                  className='!mb-0'
                >
                  <AutoCompleteCommon
                    sizeSelect='sm'
                    loading={loadingCustomer}
                    placeholderSelect='Nhập vào số điện thoại'
                    options={dataCustomer?.rows.map((customer) => ({
                      label: customer.BaseUser.phoneNumber,
                      value: customer.BaseUser.phoneNumber,
                    }))}
                    onChange={handleSelectPhoneNumber}
                  />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label='Email'
                  required={false}
                  name='customerEmail'
                  rules={[emailRule(), emailNotDuplicateRule(dataCustomer?.rows || [])]}
                  className='!mb-0'
                >
                  <InputCommon twSize='sm' type='text' placeholder='Nhập vào Email' className='!px-3' />
                </Form.Item>
              </Col>
              {/* {['city', 'district', 'province'].map((field) => (
                <Col span={8} key={field}>
                  <Form.Item
                    label={field === 'city' ? 'Thành phố' : field === 'district' ? 'Quận' : 'Phường'}
                    name={field}
                    className='!mb-0'
                  >
                    <SelectCommon
                      sizeSelect='sm'
                      placeholderSelect={`Chọn ${
                        field === 'city' ? 'thành phố' : field === 'district' ? 'quận' : 'phường'
                      }`}
                      options={
                        field === 'city' ? provinceOptions : field === 'district' ? districtOptions : wardOptions
                      }
                      selectType='filterSelect'
                      onChange={(value) => handleChange(field, value)}
                      disabled={
                        (field === 'district' && !selectedProvince) || (field === 'province' && !selectedDistrict)
                      }
                    />
                  </Form.Item>
                </Col>
              ))} */}
              <Col span={24}>
                <Form.Item label='Số nhà, tên đường' name='customerAddress' className='!mb-0'>
                  <InputCommon twSize='sm' type='text' placeholder='Nhập số nhà và tên đường' className='!px-3' />
                </Form.Item>
              </Col>

              <Col span={24}>
                <Form.Item name='isSaveCustomer' valuePropName='checked' className='!mb-0'>
                  <Checkbox checked disabled>
                    Lưu thông tin khách hàng
                  </Checkbox>
                </Form.Item>
              </Col>
              {typeOrder === 'RENT' && (
                <>
                  <Col span={8}>
                    <Form.Item
                      label={<LabelWithRequired label='Ngày thuê' />}
                      required={false}
                      name='rentalStartDate'
                      className='!mb-0'
                      rules={[
                        {
                          validator: (_, value) => {
                            const endDate = form.getFieldValue('rentalEndDate');
                            if (!value || !endDate || value.isSameOrBefore(endDate, 'day')) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('Ngày thuê không được lớn hơn ngày trả'));
                          },
                        },
                        requiredRule('Ngày thuê'),
                      ]}
                    >
                      <DatePicker
                        className='w-full h-[38px]'
                        placeholder='Chọn ngày thuê'
                        format='DD/MM/YYYY'
                        // disabledDate={(current) => current && current < dayjs().startOf('day')}
                        onChange={(date) => {
                          if (date) {
                            const dateWithHour = date.hour(12).minute(0).second(0);
                            form.setFieldsValue({ rentalStartDate: dateWithHour });
                            handleDateChange();
                          } else {
                            form.setFieldsValue({ rentalStartDate: undefined });
                            handleDateChange();
                          }
                        }}
                        suffixIcon={<CalendarBlank className='text-[var(--textBlack100)]' />}
                      />
                    </Form.Item>
                  </Col>

                  <Col span={8}>
                    <Form.Item
                      label={<LabelWithRequired label='Ngày trả' />}
                      required={false}
                      name='rentalEndDate'
                      rules={[
                        {
                          validator: (_, value) => {
                            const startDate = form.getFieldValue('rentalStartDate');
                            if (!value || !startDate || value.isSameOrAfter(startDate, 'day')) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('Ngày trả không được nhỏ hơn ngày thuê'));
                          },
                        },
                        requiredRule('Ngày trả'),
                      ]}
                      className='!mb-0'
                    >
                      <DatePicker
                        className='w-full h-[38px]'
                        placeholder='Chọn ngày trả'
                        onChange={(date) => {
                          if (date) {
                            const dateWithHour = date.hour(12).minute(0).second(0);
                            form.setFieldsValue({ rentalEndDate: dateWithHour });
                            handleDateChange();
                          } else {
                            form.setFieldsValue({ rentalEndDate: undefined });
                            handleDateChange();
                          }
                        }}
                        // disabledDate={(current) => current && current < dayjs().startOf('day')}
                        format='DD/MM/YYYY'
                        suffixIcon={<CalendarBlank className='text-[var(--textBlack100)]' />}
                      />
                    </Form.Item>
                  </Col>

                  <Col span={8}>
                    <Form.Item
                      label={<LabelWithRequired label='Thời gian thuê' />}
                      required={false}
                      name='rentalPeriod'
                      className='!mb-0'
                      rules={[requiredRule('Thời gian thuê')]}
                    >
                      <InputCommon
                        twSize='sm'
                        type='text'
                        placeholder='Nhập thời gian thuê'
                        disabled
                        className='!px-3'
                      />
                    </Form.Item>
                  </Col>
                </>
              )}

              <Col span={24}>
                <Form.Item label='Mô tả' name='description' className='!mb-0'>
                  <InputCommon twSize='sm' type='textarea' placeholder='Nhập mô tả đơn hàng...' />
                </Form.Item>
              </Col>

              <Col span={24}>
                <p className='font-semibold mb-2'>Phương thức giao hàng</p>
                <Form.Item
                  name='receiveMethod'
                  rules={[{ required: true, message: 'Vui lòng chọn phương thức giao hàng' }]}
                  className='mb-3'
                >
                  <Radio.Group disabled={cartStatus !== PaymentCartStatusEnum.Pending} className='flex flex-wrap gap-4'>
                    <Radio value={MethodReceive.STORE}>Nhận tại cửa hàng</Radio>
                    <Radio value={MethodReceive.DELIVERY}>Giao hàng</Radio>
                  </Radio.Group>
                </Form.Item>
                {/* <Form.Item name='isNotify' valuePropName="checked"  className='!mb-0'>
                <Checkbox checked>Thông báo nhắc trả hàng trước 1 ngày qua Zalo</Checkbox>
              </Form.Item> */}
              </Col>
            </Row>
          </Form>
        </div>
      </div>

      <Form form={form} layout='vertical' className='px-6'>
        <Row gutter={[24, 12]}>
          <Col span={8}>
            <Form.Item
              label={<LabelWithRequired label='Họ và tên' />}
              required={false}
              name='staffId'
              className='!mb-0'
              rules={[requiredRule('Thông tin nhân viên')]}
              hidden
            >
              <SelectCommon
                loading={loadingStaff}
                sizeSelect='sm'
                placeholderSelect='Chọn nhân viên'
                onChange={handleSelectStaff}
                options={dataStaff?.rows.map((staff) => ({
                  label: staff.BaseUser.name,
                  value: staff.id,
                }))}
                selectType='filterSelect'
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label='Mã nhân viên'
              required={false}
              name='codeStaff'
              className='!mb-0'
              hidden
              // rules={[requiredRule('Mã nhân viên')}
            >
              <InputCommon twSize='sm' type='text' placeholder='Nhập mã nhân viên' disabled className='!px-3' />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label='Số điện thoại' required={false} name='phoneStaff' className='!mb-0' hidden>
              <InputCommon
                twSize='sm'
                type='text'
                placeholder='Nhập sô điện thoại nhân viên'
                disabled
                className='!px-3'
              />
            </Form.Item>
          </Col>
          <Col span={8} className='!hidden'>
            <Form.Item label={<LabelWithRequired label='Ca' />} required={false} name='shift' className='!mb-0' hidden>
              <SelectCommon sizeSelect='sm' placeholderSelect='Chọn ca làm' options={[]} selectType='filterSelect' />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              label={<LabelWithRequired label='Ngày tạo đơn' />}
              required={false}
              name='createdTime'
              className='!mb-0'
              hidden
            >
              <DatePicker
                disabled
                className='w-full h-[38px]'
                placeholder='Chọn ngày tạo'
                format='DD/MM/YYYY HH:mm:ss'
                suffixIcon={<CalendarBlank className='text-[var(--textBlack100)]' />}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
}

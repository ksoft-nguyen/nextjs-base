import { AddCustomerModalProps } from '@/app/types/customer';
import { Col, Flex, Form, Modal, Row } from 'antd';
import LabelWithRequired from '../Label/LabelWithRequired';
import { emailRules, phoneNumberRule, requiredDanhMucCode, requiredRule, requireName } from '@/app/utils/ruleForm';
import { InputCommon } from '../Input/InputCommon';
import { ButtonCommon } from '../Button/ButtonCommon';

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  isOpen,
  onCancel,
  onSubmit,
  onGenerate,
  form,
  isLoading,
  editMode,
}) => {
  const handleGenerateCode = async () => {
    try {
      const data = (await onGenerate()) as unknown as {
        data: string;
      };
      form.setFieldValue('code', data?.data);
    } catch (error) {
      console.log(error);
    }
  };
  const handleSubmit = () => {
    try {
      form
        .validateFields()
        .then((values) => {
          onSubmit({
            ...values,
            baseUserInfo: {
              email: values.email,
              phoneNumber: values.phoneNumber,
              name: values.name,
              code: values.code,
              address: values.address,
              description: values.description,
            },
          });
        })
        .catch((error) => {
          console.log(error);
        });
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <>
      <Modal
        open={isOpen}
        onCancel={onCancel}
        footer={null}
        width={1800}
        centered
        className='add-category-modal'
        closeIcon={null}
        title={
          <div className='flex flex-col bg-white py-[12px] px-[24px] rounded-lg gap-2'>
            <h2 className='text-[20px] font-bold leading-[24px]'>
              {editMode ? 'CẬP NHẬT KHÁCH HÀNG' : 'TẠO KHÁCH HÀNG MỚI'}
            </h2>
            <p className='text-[14px] leading-[20px] text-[var(--textBlack56)] font-normal'>
              Vui lòng điền đầy đủ thông tin {editMode ? 'để cập nhật khách hàng' : 'trước khi thêm khách hàng mới'}
            </p>
          </div>
        }
      >
        <Form form={form} layout='vertical' className='w-full'>
          <Flex vertical gap={12}>
            <Form.Item
              label={<LabelWithRequired label='Tên khách hàng' />}
              required={false}
              name='name'
              rules={[requireName]}
              style={{ marginBottom: 0 }}
            >
              <InputCommon
                variantStatus='underline'
                type='label'
                //   disabled={!isEdit || isInactive}
                placeholder='Nhập vào tên khách hàng'
              />
            </Form.Item>
            <Row gutter={[24, 12]}>
              <Col span={6}>
                <Form.Item
                  label={<LabelWithRequired label='Mã khách hàng' />}
                  name='code'
                  style={{ marginBottom: 0, width: '100%' }}
                  layout='vertical'
                  rules={[requiredDanhMucCode]}
                >
                  <InputCommon
                    type='text'
                    placeholder='Nhập mã...'
                    disabled={isLoading}
                    addonAfterNode={
                      <ButtonCommon
                        color='barcode'
                        fullWidth
                        radius='rounded'
                        size='xs'
                        onClick={handleGenerateCode}
                        isDisabled={isLoading}
                        className={`${isLoading ? 'pointer-events-none' : ''}`}
                      >
                        Generate
                      </ButtonCommon>
                    }
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label={<LabelWithRequired label='Số điện thoại' />}
                  name='phoneNumber'
                  style={{ marginBottom: 0, width: '100%' }}
                  layout='vertical'
                  rules={[requiredRule('Số điện thoại'), phoneNumberRule()]}
                >
                  <InputCommon type='text' placeholder='Nhập số điện thoại...' disabled={isLoading} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label={<LabelWithRequired label='Gmail' />}
                  name='email'
                  style={{ marginBottom: 0, width: '100%' }}
                  layout='vertical'
                  rules={emailRules}
                >
                  <InputCommon type='text' placeholder='Nhập gmail...' disabled={isLoading} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={[24, 12]}>
              <Col span={6}>
                <Form.Item
                  label={'Thành phố'}
                  name='provinces'
                  style={{ marginBottom: 0, width: '100%' }}
                  layout='vertical'
                >
                  <InputCommon type='text' placeholder='Nhập thành phố...' disabled={true} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label={'Quận'} name='district' style={{ marginBottom: 0, width: '100%' }} layout='vertical'>
                  <InputCommon type='text' placeholder='Nhập quận...' disabled={true} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label={'Phường'} name='ward' style={{ marginBottom: 0, width: '100%' }} layout='vertical'>
                  <InputCommon type='text' placeholder='Nhập mã...' disabled={true} />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item
                  label={'Số nhà, tên đường'}
                  name='address'
                  style={{ marginBottom: 0, width: '100%' }}
                  layout='vertical'
                >
                  <InputCommon type='text' placeholder='Nhập số nhà, tên đường...' disabled={isLoading} />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item
              label='Mô tả khách hàng'
              required={false}
              name='description'
              style={{ marginBottom: 0 }}
              layout='vertical'
            >
              <InputCommon type='textarea' placeholder='Nhập mô tả khách hàng...' />
            </Form.Item>
          </Flex>
        </Form>
        <div className='flex justify-center mt-8 gap-3'>
          <ButtonCommon
            color='none'
            size='md'
            radius='rounded'
            onClick={onCancel}
            className='text-[var(--textBlack100)]'
          >
            Hủy
          </ButtonCommon>
          <ButtonCommon color='primary' size='md' radius='rounded' onClick={handleSubmit} loading={isLoading}>
            {editMode ? 'Cập nhật khách hàng' : 'Thêm khách hàng'}
          </ButtonCommon>
        </div>
      </Modal>
    </>
  );
};
export default AddCustomerModal;

'use client';

import { Flex, Form, Layout, Spin } from 'antd';
import { useCategoryOperations } from '../hooks/useCategoryOperations';
import {
  ButtonCommon,
  ChildrenCategory,
  CollapseCommon,
  InputCommon,
  LabelWithRequired,
  StickyToolbarWrapper,
  ToolbarCategory,
  UploadImageCommon,
} from '../components';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CategoryRecord } from '../types/categories';
import { requiredDanhMucCode, requireName } from '../utils/ruleForm';

import React from 'react';
import { categoryApiService } from '../services/categoryService';
import { SpinnerGap } from '@phosphor-icons/react';
const { Content } = Layout;
const CreateCategory = ({ params }: { params?: Promise<{ id: string }> }) => {
  const id = params && React.use(params)?.id;
  const route = useRouter();
  const [form] = Form.useForm();
  const nameCategory = Form.useWatch('name', form);
  const code = Form.useWatch('code', form);
  const [imagesData, setImagesData] = useState<{ filePath: string; name: string }[]>([]);
  const { isLoading, handleSubmit, generateNewCode, handleEdit, contextHolder } = useCategoryOperations();
  const { data: categoryDetail, isLoading: isLoadingDetail } = id
    ? categoryApiService.useGetByIdCategoryQuery({
        id: id as string,
        query: {
          include: 'children',
        },
      })
    : { data: null };
  const [isActive, setIsActive] = useState<boolean>(true);
  const [childrenCategory, setChildrenCategory] = useState<CategoryRecord[]>([]);
  const [hasGeneratedInitialCode, setHasGeneratedInitialCode] = useState(false);
  const handleCreate = () => {
    try {
      form
        .validateFields()
        .then((values) => {
          handleSubmit({
            ...values,
            filePath: imagesData[0]?.filePath || '',
            isActive,
            subCategoriesInfo: childrenCategory || [],
          });
        })
        .catch((error) => {
          console.log(error);
        });
    } catch (error) {
      console.log(error);
    }
  };
  const handleGenerateCode = async () => {
    try {
      const data = (await generateNewCode()) as unknown as {
        data: string;
      };
      form.setFieldValue('code', data?.data);
    } catch (error) {
      console.log(error);
    }
  };
  const initData = useCallback(() => {
    try {
      if (categoryDetail?.success) {
        form.setFieldsValue(categoryDetail?.data);
        setImagesData(categoryDetail?.data?.filePath ? [{ filePath: categoryDetail?.data?.filePath, name: '' }] : []);
        handleEdit(categoryDetail?.data as unknown as CategoryRecord);
        setChildrenCategory((categoryDetail?.data?.children as unknown as CategoryRecord[]) || []);
      }
    } catch (error) {
      console.log(error);
    }
  }, [categoryDetail, form, handleEdit]);
  useEffect(() => {
    if (categoryDetail) {
      initData();
    }
  }, [categoryDetail, initData]);
  // Effect for generating code on first render (new customer only)
  useEffect(() => {
    const shouldGenerateCode =
      !id && // Not editing existing customer
      !isLoading && // Not currently loading
      !hasGeneratedInitialCode && // Haven't generated code yet
      !form.getFieldValue('code'); // No code already set

    if (shouldGenerateCode) {
      setHasGeneratedInitialCode(true);
      handleGenerateCode();
    }
  }, [id, isLoading, hasGeneratedInitialCode, form]);
  return (
    <>
      <Spin
        spinning={isLoading || (id ? isLoadingDetail : false)}
        indicator={
          <SpinnerGap className='text-[var(--primaryColor500)] animate-spin' style={{ width: 32, height: 32 }} />
        }
      >
        {contextHolder}
        <Layout className='relative'>
          <StickyToolbarWrapper>
            <ToolbarCategory
              isActive={isActive}
              isEdit={id ? true : false}
              nameCategory={nameCategory}
              code={code}
              onPublish={handleCreate}
              onActive={setIsActive}
              onCancel={() => {
                route.push('/management/category');
                form.resetFields();
              }}
              isLoading={isLoading}
            />
          </StickyToolbarWrapper>
          <Content className='py-4 bg-[var(--bgGreyEy)]'>
            <div className='bg-[var(--textWhite)] mb-[8px]'>
              <CollapseCommon size='md' collapseKey='1' title='Thông tin danh mục'>
                <Form form={form} layout='vertical' className='w-full'>
                  <Flex vertical gap={12}>
                    <Form.Item
                      label={<LabelWithRequired label='Tên danh mục' />}
                      required={false}
                      name='name'
                      rules={[requireName]}
                      style={{ marginBottom: 0 }}
                    >
                      <InputCommon
                        variantStatus='underline'
                        type='label'
                        //   disabled={!isEdit || isInactive}
                        placeholder='Nhập vào tên danh mục'
                      />
                    </Form.Item>
                    <Form.Item
                      label={<LabelWithRequired label='Mã danh mục' />}
                      name='code'
                      style={{ marginBottom: 0, width: '420px' }}
                      layout='vertical'
                      rules={[requiredDanhMucCode]}
                    >
                      <InputCommon
                        type='text'
                        placeholder='Nhập vào mã...'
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
                    <Form.Item
                      label='Mô tả danh mục'
                      required={false}
                      name='description'
                      style={{ marginBottom: 0 }}
                      layout='vertical'
                    >
                      <InputCommon type='textarea' placeholder='Nhập mô tả danh mục...' />
                    </Form.Item>
                    <UploadImageCommon
                      maxCount={1}
                      maxSizeMb={5}
                      setImagesData={setImagesData}
                      imagesData={imagesData}
                      title='Chọn hoặc kéo thả hình ảnh danh mục vào đây...'
                    />
                  </Flex>
                </Form>
              </CollapseCommon>
            </div>
            <div className='bg-[var(--textWhite)]'>
              <CollapseCommon collapseKey='4' title='Danh mục con'>
                <ChildrenCategory data={childrenCategory} setData={setChildrenCategory} isLoading={isLoading} />
              </CollapseCommon>
            </div>
          </Content>
        </Layout>
      </Spin>
    </>
  );
};

export default CreateCategory;

"use client"
import type React from "react"
import { useCallback, useEffect, useState } from "react"
import { Modal, Form, Flex } from "antd"
import type { AddCategoryModalProps, CategoryRecord } from "@/app/types/categories"
import LabelWithRequired from "../Label/LabelWithRequired"
import { requiredDanhMucCode, requireName } from "@/app/utils/ruleForm"
import { ButtonCommon, ChildrenCategory, CollapseCommon, InputCommon } from "../.."
// import { categoryApiService } from "@/app/services"
import { v4 as uuidv4 } from "uuid"
import { categoryApiService } from "@/app/services/categoryService"

const AddCategoryModal: React.FC<AddCategoryModalProps> = ({
  isOpen,
  onCancel,
  editMode = false,
  onSubmit,
  onGenerate,
  isLoading = false,
  form,
}) => {
  const id = form?.getFieldValue("id")
  // Always call the hook, but conditionally skip the query
  const { data: categoryDetail } = categoryApiService.useGetByIdCategoryQuery(
    {
      id: id as string,
      query: {
        include: "children",
      },
    },
    {
      skip: !id, // Skip the query when id is falsy
    },
  )

  const [childrenCategory, setChildrenCategory] = useState<CategoryRecord[]>([])
  const handleGenerateCode = async() =>{
    try {
      const data = await onGenerate() as unknown as {
        data: string;
      };
      form.setFieldValue('code', data?.data);
    } catch (error) {
      console.log(error);
    }
  }
  const handleSubmit = () => {
    try {
      form
        .validateFields()
        .then((values) => {
          onSubmit({
          ...values,
          subCategoriesInfo: childrenCategory || [],
        })
        })
        .catch((error) => {
          console.log(error);
        });
    } catch (error) {
      console.log(error)
    }
  }

  const initData = useCallback(() => {
    try {
      if (categoryDetail?.data?.children) {
        const newData = (categoryDetail.data.children as unknown as CategoryRecord[])?.map((item) => ({
          name: item?.name,
          description: item?.description,
          uuid: uuidv4(),
        }))
        setChildrenCategory(newData || [])
      }
    } catch (error) {
      console.log(error)
    }
  }, [categoryDetail?.data?.children])

  useEffect(() => {
    initData()
  }, [initData])

  return (
    <>
      <Modal
        open={isOpen}
        onCancel={onCancel}
        footer={null}
        width={1800}
        centered
        className="add-category-modal"
        closeIcon={null}
        title={
          <div className="flex flex-col bg-white py-[12px] px-[24px] rounded-lg gap-2">
            <h2 className="text-[20px] font-bold leading-[24px]">
              {editMode ? "CẬP NHẬT DANH MỤC" : "TẠO DANH MỤC MỚI"}
            </h2>
            <p className="text-[14px] leading-[20px] text-[var(--textBlack56)] font-normal">
              Vui lòng điền đầy đủ thông tin {editMode ? "để cập nhật danh mục" : "trước khi thêm danh mục mới"}
            </p>
          </div>
        }
      >
        <div className="bg-[var(--textWhite)]">
          <CollapseCommon size="md" collapseKey="1" title="Thông tin danh mục">
            <Form form={form} layout="vertical" className="w-full">
              <Flex vertical gap={12}>
                <Form.Item
                  label={<LabelWithRequired label="Tên danh mục" />}
                  required={false}
                  name="name"
                  rules={[requireName]}
                  style={{ marginBottom: 0 }}
                >
                  <InputCommon variantStatus="underline" type="label" placeholder="Nhập vào tên danh mục" />
                </Form.Item>
                <Form.Item
                  label={<LabelWithRequired label="Mã danh mục" />}
                  name="code"
                  style={{ marginBottom: 0, width: "420px" }}
                  layout="vertical"
                  rules={[requiredDanhMucCode]}
                >
                  <InputCommon
                    type="text"
                    placeholder="Nhập vào mã..."
                    disabled={isLoading}
                    addonAfterNode={
                      <ButtonCommon
                        color="barcode"
                        fullWidth
                        radius="rounded"
                        size="xs"
                        onClick={handleGenerateCode}
                        isDisabled={isLoading}
                        className={`${isLoading ? "pointer-events-none" : ""}`}
                      >
                        Generate
                      </ButtonCommon>
                    }
                  />
                </Form.Item>
                <Form.Item
                  label="Mô tả danh mục"
                  required={false}
                  name="description"
                  style={{ marginBottom: 0 }}
                  layout="vertical"
                >
                  <InputCommon type="textarea" placeholder="Nhập mô tả danh mục..." />
                </Form.Item>
              </Flex>
            </Form>
          </CollapseCommon>
        </div>
        <div className="bg-[var(--textWhite)]">
          <CollapseCommon collapseKey="4" title="Danh mục con">
            <ChildrenCategory data={childrenCategory} setData={setChildrenCategory} isLoading={isLoading} />
          </CollapseCommon>
        </div>
        <div className="flex justify-center mt-8 gap-3">
          <ButtonCommon color="none" size="md" radius="rounded" onClick={onCancel} className='text-[var(--textBlack100)]'>
            Hủy
          </ButtonCommon>
          <ButtonCommon color="primary" size="md" radius="rounded" onClick={handleSubmit} loading={isLoading}>
            {editMode ? "Cập nhật danh mục" : "Thêm danh mục"}
          </ButtonCommon>
        </div>
      </Modal>
    </>
  )
}

export default AddCategoryModal

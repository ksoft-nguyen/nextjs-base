"use client"
import { useCallback, useEffect, useState } from "react"
import type React from "react"

import { Check, Plus, X, PencilSimple, Trash } from "@phosphor-icons/react"
import { InputCommon } from "../../common/Input/InputCommon"
import type { CategoryRecord } from "@/app/types/categories"
import { v4 as uuidv4 } from "uuid"
import { ButtonCommon } from "../../common/Button/ButtonCommon"

const createEmptyCategory = (): CategoryRecord => ({
  uuid: uuidv4(),
  name: "",
  description: "",
})

interface ChildrenCategoryProps {
  data: CategoryRecord[]
  setData: (data: CategoryRecord[]) => void
  isLoading: boolean
}

interface ValidationErrors {
  [key: string]: {
    name?: string
    description?: string
  }
}

const ChildrenCategory: React.FC<ChildrenCategoryProps> = ({ data, setData }) => {
  const [categories, setCategories] = useState<CategoryRecord[]>([])
  const [editingUuid, setEditingUuid] = useState<string | undefined | null>("")
  const [originalData, setOriginalData] = useState<Record<string, CategoryRecord>>({})
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})

  const validateCategory = (category: CategoryRecord): { name?: string; description?: string } => {
    const errors: { name?: string; description?: string } = {}

    if (!category.name || category.name.trim() === "") {
      errors.name = "Tên danh mục không được để trống"
    } else if (category.name.trim().length < 2) {
      errors.name = "Tên danh mục phải có ít nhất 2 ký tự"
    } else if (category.name.trim().length > 50) {
      errors.name = "Tên danh mục không được vượt quá 50 ký tự"
    }

    // Check for duplicate names
    const duplicateCategory = categories.find(
      (cat) => cat.uuid !== category.uuid && cat?.name?.trim().toLowerCase() === category?.name?.trim().toLowerCase(),
    )
    if (duplicateCategory) {
      errors.name = "Tên danh mục đã tồn tại"
    }

    if (category.description && category.description.length > 200) {
      errors.description = "Ghi chú không được vượt quá 200 ký tự"
    }

    return errors
  }

  const handleChange = <K extends keyof CategoryRecord>(uuid: string | undefined, key: K, value: CategoryRecord[K]) => {
    setCategories((prev) => (prev || []).map((item) => (item.uuid === uuid ? { ...item, [key]: value } : item)))

    // Clear validation errors for this field when user starts typing
    if (uuid && validationErrors[uuid]) {
      setValidationErrors((prev) => ({
        ...prev,
        [uuid]: {
          ...prev[uuid],
          [key]: undefined,
        },
      }))
    }
  }
  const checkError = (uuid: string | undefined) => {
    if (!uuid) return
    const categoryToValidate = categories.find((cat) => cat.uuid === uuid)
    if (!categoryToValidate) return
    const errors = validateCategory(categoryToValidate)
    if (Object.keys(errors).length > 0) {
      setValidationErrors((prev) => ({
        ...prev,
        [uuid]: errors,
      }))
      return true;
    }
    return false;
  }
  const handleAdd = () => {
    // Check if there are any categories with empty names
    const categoriesWithEmptyNames = categories.filter((cat) => !cat.name || cat.name.trim() === "")

    if (categoriesWithEmptyNames.length > 0) {
      // Set validation errors for categories with empty names
      const newErrors: ValidationErrors = {}
      categoriesWithEmptyNames.forEach((cat) => {
        if (cat.uuid) {
          newErrors[cat.uuid] = {
            name: "Vui lòng điền tên danh mục trước khi thêm mới",
          }
        }
      })

      setValidationErrors((prev) => ({
        ...prev,
        ...newErrors,
      }))

      // Optionally, you can also show a general error message
      // You could add a toast notification here if you have one
      console.warn("Vui lòng hoàn thành các danh mục hiện tại trước khi thêm mới")
      return
    }

    // If all existing categories have names, proceed to add new category
    const newItem = createEmptyCategory()
    setCategories((prev) => [...(prev || []), newItem])
    setEditingUuid(newItem.uuid)
  }

  const handleRemove = (uuid: string | undefined) => {
    if (!uuid) return
    const newData = categories.filter((item) => item.uuid !== uuid)
    setCategories(newData)
    setData(newData)
    setEditingUuid(null)
    // Remove validation errors for this item
    setValidationErrors((prev) => {
      const newErrors = { ...prev }
      delete newErrors[uuid]
      return newErrors
    })
  }

  const handleSubmit = (uuid: string | undefined) => {
    if (!uuid) return
    if(checkError(uuid)) return;
    // Clear validation errors for this item
    setValidationErrors((prev) => {
      const newErrors = { ...prev }
      delete newErrors[uuid]
      return newErrors
    })

    setData(categories)
    setEditingUuid(null)
  }

  const handleEdit = (uuid: string | undefined) => {
    if (!uuid) return

    // Save current state before editing
    const current = categories.find((c) => c.uuid === uuid)
    if (current) {
      setOriginalData((prev) => ({ ...prev, [uuid]: { ...current } }))
    }

    setEditingUuid(uuid)

    // Clear any existing validation errors for this item
    if (validationErrors[uuid]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[uuid]
        return newErrors
      })
    }
  }

  const handleCancel = (uuid: string | undefined) => {
    if (!uuid) return

    // If this is a new item (not in originalData), remove it completely
    if (!originalData[uuid]) {
      const newData = categories.filter((item) => item.uuid !== uuid)
      setCategories(newData)
      setData(newData)
    } else {
      // If it's an existing item, revert to original data
      setCategories((prev) => prev.map((item) => (item.uuid === uuid ? { ...originalData[uuid] } : item)))
    }

    setEditingUuid(null)

    // Clear validation errors for this item
    if (uuid && validationErrors[uuid]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[uuid]
        return newErrors
      })
    }
  }

  const mapData = useCallback(() => {
    try {
      const newData = data?.map((item) => ({
        ...item,
        uuid: uuidv4(),
      }))
      setCategories(newData)
      setOriginalData((prev) => ({
        ...prev,
        ...newData?.reduce((acc, item) => ({ ...acc, [item.uuid]: item }), {}),
      }))
    } catch (error) {
      console.log("Map data for children category error: ", error)
    }
  },[data])

  useEffect(() => {
    mapData()
  }, [data, mapData])

  return (
    <div className="space-y-4">
      {categories?.map((item) => {
        const isEditing = editingUuid === item.uuid
        const itemErrors = validationErrors[item.uuid || ""] || {}

        return (
          <div
            key={item.uuid}
            className="flex flex-wrap items-start justify-between gap-3 bg-[var(--bgBlackOpacity5)] rounded-[16px] p-3"
          >
            {/* Name */}
            <div className="min-w-[214px] flex-1">
              <label className="text-sm text-[var(--textBlack56)] font-medium">Tên danh mục con</label>
              {isEditing ? (
                <div className="space-y-1">
                  <InputCommon
                    type="text"
                    placeholder="Tên danh mục"
                    value={item.name}
                    onChange={(e) => handleChange(item.uuid, "name", e.target.value)}
                    className={`!px-3 bg-transparent ${itemErrors.name ? "border-[var(--colorRed)]" : ""}`}
                    fullWidth
                  />
                  {itemErrors.name && <p className="text-xs text-[var(--colorRed)] mt-1">{itemErrors.name}</p>}
                </div>
              ) : (
                <div className="mt-2 p-2 min-h-[40px] flex items-center">
                  <span className={`text-sm ${item.name ? "text-[var(--textBlack)]" : "text-[var(--textBlack56)]"} font-medium`}>{item.name || "Chưa có tên"}</span>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm text-[var(--textBlack56)] font-medium">Ghi chú</label>
              {isEditing ? (
                <div className="space-y-1">
                  <InputCommon
                    type="text"
                    placeholder="Ghi chú..."
                    value={item.description}
                    onChange={(e) => handleChange(item.uuid, "description", e.target.value)}
                    className={`!px-3 bg-transparent ${itemErrors.description ? "border-[var(--colorRed)]" : ""}`}
                    fullWidth
                  />
                  {itemErrors.description && <p className="text-xs text-[var(--colorRed)] mt-1">{itemErrors.description}</p>}
                </div>
              ) : (
                <div className="mt-2 p-2 min-h-[40px] flex items-center">
                  <span className={`text-sm ${item.description ? "text-[var(--textBlack)]" : "text-[var(--textBlack56)]"} font-medium`}>{item.description || "Không có ghi chú"}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-6">
              {isEditing ? (
                <>
                  <Check
                    onClick={() => handleSubmit(item.uuid)}
                    style={{
                      fontSize: 20,
                      color: "var(--sematicSuccessColor500)",
                      cursor: "pointer",
                    }}
                  />
                  <X
                    onClick={() => handleCancel(item?.uuid)}
                    style={{
                      fontSize: 20,
                      color: "var(--sematicErrorColor500)",
                      cursor: "pointer",
                    }}
                  />
                </>
              ) : (
                <>
                  <PencilSimple
                    onClick={() => handleEdit(item?.uuid)}
                    style={{
                      fontSize: 20,
                      color: "var(--textGrayColor)",
                      cursor: "pointer",
                    }}
                  />
                  <Trash
                    onClick={() => handleRemove(item.uuid)}
                    style={{
                      fontSize: 20,
                      color: "var(--sematicErrorColor500)",
                      cursor: "pointer",
                    }}
                  />
                </>
              )}
            </div>
          </div>
        )
      })}

      {/* Add Button */}
      <ButtonCommon
        icon={<Plus size={20} />}
        className="bg-[var(--bgBlackOpacity)]"
        size="xs"
        radius="rounded"
        onClick={handleAdd}
      >
        Thêm danh mục
      </ButtonCommon>
    </div>
  )
}

export default ChildrenCategory

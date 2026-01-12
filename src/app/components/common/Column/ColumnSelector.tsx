"use client";

import React, { useState, useMemo, Key } from "react";
import { Dropdown, Checkbox, Input, CheckboxChangeEvent } from "antd";
import type { MenuProps } from "antd";
import { Columns } from "@/app/types";
import { ButtonCommon } from "../Button/ButtonCommon";
import { CaretDown } from "@phosphor-icons/react";

interface ColumnSelectorProps {
  allColumns: Columns[];
  selectedColumns: (Key | undefined)[] | undefined;
  onChange: (selected: string[]) => void;
}

export const ColumnSelector: React.FC<ColumnSelectorProps> = ({
  allColumns,
  selectedColumns,
  onChange,
}) => {
  const [searchText, setSearchText] = useState<string>("");

  //  Filter columns based on search text
  const filteredColumns = useMemo<Columns[]>(() => {
    const trimmedSearchText = searchText.trim().toLowerCase();
    return allColumns.filter((col) =>
      col.title.toLowerCase().includes(trimmedSearchText)
    );
  }, [allColumns, searchText]);

  //  Check if 'code' column exists, otherwise use 'name'
  const defaultColumn = useMemo(() => {
    const codeColumn = allColumns.find((col) => col.key === "code");
    if (codeColumn) return "code";

    const nameColumn = allColumns.find((col) => col.key === "name");
    if (nameColumn) return "name";

    // Fallback to first column if neither code nor name exists
    return allColumns[0]?.key || "";
  }, [allColumns]);

  //  Handle select all with default column logic
  const handleSelectAllChange = (e: CheckboxChangeEvent) => {
    if (e.target.checked) {
      onChange(allColumns?.map((col) => col.key));
    } else {
      // Always keep the default column when deselecting all
      onChange(defaultColumn ? [defaultColumn] : []);
    }
  };

  //  Handle individual checkbox changes with default column protection
  const handleCheckboxGroupChange = (checkedValues: Array<string | number>) => {
    let newValues = checkedValues.map((v) => String(v));

    // Always ensure default column is included
    if (defaultColumn && !newValues.includes(defaultColumn)) {
      newValues = [defaultColumn, ...newValues];
    }

    onChange(newValues);
  };

  //  Check conditions for select all state
  const isAllSelected =
    selectedColumns && selectedColumns.length === allColumns.length;
  const isIndeterminate =
    selectedColumns &&
    selectedColumns.length > 0 &&
    selectedColumns.length < allColumns.length;

  //  Dropdown content as a component
  const DropdownContent = () => (
    <div className="w-[224px] bg-[var(--secondColor)] rounded-[8px] flex flex-col column-selector">
      <Input.Search
        placeholder="Tìm kiếm"
        allowClear
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        size="small"
        className="w-full"
      />

      <Checkbox
        indeterminate={isIndeterminate}
        checked={isAllSelected}
        onChange={handleSelectAllChange}
        className="w-full"
      >
        <span className="font-medium">Tất cả</span>
      </Checkbox>

      <Checkbox.Group
        value={selectedColumns?.map((col) => String(col))}
        onChange={handleCheckboxGroupChange}
        style={{ display: "flex", flexDirection: "column", gap: 6 }}
        className="w-full"
      >
        {filteredColumns.map((col) => (
          <Checkbox
            key={col.key}
            value={col.key}
            disabled={col.key === defaultColumn}
            checked={
              col.key === defaultColumn ||
              selectedColumns?.includes(col.key) ||
              false
            }
          >
            {col.title}
          </Checkbox>
        ))}
      </Checkbox.Group>
    </div>
  );

  const items: MenuProps["items"] = [
    {
      key: "column-selector",
      label: <DropdownContent />,
      style: {
        padding: 0,
        backgroundColor: "transparent",
      },
    },
  ];

  return (
    <Dropdown
      menu={{ items }}
      overlayStyle={{ padding: 0 }}
      trigger={["click"]}
      placement="bottomLeft"
      overlayClassName="column-selector-dropdown"
      className="!bg-[var(--textBlack4)]"
    >
      <ButtonCommon
        icon={<CaretDown size={20} />}
        iconPosition="right"
        color="outline"
        size="xs"
        radius="rounded"
      >
        {`${(selectedColumns && selectedColumns.length) || 0} cột hiển thị`}
      </ButtonCommon>
    </Dropdown>
  );
};

export default ColumnSelector;

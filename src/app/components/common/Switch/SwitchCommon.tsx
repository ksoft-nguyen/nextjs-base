"use client";

import React from "react";
import { Switch } from "antd";
import { BaseRecord } from "@/app/types";

interface SwitchCommonProps<T extends BaseRecord<unknown>> {
  label: string;
  isActive: boolean;
  onToggle?: (checked: boolean, record: T) => void;
  onChange?: (checked: boolean) => void;
  record?: T;
  disabled?: boolean;
  size?: "small" | "default";
  loading?: boolean;
}

const SwitchCommon = <T extends BaseRecord<unknown>>({
  label,
  isActive,
  onToggle,
  onChange,
  record,
  disabled = false,
  size = "default",
  loading = false,
}: SwitchCommonProps<T>) => {
  const handleChange = (checked: boolean) => {
    if (onChange) {
      onChange(checked);
    } else if (onToggle && record) {
      onToggle(checked, record);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <Switch
        checked={isActive}
        onChange={handleChange}
        className={`custom-switch ${isActive ? "custom-switch-active" : ""}`}
        disabled={disabled}
        size={size}
        loading={loading}
      />
      <span className="text-gray-900 text-sm leading-[22px]">{label}</span>
    </div>
  );
};

export default SwitchCommon;

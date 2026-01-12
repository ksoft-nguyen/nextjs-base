"use client";

import React, { useState } from "react";
import { tv } from "tailwind-variants";
import { IconProps } from "@phosphor-icons/react";
import { ButtonCommon } from "../Button/ButtonCommon";

interface TabOption {
  key: string;
  label: string;
  icon?: React.ReactNode;
  path: string;
}

interface TabSwitcherCartProps {
  options: TabOption[];
  defaultActiveKey?: string;
  className?: string;
  activeColorClass?: string;
  inactiveColorClass?: string;
}

const tabButton = tv({
  base: "h-10 px-4 py-2 flex justify-center items-center gap-2",
  variants: {
    active: {
      true: "bg-blue-500",
      false: "bg-black/5 border-black/10",
    },
  },
  defaultVariants: {
    active: false,
  },
});

const tabIcon = tv({
  variants: {
    active: {
      true: "text-white",
      false: "text-black",
    },
  },
});

const tabText = tv({
  base: "justify-start",
  variants: {
    active: {
      true: "text-white text-base font-medium leading-snug",
      false: "text-black/80 text-base font-normal leading-snug",
    },
  },
});

const TabSwitcherCart: React.FC<TabSwitcherCartProps> = ({
  options,
  defaultActiveKey,
  className = "",
  activeColorClass,
  inactiveColorClass,
}) => {
  const [activeKey, setActiveKey] = useState<string>(
    defaultActiveKey || options[0]?.key
  );

  const handleTabChange = (key: string) => {
    setActiveKey(key);
  };

  return (
    <div className={`inline-flex justify-start items-start rounded-lg ${className}`}>
      {options.map((option) => {
        const isActive = option.key === activeKey;

        return (
          <ButtonCommon
            key={option.key}
            className={
              tabButton({ active: isActive }) +
              " cursor-pointer " +
              (isActive ? activeColorClass ?? "" : inactiveColorClass ?? "!bg-black/5")
            }
            onClick={() => handleTabChange(option.key)}
          >
            {option.icon && (
              <div className={tabIcon({ active: isActive })}>
                {React.isValidElement(option.icon) &&
                  React.cloneElement<IconProps>(
                    option.icon as React.ReactElement<IconProps>,
                    {
                      size: 16,
                      className: isActive ? "text-white" : "text-black",
                    }
                  )}
              </div>
            )}
            <div className="flex justify-start text-[16px] leading-[22px] font-medium items-center">
              <div className={tabText({ active: isActive }) + " text-nowrap "}>
                {option.label}
              </div>
            </div>
          </ButtonCommon>
        );
      })}
    </div>
  );
};

export default TabSwitcherCart;

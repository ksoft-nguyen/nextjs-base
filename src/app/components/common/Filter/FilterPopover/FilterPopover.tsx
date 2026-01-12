"use client";
import { SlidersHorizontal } from "@phosphor-icons/react";
import { Badge } from "antd";
import React, { useEffect, useRef, useState } from "react";
interface FilterPopoverProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  count?: number;
}

const FilterPopover: React.FC<FilterPopoverProps> = ({
  children,
  icon = <SlidersHorizontal size={20} />,
  className = "",
  count = 0
}) => {
  const [open, setOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative" ref={popoverRef}>
      {count > 0 ? (
        <Badge count={count} offset={[-3, 3]}>
          <div
            className="p-3 bg-[#0000000A] rounded-lg cursor-pointer"
            onClick={() => setOpen(!open)}
          >
            {icon}
          </div>
        </Badge>

      ) : (
        <div
          className="p-3 bg-[#0000000A] rounded-lg cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          {icon}
        </div>
      )}

      {open && (
        <div className="overflow-visible w-[400px] absolute right-0 top-full rounded-lg z-10">
          <div
            className={`flex flex-col gap-6 shadow-xl bg-white mt-2 ${className}`}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPopover;

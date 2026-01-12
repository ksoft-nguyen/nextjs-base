// components/CartSteps/StepCartSummary.tsx
"use client";
import React from "react";
import { formatMoneyVND } from "@/app/utils";

interface StepCartSummaryProps {
  totalQuantity: number;
  totalPrice: number;
}

const StepCartSummary: React.FC<StepCartSummaryProps> = ({
  totalQuantity,
  totalPrice,

}) => {
  return (
    <>
      <div className="py-6 px-3 my-3 bg-[#0000000A] rounded-lg">
        <p className="leading-6 flex items-center">
          <span className="min-w-[120px]">Số lượng:</span>{" "}
          <span className="font-medium text-black">{totalQuantity}</span>
        </p>
        <div className="border-b my-2 border-[var(--textBlack4)]"></div>
        <p className="font-bold text-base leading-8 flex items-center gap-2">
          <span className="min-w-[120px]">Tạm tính:</span>{" "}
          <span className="text-black">{formatMoneyVND(totalPrice.toString())}</span> VND
        </p>
      </div>
    </>
  );
};

export default StepCartSummary;

'use client';

import React, { useState } from 'react';
import { Printer } from '@phosphor-icons/react';
import MemberRankBadge from '../Badge/MembershipTierBadge';
import { MemberRankType } from '@/app/types/memberRank';
import LabelValueRow from '../Label/LabelValueRow';
import { ButtonCommon } from '../Button/ButtonCommon';
import Invoice from '../Invoice/InvoiceOrder';
import { OrderWithRelations } from '@/app/types/order';
interface ToolbarItem {
  label: string;
  value: string | number;
}

interface CommonToolbarHeaderProps {
  items: ToolbarItem[];  
  memberRankKey?: MemberRankType;
  memberRankName?: string;
  color?: string;
  status?: { text: string; type?:  'default' | 'primary' | 'success' | 'warning' | 'error' | 'done' };
  onPrint?: () => void;
  order?: OrderWithRelations;
}

const CommonToolbarHeader: React.FC<CommonToolbarHeaderProps> = ({
  items,
  
  memberRankName = '',
  color = '',
  status,
  onPrint,
  order
}) => {
  const [showInvoice, setShowInvoice] = useState(false);
  
  return (
    <div className='px-6 py-4 bg-white shadow-[1px_1px_10px_0px_rgba(0,0,0,0.15)] flex justify-between items-center'>
      {/* Left section */}
      <div className='flex items-center gap-x-6 gap-y-2 flex-wrap'>
        {items.map((item, idx) => (
          <LabelValueRow key={idx} label={item.label} value={item.value} />
        ))}

        {/* Member Rank */}
        {memberRankName && (
          <MemberRankBadge name={memberRankName} color={color} />
        )}

        {/* Status badge */}
        {status && (
          <div
            className={`h-8 px-3 rounded-full flex justify-center items-center ${
              status.type === 'error'
                ? 'bg-[var(--colorRed)]'
                : status.type === 'success' ? 
                'bg-[var(--sematicSuccessColor)]' 
                : status.type === 'primary' ? 'bg-[#3B82F6]' 
                :status.type === 'done' ? 'bg-[#F77138]' : 'bg-[#9E9E9E]'
            }`}
          >
            <span className='text-white text-sm font-medium'>
              {status.text}
            </span>
          </div>
        )}
      </div>

      {/* Right section - print */}
      {onPrint && (
        <>
          <ButtonCommon
            className='h-10 px-3 py-2 bg-black/5 rounded-lg flex flex-nowrap whitespace-nowrap items-center gap-2'
            onClick={()=>[setShowInvoice(true)]}
          >
            <Printer size={20} className='text-black' />
            <span className='text-black text-base font-normal'>In hoá đơn</span>
          </ButtonCommon>
          {/* Replace 'order={FormData as OrderItemWithRelations}' with a valid order object */}
          {/* Example: order={order} */}
          {order && (
            <Invoice
              order={order}
              open={showInvoice}
              onClose={() => setShowInvoice(false)}
              onPrint={() => setShowInvoice(false)}
            />
          )}
        </>
      )}
    </div>
  );
};

export default CommonToolbarHeader;

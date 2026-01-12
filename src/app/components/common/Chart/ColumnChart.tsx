'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowSquareOut } from '@phosphor-icons/react';
import { formatPrice } from '@/app/utils';

interface OrderData {
  date: string;
  choThue: number;
  banHang: number;
  tienCoc?: number;
  doHu: number;
  traHang: number;
}

interface ColumnChartProps {
  title: string;
  data: OrderData[];
  className?: string;
  onExpandClick?: () => void;
  yAxisSuffix?: string;
  type?: string;
}

const formatYAxis = (value: number, suffix?: string) => {
  if (value >= 1000000) {
    return `${Math.floor(value / 1000000)}M`;
  } else if (value >= 1000) {
    return `${Math.floor(value / 1000)}K`;
  }
  return value.toString() + (suffix || '');
};

const ColumnChart: React.FC<ColumnChartProps> = ({
  title,
  data,
  className = '',
  onExpandClick,
  yAxisSuffix = '',
  type = 'orders',
}) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-[1px_1px_10.100000381469727px_0px_rgba(0,0,0,0.15)] outline outline-1 outline-offset-[-1px] outline-black/10 shadow-[4px_4px_12px_0px_rgba(9,9,11,0.04)] ${className}`}
    >
      {/* Header */}
      <div className='p-6 flex justify-between items-center gap-2.5'>
        <h3 className="text-Text-Primary text-base font-bold font-['Inter'] leading-snug">{title}</h3>
        <ArrowSquareOut
          size={16}
          className='text-[var(--textBlack100)] cursor-pointer hover:opacity-70 transition-opacity'
          onClick={onExpandClick}
        />
      </div>

      {/* Chart Content */}
      <div className='lg:px-6 px-0 pt-2  h-90'>
        <ResponsiveContainer width='100%' height='100%'>
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 0 }}
            barCategoryGap='20% '
            maxBarSize={60}
          >
            <CartesianGrid strokeDasharray='3 3' vertical={false} stroke='#e5e7eb' />
            <XAxis
              dataKey='date'
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fontFamily: 'Roboto', fill: 'var(--textBlack56)' }}
              height={50}
            />
            <YAxis
              tickFormatter={(value) => formatYAxis(value, yAxisSuffix)}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fontFamily: 'Roboto', fill: 'var(--textBlack56)' }}
              width={60}
            />
            <Tooltip
              formatter={(value: number, name: string) => {
                if (name === 'choThue') return [formatPrice(value), type === 'orders' ? 'Cho thuê' : 'Đơn cho thuê'];
                if (name === 'banHang') return [formatPrice(value), type === 'orders' ? 'Bán hàng' : 'Đơn bán hàng'];
                if (name === 'phuThu') return [formatPrice(value), 'Phụ Thu'];
                if (name === 'tienCoc') return [formatPrice(value), 'Cọc'];
                // if (name === 'doHu') return [formatPrice(value), 'Đơn đồ hư'];
                // if (name === 'traHang') return [formatPrice(value), 'Trả hàng'];
                return [value, name];
              }}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              cursor={{ fill: 'var(--textBlack4)' }}
            />
            <Bar
              dataKey='choThue'
              stackId='a'
              fill={`${type === 'orders' ? 'var(--KeyColor01)' : 'var(--KeyColor02)'}`}
              //  fill='var(--KeyColor02)'
            />
            <Bar
              dataKey='banHang'
              stackId='a'
              fill={`${type === 'orders' ? 'var(--KeyColor03)' : 'var(--KeyColor03)'}`}
            />
            <Bar dataKey='phuThu' stackId='a' fill='var(--bgGoldColor1)' />
            <Bar dataKey='tienCoc' stackId='a' fill='var(--KeyColor01)' />
            {/* <Bar dataKey='doHu' stackId='a' fill='var(--textOpacity32)' />
            <Bar dataKey='traHang' stackId='a' fill='var(--textOpacity32)' /> */}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className='px-6 pt-0 pb-6 flex justify-center items-start gap-6'>
        <div className='flex items-center gap-2'>
          <div
            className={`w-3 h-3 rounded-sm ${
              type === 'orders' ? 'bg-[var(--KeyColor01)]' : 'bg-[var(--KeyColor02)]'
            }  `}
          ></div>
          <span className="text-gray-900 text-xs font-normal font-['Inter']">
            {type === 'orders' ? 'Cho thuê' : 'Đơn cho thuê'}{' '}
          </span>
        </div>
        <div className='flex items-center gap-2'>
          <div className={`w-3 h-3 rounded-sm ${'bg-[var(--KeyColor03)]'} `}></div>
          <span className="text-gray-600 text-xs font-normal font-['Inter']">
            {type === 'orders' ? 'Bán hàng' : 'Đơn bán hàng'}{' '}
          </span>
        </div>

        {type !== 'orders' && (
          <>
            <div className='flex items-center gap-2'>
              <div className={`w-3 h-3 rounded-sm bg-[var(--bgGoldColor1)]`}></div>
              <span className="text-gray-600 text-xs font-normal font-['Inter']">{'Phụ thu'}</span>
            </div>
            <div className='flex items-center gap-2'>
              <div className={`w-3 h-3 rounded-sm bg-[var(--KeyColor01)]`}></div>
              <span className="text-gray-600 text-xs font-normal font-['Inter']">{'Cọc'}</span>
            </div>
          </>
        )}

        {/* {type === "orders" ? (

          <div className='flex items-center gap-2'>
            <div className='w-3 h-3 rounded-sm bg-[var(--KeyColor02)]'></div>
            <span className="text-gray-600 text-xs font-normal font-['Inter']">Trả hàng</span>
          </div>
        ):(
          <div className='flex items-center gap-2'>
            <div className='w-3 h-3 rounded-sm bg-[#9ca3af]'></div>
            <span className="text-gray-600 text-xs font-normal font-['Inter']">Đơn đồ hư</span>
          </div>
        )} */}
      </div>
    </div>
  );
};

export default ColumnChart;

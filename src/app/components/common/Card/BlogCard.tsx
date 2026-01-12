'use client';
import { Image } from 'antd';
import type { Blog } from '@/app/types/blog';
import { ArrowRight } from '@phosphor-icons/react';
import { getFilePath } from '@/app/utils';
import { logo } from '@/app/utils/importFile';

interface BlogCardProps {
  post: Blog;
}
export default function BlogCard({ post }: BlogCardProps) {
  const month = post.createdAt ? new Date(post.createdAt).toLocaleString('default', { month: 'long' }) : '1';
  const date = post.createdAt ? new Date(post.createdAt).getDate() : '1';
  return (
    <div
      className='group hover:scale-[1.02]
      h-[452px] max-w-[330px] w-full
      relative rounded-[36px]
      overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer'
      // 603 * 0.75 = 452.25, 440 * 0.75 = 330
      style={{ aspectRatio: '440/603' }}
    >
      {/* Background Image */}
      <div className='relative h-full overflow-hidden'>
        <Image
          src={post.thumbnail ? getFilePath() + '/' + post.thumbnail : logo.src}
          alt={post.title}
          width='100%'
          height='100%'
          className='object-cover group-hover:scale-105 transition-transform duration-300'
          preview={false}
        />
        {/* Gradient Overlay (1/2 card height) */}
        <div
          className='absolute bottom-0 left-0 w-full h-1/2'
          style={{
            backgroundImage: `linear-gradient(to top, ${post.color}, transparent)`,
          }}
        />
      </div>

      {/* View Button - hidden on mobile */}
      <button className='flex absolute top-4 right-3 bg-[rgba(255,255,255,0.56)] backdrop-blur-sm rounded-full px-3 py-1.5 text-[13px] text-[var(--KeyColor07)] font-[400] transition-all duration-200 items-center gap-2'>
        Xem ngay
        <ArrowRight className='w-4 h-4' />
      </button>

      {/* Date Badge and Content */}
      <div className='absolute bottom-3 left-3 flex gap-2 items-center'>
        {/* Date Badge */}
        <div className='w-[59px] text-center'>
          <div
            className='p-[4px] text-[12px] font-[400] leading-[16px] rounded-tr-[12px] rounded-tl-[12px] text-white'
            style={{ backgroundColor: post.color }}
          >
            {month}
          </div>
          <div
            className='p-[4px] text-[21px] font-[700] leading-[26px] bg-white rounded-br-[12px] rounded-bl-[12px]'
            style={{ color: post.color }}
          >
            {date}
          </div>
        </div>

        {/* Content */}
        <div className='text-white pl-2'>
          <h3 className='text-[12px] font-[700] py-[2px] leading-[18px]'>{post.title}</h3>
          <p className='text-[12px] font-[400] leading-[18px] py-[2px]'>
            <span className='text-[var(--textWhite56)]'>Danh mục:</span>{' '}
            <span className='underline font-[700] decoration-solid underline-offset-2'>{post.Category?.name}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

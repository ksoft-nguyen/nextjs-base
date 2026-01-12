'use client';
import React from 'react';
import { Trash } from '@phosphor-icons/react';
import { LoadingFallback, SelectCommon } from '../..';
import toast from 'react-hot-toast';
import BlogCard from '../Card/BlogCard';
import { Blog } from '@/app/types/blog';
import useBlogService from '@/app/hooks/useBlogService';

const MAX_BLOGS = 5;

const BlogSelectForm: React.FC<{
  minItems?: number;
  maxItems?: number;
  selectedBlogs?: Blog[];
  setSelectedBlogs?: React.Dispatch<React.SetStateAction<Blog[]>>;
}> = ({ minItems = 1, maxItems = MAX_BLOGS, selectedBlogs = [], setSelectedBlogs = () => {} }) => {
  const { useGetBlogs } = useBlogService();
  const { data, isLoading: isLoadingBlogs } = useGetBlogs({ limit: 'unlimited', include: 'Category' }, true);
  const blogOptions = data?.rows || [];
  const handleSelect = (id: string) => {
    if (selectedBlogs.find((b) => b.id === id)) return;

    if (selectedBlogs.length >= maxItems) {
      toast.error(`Bạn chỉ có thể chọn tối đa ${maxItems} bài viết`);
      return;
    }

    const blog = blogOptions.find((b) => b.id === id);
    if (blog) {
      setSelectedBlogs((prev) => [...prev, blog]);
    }
  };
  if (isLoadingBlogs) return <LoadingFallback message='Đang tải ...' subMessage='Vui lòng chờ...' />;
  const handleDelete = (id: string) => {
    setSelectedBlogs((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className='w-full'>
      <SelectCommon
        variant='borderless'
        placeholder='Chọn bài viết để hiển thị'
        selectType='filterSelect'
        className='bg-[var(--bgBlackOpacity)]'
        options={blogOptions
          .filter((b) => !selectedBlogs.some((sb) => sb.id === b.id))
          .map((b) => ({
            label: b.title,
            value: b.id,
          }))}
        onSelect={handleSelect}
      />
      {selectedBlogs.length > maxItems ||
        (selectedBlogs.length < minItems && (
          <div className='text-xs text-[var(--sematicErrorColor500)] mt-2'>
            Vui lòng thêm tối thiểu {minItems} bài viết và tối đa {maxItems} bài viết
          </div>
        ))}
      <div className='my-4 flex flex-wrap gap-4'>
        {selectedBlogs.map((blog) => (
          <div key={blog.id} className='relative'>
            <BlogCard post={blog} />
            <button
              type='button'
              onClick={() => handleDelete(blog.id)}
              className='absolute -top-1 right-0 bg-white/80 hover:bg-white rounded-full p-1 shadow text-xs cursor-pointer z-10'
              aria-label='Xóa bài viết'
            >
              <Trash size={20} color='var(--sematicErrorColor500)' />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BlogSelectForm;

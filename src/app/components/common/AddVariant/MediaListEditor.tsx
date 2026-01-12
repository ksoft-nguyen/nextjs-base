'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Check, PencilSimple, Plus, Trash, X } from '@phosphor-icons/react';
import TreeComponent from '../Tree/TreeComponent';
import { imageEmpty } from '@/app/utils/importFile';
import { Image } from 'antd';
import { ButtonCommon } from '../..';
import { toast } from 'react-hot-toast';
import { getFilePath } from '@/app/utils';
export interface MediaItem {
  id: string;
  link: string;
  order: number;
  confirmed: boolean;
  editing: boolean;
  thumbnail_url?: string;
  is_new?: boolean;
}

function MediaItemNode({
  item,
  onChangeLink,
  onConfirm,
  onEdit,
  onCancel,
  onDelete,
  placeholder,
}: // order,

{
  item: MediaItem;
  onChangeLink: (id: string, value: string) => void;
  onConfirm: (id: string) => void;
  onEdit: (id: string) => void;
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
  order: number;
  placeholder?: string;
}) {
  return (
    <div className='w-full'>
      <div className='flex items-center gap-4 w-full px-2  rounded-2xl '>
        {/* Preview Image */}
        <div className='w-20 h-23 flex-shrink-0 flex items-center justify-center rounded-lg'>
          <Image
            width={70}
            height={92}
            src={
              item.thumbnail_url
                ? item.thumbnail_url.startsWith('http')
                  ? item.thumbnail_url
                  : `${getFilePath()}/${item.thumbnail_url}`
                : imageEmpty.src
            }
            alt={'thumbnail'}
            preview={item.thumbnail_url ? true : false}
            className='w-full object-cover rounded-lg'
          />
        </div>

        {/* Link Input / Text */}
        <div className='flex-1 flex flex-col justify-center'>
          <div className='flex items-center gap-2'>
            {item.editing ? (
              <input
                className='w-full px-2 py-1 text-sm border border-gray-300 rounded outline-none focus:ring-2 focus:ring-blue-300 bg-white'
                placeholder={placeholder}
                value={item.link}
                onChange={(e) => onChangeLink(item.id, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onConfirm(item.id);
                  if (e.key === 'Escape') onCancel(item.id);
                }}
                autoFocus
              />
            ) : (
              <p className='text-sm text-gray-700 truncate max-w-full'>{item.link}</p>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className='flex items-center gap-2 ml-2'>
          {item.editing ? (
            <>
              <button
                onClick={() => onConfirm(item.id)}
                aria-label='Xác nhận'
                type='button'
                className='text-green-600 hover:text-green-800'
              >
                <Check size={20} />
              </button>
              <button
                onClick={() => onDelete(item.id)}
                aria-label='Xóa'
                type='button'
                className='text-rose-500 hover:text-rose-700'
              >
                <X size={20} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onEdit(item.id)}
                aria-label='Sửa'
                type='button'
                className='text-gray-500 hover:text-gray-700'
              >
                <PencilSimple size={20} />
              </button>
              <button
                onClick={() => onDelete(item.id)}
                aria-label='Xóa'
                type='button'
                className='text-rose-500 hover:text-rose-700'
              >
                <Trash size={20} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
interface MediaListEditorProps {
  isRender?: boolean;
  isUpload?: boolean;
  placeholder?: string;
  onChangeList?: (list: MediaItem[]) => void;
  minItems?: number;
  maxItems?: number;
  items?: MediaItem[];
  setItems?: React.Dispatch<React.SetStateAction<MediaItem[]>>;
}

const MediaListEditor: React.FC<MediaListEditorProps> = ({
  isRender = false,
  isUpload = false,
  placeholder = 'Liên kết của hình ảnh',
  // onChangeList,
  minItems = 1,
  maxItems = 10,
  items: itemsProp,
  setItems: setItemsProp,
}) => {
  const [internalItems, setInternalItems] = useState<MediaItem[]>([]);
  const items = itemsProp ?? internalItems;
  const setItems = setItemsProp ?? setInternalItems;
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!setItemsProp && itemsProp) {
      setInternalItems(itemsProp);
    }
  }, [itemsProp, setItemsProp]);
  // useEffect(() => {
  //   if (onChangeList) {
  //     onChangeList(items.map(({ id, link, order }) => ({ id, link, order })));
  //   }
  // }, [items, onChangeList]);
  const handleAddItem = useCallback(() => {
    if (items.length >= maxItems) {
      toast.error(`Bạn chỉ có thể thêm tối đa ${maxItems} video`);
      return;
    }
    setItems((prev) => {
      if (prev.length === 0) {
        return [
          {
            id: crypto.randomUUID(),
            link: '',
            order: 1,
            confirmed: false,
            editing: true,
            thumbnail_url: '',
            is_new: true, // Đánh dấu là mới
          },
        ];
      }
      return [
        ...prev,
        {
          id: crypto.randomUUID(),
          link: '',
          order: prev[prev.length - 1].order + 1,
          confirmed: false,
          editing: true,
          thumbnail_url: '',
          is_new: true, // Đánh dấu là mới
        },
      ];
    });
  }, [items]);

  const handleChangeLink = (id: string, value: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, link: value } : item)));
  };
  React.useEffect(() => {
    if (itemsProp) {
      setInternalItems(itemsProp);
    }
  }, [itemsProp]);

  const handleConfirm = useCallback(
    async (id: string) => {
      let linkItem = '';
      setItems((prev) => {
        const newItems = prev.map((item) => {
          if (item.id === id) {
            linkItem = item.link;
            return { ...item, confirmed: true, editing: false };
          }
          return item;
        });
        return newItems;
      });

      if (isRender && !isUpload && linkItem) {
        setLoading(true);
        try {
          const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(linkItem)}`);
          const json = await res.json();
          setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, thumbnail_url: json.thumbnail_url || '' } : item))
          );
        } catch (err) {
          console.error('Error fetching TikTok oEmbed:', err);
          setItems((prev) => prev.map((item) => (item.id === id ? { ...item, thumbnail_url: '' } : item)));
        } finally {
          setLoading(false);
        }
        console.log(loading);
      }
    },
    [isRender, isUpload, setItems]
  );
  const handleEdit = useCallback(
    (id: string) => {
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, editing: true, confirmed: false } : item)));
    },
    [items]
  );

  const handleCancel = useCallback(
    (id: string) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, editing: false, confirmed: !!item.link } : item))
      );
    },
    [items]
  );

  const handleDelete = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <div className='p-2 space-y-2'>
      {items.length < minItems && !isUpload && (
        <div className='text-xs text-[var(--sematicErrorColor500)] -ml-2'>{`Vui lòng chọn ít nhất ${minItems} video`}</div>
      )}
      {isUpload && (
        <div className='text-xs text-[var(--sematicErrorColor500)] -ml-2'>{`Bạn có thể thêm tối thiểu ${minItems} banner và tối đa ${maxItems} banner, vui lòng xóa bớt nếu muốn thay đổi`}</div>
      )}
      <TreeComponent
        variantStatus='default'
        size='md'
        className='!h-[100px]'
        onOrderChange={(newOrder) => {
          setItems((prev) => {
            const itemMap = Object.fromEntries(prev.map((item) => [String(item.order), item]));
            return newOrder.map((orderStr, idx) => ({
              ...itemMap[orderStr],
              order: idx + 1,
            }));
          });
        }}
      >
        {[...items]
          .sort((a, b) => a.order - b.order)
          .map((item) => (
            <MediaItemNode
              key={item.id}
              item={item}
              onChangeLink={handleChangeLink}
              onConfirm={handleConfirm}
              onEdit={handleEdit}
              onCancel={handleCancel}
              onDelete={handleDelete}
              order={item.order}
              placeholder={placeholder}
            />
          ))}
      </TreeComponent>
      {!isUpload && (
        <div className='flex gap-2'>
          <ButtonCommon color='soft' radius='rounded' onClick={handleAddItem} icon={<Plus size={16} />}>
            Thêm video mới
          </ButtonCommon>
        </div>
      )}
    </div>
  );
};

export default MediaListEditor;

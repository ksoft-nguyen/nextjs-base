import { ImagePayload } from '@/app/types';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { UploadFile, Image, Button } from 'antd';
import { ButtonCommon } from '../..';
import { Star } from '@phosphor-icons/react';
import { DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { getFilePath } from '@/app/utils';
interface SortableImageItemProps {
  image: ImagePayload;
  index: number;
  fileList: UploadFile[];
  uploadProgressMap: Record<string, { percentage: number }>;
  showDefaultButton: boolean;
  maxCount: number;
  onPreview: (file: UploadFile) => void;
  onRemove: (file: UploadFile) => void;
  onSetDefault: (index: number) => void;
}

function SortableImageItem({
  image,
  index,
  fileList,
  uploadProgressMap,
  showDefaultButton,
  onPreview,
  onRemove,
  onSetDefault,
}: SortableImageItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.filePath || `${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`customImage max-w-[84px] max-h-[84px] min-w-[84px] min-h-[84px] relative ${isDragging ? 'z-50' : ''}`}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className='absolute -top-2 -left-2 z-10 bg-white border border-gray-300 rounded-full p-1 cursor-move hover:bg-gray-100'
        style={{ width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <span style={{ fontSize: '10px' }}>⋮⋮</span>
      </div>

      <div className='relative'>
        <Image
          src={`${getFilePath()}/${image?.filePath}`}
          alt='thumbnail'
          className={`w-full h-full max-w-[84px] max-h-[84px] min-w-[84px] min-h-[84px] object-cover rounded-lg ${
            image?.isDefault ? 'border-2 border-blue-500' : ''
          }`}
          preview={false}
        />
        {showDefaultButton && (
          <ButtonCommon
            size='xl'
            color='none'
            className='!absolute -bottom-5 left-1/2 transform -translate-x-1/2 border-none !p-0'
            onClick={() => onSetDefault(index)}
            icon={
              image?.isDefault ? (
                <Star size={28} weight='fill' color={'var(--secondaryColor500)'} />
              ) : (
                <Star size={28} color={'var(--secondaryColor500)'} />
              )
            }
          ></ButtonCommon>
        )}
      </div>

      {fileList[index] && (
        <Button
          icon={<EyeOutlined />}
          size='small'
          className='!absolute top-2 left-2 bg-black bg-opacity-50 border-none text-white rounded-full'
          onClick={() => onPreview(fileList[index])}
        />
      )}
      {fileList[index] && (
        <Button
          icon={<DeleteOutlined />}
          size='small'
          className='!absolute top-2 right-2 bg-red-600 bg-opacity-70 border-none text-white rounded-full'
          onClick={() => onRemove(fileList[index])}
        />
      )}
    </div>
  );
}

export default SortableImageItem;
'use client';
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Upload, Modal, Button, Progress, message, Image } from 'antd';
import { DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import type { UploadProps, UploadFile } from 'antd';
import { ButtonCommon } from '../Button/ButtonCommon';
import { CloudArrowUp, Star, Upload as UploadIcon } from '@phosphor-icons/react';
import { imageEmpty } from '@/app/utils/importFile';
import type { ImagePayload } from '@/app/types';
import { useFileUploadService } from '@/app/hooks/useFileService';
import { getFilePath } from '@/app/utils';
import { uploadFileToS3 } from '@/app/libs/api/fileApi';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { SortableImageItem } from '../..';

const getBase64 = (file: File | Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
interface UploadImageCommonProps {
  setImagesData: React.Dispatch<React.SetStateAction<{ filePath: string; name: string; isDefault?: boolean }[]>>;
  isDisabled?: boolean;
  imagesData: ImagePayload[];
  title?: string;
  maxCount?: number;
  maxSizeMb?: number;
  onUploadedImage?: (filePath: string) => void;
  displayImage?: boolean;
  showDefaultButton?: boolean;
  type?: string;
}
const UploadImageCommon: React.FC<UploadImageCommonProps> = ({
  imagesData,
  setImagesData,
  isDisabled = false,
  title = 'Chọn hoặc kéo thả hình ảnh sản phẩm vào đây...',
  maxCount = 5,
  maxSizeMb = 2,
  onUploadedImage,
  displayImage = true,
  showDefaultButton = false,
  type,
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [messageApi, contextHolder] = message.useMessage();
  const [uploadProgressMap, setUploadProgressMap] = useState<Record<string, { percentage: number }>>({});
  const [fileList, setFileList] = useState<UploadFile[]>(
    imagesData.map((img, idx) => ({
      uid: img.filePath || `${idx}`,
      name: img.name,
      status: 'done',
      url: img.filePath,
      isDefault: img.isDefault,
      order: img.order
    }))
  );

  useEffect(() => {
    setFileList(
      imagesData.map((img, idx) => ({
        uid: img.filePath || `${idx}`,
        name: img.name,
        status: 'done',
        url: img.filePath,
        isDefault: img.isDefault,
        order: img.order
      }))
    );
  }, [imagesData]);
  
  // const [uploadToS3] = useUploadToS3Mutation();
  const { useGetPreSignedUrl } = useFileUploadService();
  const getPreSignedUrlMutation = useGetPreSignedUrl();
  const uploadingCountRef = useRef(0);
  const shownErrorRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = imagesData.findIndex((img) => (img.filePath || `${imagesData.indexOf(img)}`) === active.id);
      const newIndex = imagesData.findIndex((img) => (img.filePath || `${imagesData.indexOf(img)}`) === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const reorderedImages = arrayMove(imagesData, oldIndex, newIndex);
        const updatedImages = reorderedImages.map((img, idx) => ({
          ...img,
          order: idx + 1,
        }));
        setImagesData(updatedImages);
      }
    }
  };

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as File);
    }
    const src = getFilePath() + '/' + (file.url || (file.preview as string));
    setPreviewImage(src);
    setPreviewOpen(true);
  };
  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    setFileList(newFileList.slice(0, maxCount));
  };
  const handleCancel = () => setPreviewOpen(false);
  const handleRemove = (file: UploadFile) => {
    const removedIndex = fileList.findIndex((item) => item.uid === file.uid);
    setImagesData((prev) => {
      const updated = prev
        .filter((_, index) => index !== removedIndex)
        .map((item, idx) => ({
          ...item,
          order: idx + 1,
          isDefault: item.isDefault,
        }));
      return updated;
    });
    setFileList((prevList) => prevList.filter((item) => item.uid !== file.uid));
  };

  const uploadButton = (
    <div className='flex justify-center items-center gap-6'>
      <CloudArrowUp size={48} weight='thin' />
      <div className='flex justify-between items-center w-full'>
        <div className='text-left'>
          <p>{title}</p>
          <p className='text-[var(--textBlack56)]'>
            Hình ảnh ở định dạng img, png, jpeg,... và không vượt quá {maxSizeMb} MB
          </p>
        </div>
        <ButtonCommon
          color='basic'
          fullWidth
          radius='rounded'
          size='sm'
          className='bg-[var(--bgBlackOpacity)] max-w-[132px] text-black gap-2'
          icon={<UploadIcon size={20} />}
          iconPosition='left'
        >
          <span className='whitespace-nowrap'>Chọn Tệp Tin</span>
        </ButtonCommon>
      </div>
    </div>
  );
  const handleSetDefault = (index: number) => {
    setImagesData((prev) =>
      prev.map((img, i) => ({
        ...img,
        isDefault: i === index,
      }))
    );
  };
  return (
    <>
      {!isDisabled && (
        <Upload.Dragger
          listType='picture-card'
          fileList={fileList}
          className={`p-0 upload-image-drag ${
            fileList.length >= maxCount || imagesData.length >= maxCount ? 'opacity-50 pointer-events-none' : ''
          }`}
          onPreview={handlePreview}
          onChange={handleChange}
          beforeUpload={async (file) => {
            const totalCount = uploadingCountRef.current + fileList.length;

            if (totalCount >= maxCount) {
              if (!shownErrorRef.current) {
                messageApi.error(`Bạn chỉ được tải tối đa ${maxCount} hình.`);
                shownErrorRef.current = true;
              }
              return Upload.LIST_IGNORE;
            }

            uploadingCountRef.current += 1;
            const isImage = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/bmp', 'image/webp'].includes(
              file.type
            );
            const isLtMax = file.size / 1024 / 1024 <= maxSizeMb;

            if (!isImage || !isLtMax) {
              if (!shownErrorRef.current) {
                messageApi.error(
                  `${
                    isImage
                      ? `Kích thước hình ảnh phải nhỏ hơn hoặc bằng ${maxSizeMb}MB.`
                      : 'Định dạng không hợp lệ. Chỉ chấp nhận các định dạng: jpg, jpeg, png, gif, bmp, webp'
                  }`
                );
                shownErrorRef.current = true;
              }
              shownErrorRef.current = false;
              uploadingCountRef.current -= 1;
              return Upload.LIST_IGNORE;
            }
            shownErrorRef.current = false;
            try {
              const fileName = `${Date.now()}-${file.name}`;
              const fileType = file.type;
              const { preSignedURL, keyFile } = await getPreSignedUrlMutation.mutateAsync({ fileName, fileType });
              const newFileItem: UploadFile = {
                uid: file.uid,
                name: file.name,
                status: 'uploading',
                percent: 0,
                originFileObj: file,
              };
              setFileList((prev) => [...prev, newFileItem]);
              await uploadFileToS3(preSignedURL, file, {
                onProgress: (progress: { loaded: number; total: number }) => {
                  const percent = Math.round((progress.loaded / progress.total) * 100);

                  setFileList((prevList: UploadFile[]) =>
                    prevList.map((item: UploadFile) =>
                      item.uid === file.uid
                        ? {
                            ...item,
                            percent,
                            status: percent === 100 ? 'done' : 'uploading',
                          }
                        : item
                    )
                  );

                  setUploadProgressMap((prev) => ({
                    ...prev,
                    [file.name]: {
                      percentage: percent,
                      loaded: progress.loaded,
                      total: progress.total,
                    },
                  }));
                },
              });
              const uploadedImageUrl = keyFile.split('?')[0];
              if (onUploadedImage) {
                onUploadedImage(uploadedImageUrl);
              }
              setImagesData((prev) => [
                ...prev,
                {
                  filePath: uploadedImageUrl,
                  name: fileName,
                  order: prev.length + 1,
                  isDefault: false,
                },
              ]);
            } catch (error) {
              console.error('Upload failed:', error);
              setFileList((prevList) =>
                prevList.map((item) => (item.uid === file.uid ? { ...item, status: 'error' } : item))
              );
            } finally {
              uploadingCountRef.current -= 1;
            }

            return Upload.LIST_IGNORE;
          }}
          multiple
        >
          {uploadButton}
        </Upload.Dragger>
      )}

      <Modal open={previewOpen} footer={null} onCancel={handleCancel} centered className='customImage'>
        <Image alt='preview' preview={false} style={{ width: '100%' }} src={previewImage || '/placeholder.svg'} />
      </Modal>
      {contextHolder}
      {displayImage && (
        <div className='flex gap-4 mt-4 flex-wrap'>
          {type === 'product' ? (
            // Drag and drop enabled for product type
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext
                items={imagesData.map((img, idx) => img.filePath || `${idx}`)}
                strategy={rectSortingStrategy}
              >
                {Array.from({ length: maxCount }).map((_, index) => {
                  const image = imagesData[index];
                  return image?.filePath ? (
                    <SortableImageItem
                      key={image.filePath || `${index}`}
                      image={image}
                      index={index}
                      fileList={fileList}
                      uploadProgressMap={uploadProgressMap}
                      showDefaultButton={showDefaultButton}
                      maxCount={maxCount}
                      onPreview={handlePreview}
                      onRemove={handleRemove}
                      onSetDefault={handleSetDefault}
                    />
                  ) : (
                    <div
                      key={index}
                      className='customImage max-w-[84px] max-h-[84px] min-w-[84px] min-h-[84px] relative'
                    >
                      {fileList[index] && fileList[index].status === 'done' ? (
                        <Image
                          src={
                            fileList[index].thumbUrl ||
                            (fileList[index].preview as string) ||
                            (fileList[index].originFileObj
                              ? URL.createObjectURL(fileList[index].originFileObj as Blob)
                              : '')
                          }
                          preview={false}
                          alt='thumbnail'
                          className=' w-full h-full object-cover rounded-lg'
                        />
                      ) : fileList[index]?.status === 'uploading' ? (
                        <Progress
                          percent={
                            uploadProgressMap[fileList[index]?.name || '']?.percentage || fileList[index]?.percent || 0
                          }
                          status='active'
                          className='w-[80%]'
                        />
                      ) : (
                        <Image
                          src={imageEmpty.src || '/placeholder.svg'}
                          alt='No products available'
                          preview={false}
                          className='w-full'
                        />
                      )}
                    </div>
                  );
                })}
              </SortableContext>
            </DndContext>
          ) : (
            // Original static grid for non-product types
            Array.from({ length: maxCount }).map((_, index) => (
              <div key={index} className='customImage max-w-[84px] max-h-[84px] min-w-[84px] min-h-[84px] relative'>
                {imagesData[index]?.filePath ? (
                  <div className='relative'>
                    <Image
                      src={`${getFilePath()}/${imagesData[index]?.filePath}`}
                      alt='thumbnail'
                      className={`w-full h-full max-w-[84px] max-h-[84px] min-w-[84px] min-h-[84px] object-cover rounded-lg ${
                        imagesData[index]?.isDefault ? 'border-2 border-blue-500' : ''
                      }`}
                      preview={false}
                    />
                    {showDefaultButton && (
                      <ButtonCommon
                        size='xl'
                        color='none'
                        className='!absolute -bottom-5 left-1/2 transform -translate-x-1/2 border-none !p-0'
                        onClick={() => handleSetDefault(index)}
                        icon={
                          imagesData[index]?.isDefault ? (
                            <Star size={28} weight='fill' color={'var(--secondaryColor500)'} />
                          ) : (
                            <Star size={28} color={'var(--secondaryColor500)'} />
                          )
                        }
                      ></ButtonCommon>
                    )}
                  </div>
                ) : (
                  <>
                    {fileList[index] && fileList[index].status === 'done' ? (
                      <Image
                        src={
                          fileList[index].thumbUrl ||
                          (fileList[index].preview as string) ||
                          (fileList[index].originFileObj
                            ? URL.createObjectURL(fileList[index].originFileObj as Blob)
                            : '')
                        }
                        preview={false}
                        alt='thumbnail'
                        className=' w-full h-full object-cover rounded-lg'
                      />
                    ) : fileList[index]?.status === 'uploading' ? (
                      <Progress
                        percent={
                          uploadProgressMap[fileList[index]?.name || '']?.percentage || fileList[index]?.percent || 0
                        }
                        status='active'
                        className='w-[80%]'
                      />
                    ) : (
                      <Image
                        src={imageEmpty.src || '/placeholder.svg'}
                        alt='No products available'
                        preview={false}
                        className='w-full'
                      />
                    )}
                  </>
                )}

                {((fileList[index] && fileList[index].status === 'done') || imagesData[index]) && (
                  <Button
                    icon={<EyeOutlined />}
                    size='small'
                    className='!absolute top-2 left-2 bg-black bg-opacity-50 border-none text-white rounded-full'
                    onClick={() => handlePreview(fileList[index])}
                  />
                )}
                {((fileList[index] && fileList[index].status === 'done') || imagesData[index]) && (
                  <Button
                    icon={<DeleteOutlined />}
                    size='small'
                    className='!absolute top-2 right-2 bg-red-600 bg-opacity-70 border-none text-white rounded-full'
                    onClick={() => handleRemove(fileList[index])}
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}
    </>
  );
};

export default UploadImageCommon;

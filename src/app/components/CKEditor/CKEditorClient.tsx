import React, { useRef } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@/app/libs/ckeditor5/ckeditor';
import { CustomUploadAdapter, uploadImageToS3 } from '@/app/utils/ckeditor5';
import type { Editor } from '@ckeditor/ckeditor5-core';
import type { FileLoader, FileRepository } from '@ckeditor/ckeditor5-upload';

interface Props {
  value?: string;
  onChange?: (data: string) => void;
  placeholder?: string;
}

const CKEditorClient: React.FC<Props> = ({ value, onChange, placeholder }) => {
  const editorRef = useRef<Editor | null>(null);

  const customConfig = {
    placeholder,
    language: 'vi',
    toolbar: [
      'undo',
      'redo',
      'heading',
      '|',
      'bold',
      'italic',
      'link',
      'fontSize',
      'fontColor',
      'fontBackgroundColor',
      'bulletedList',
      'numberedList',
      '|',
      'alignment',
      'indent',
      'outdent',
      '|',
      'imageUpload',
      'blockQuote',
      'insertTable',
      'mediaEmbed',
      'pasteFromOffice',
    ],
  };

  return (
    <CKEditor
      editor={ClassicEditor}
      data={value}
      config={customConfig}
      onReady={(editor) => {
        editorRef.current = editor as unknown as Editor;
        const fileRepository = editor.plugins.get('FileRepository') as FileRepository;
        fileRepository.createUploadAdapter = (loader: FileLoader) => {
          return new CustomUploadAdapter(loader, uploadImageToS3);
        };
      }}
      onChange={(event, editor) => {
        const data = editor.getData();
        onChange?.(data);
      }}
    />
  );
};

export default CKEditorClient;

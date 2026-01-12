import React from 'react';
import { FormInstance, Layout } from 'antd';
import { Content } from 'antd/es/layout/layout';
interface Step {
  title: string;
  icon: React.ReactNode;
}

interface LayoutTwoColComponentProps {
  currentStep?: number;
  steps?: Step[];
  left: React.ReactNode;
  right: React.ReactNode;
  onNextStep?: () => void;
  onPrevStep?: () => void;
  form: FormInstance;
  showStep?: boolean;
  showToolbar?: boolean;
  classname?: string;
  onSaveDraft?: () => void;
  isLoading?: boolean;
}

const LayoutTwoColComponent: React.FC<LayoutTwoColComponentProps> = ({
  currentStep,
  left,
  right,
  form,
  classname,
}) => {
  console.log('form.get zxcxzcxzc:>> ', form.getFieldsValue(true));
  return (
    <Layout className='relative'>
      <Content className='flex flex-col py-4 px-6 bg-[var(--bgGreyEy)] '>
        <div
          className={`flex justify-center gap-[12px] w-full ${classname}`}
        >
             <div
                key={currentStep}
                className='flex-1'
              >
              {left}
            </div>

           <div
              key={currentStep}
              className='overflow-visible max-w-[444px] bg-white'
            >
              {right}
            </div>
        </div>
      </Content>
    </Layout>
  );
};

export default LayoutTwoColComponent;

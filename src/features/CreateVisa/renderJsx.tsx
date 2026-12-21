import React, { useState, useCallback, useRef } from 'react';
import { Button, message, Empty, Typography } from 'antd';
import { PlusOutlined, FileTextOutlined } from '@ant-design/icons';
import { CreateVisaModal } from './CreateVisaModal';
import { useModalState } from '@shared/lib';

interface IVisaItem {
  id: string;
  text: string;
  createdAt: string;
}

export const RenderJSX: React.FC = () => {
  const createVisaModal = useModalState();
  const nextIdRef = useRef(0);

  const [visas, setVisas] = useState<IVisaItem[]>([]);

  const handleSubmit = useCallback((visaText: string) => {
    nextIdRef.current += 1;
    const item: IVisaItem = {
      id: `visa-${nextIdRef.current}`,
      text: visaText,
      createdAt: new Date().toLocaleTimeString(),
    };
    setVisas((prev) => [item, ...prev]);
    message.success('Виза успешно добавлена');
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-sans">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Шапка */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-between">
          <div>
            <Typography.Title level={4} style={{ margin: 0 }}>
              Визы документа
            </Typography.Title>
            <Typography.Text type="secondary">
              Список принятых решений
            </Typography.Text>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={createVisaModal.open} 
            size="large"
          >
            Добавить
          </Button>
        </div>

        {/* Список виз */}
        <div className="space-y-3">
          {visas.length === 0 ? (
            <div className="bg-white rounded-xl p-8 border border-gray-100">
              <Empty description="Нет виз" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          ) : (
            visas.map((visa) => (
              <div
                key={visa.id}
                className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex gap-3 animate-fade-in"
              >
                <div className="bg-th-accent-50 p-2 rounded-full h-fit dark:bg-th-accent-900/35">
                  <FileTextOutlined className="text-th-accent-500 text-lg" />
                </div>
                <div>
                  <div className="font-medium text-gray-800">{visa.text}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    {visa.createdAt}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <CreateVisaModal
        open={createVisaModal.isOpen}   
        onClose={createVisaModal.close} 
        onSubmit={handleSubmit}
      />
    </div>
  );
};
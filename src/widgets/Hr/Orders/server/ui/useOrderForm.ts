import { useState, useRef, useEffect } from 'react';
import dayjs from 'dayjs';
import { filterValidFiles, toast } from '@shared/lib';
import {
  IOrderRecord,
  MAX_ORDER_ATTACHMENT_MB,
  ORDER_ATTACHMENT_EXTENSIONS,
  TOrderStatus,
} from '../model';
import { ORDER_DATE_FORMAT, toIsoDate } from '../../orderPayload';

export interface IOrderPointItem {
  id: string;
  value: string;
  removing: boolean;
}

export interface IOrderAttachment {
  id: string;
  name: string;
  size: number;
  file: File;
}

type TOrderForm = ReturnType<typeof useOrderForm>;
export type TOrderFormState = TOrderForm['state'];
export type TOrderFormMethods = TOrderForm['methods'];

export const useOrderForm = (
  initialRecord: IOrderRecord | null,
  orderCounter: number
) => {
  const [orderType, setOrderType] = useState(initialRecord?.type ?? '');
  const [orderNumber] = useState(initialRecord?.number ?? `ПР-2026-00${orderCounter}`);
  const [orderDate, setOrderDate] = useState(
    toIsoDate(initialRecord?.orderDate || initialRecord?.date) ||
      dayjs().format(ORDER_DATE_FORMAT)
  );
  
  const [organizationId, setOrganizationId] = useState<number | null>(
    initialRecord?.organizationId ?? null
  );
  const [employeeId, setEmployeeId] = useState<number | null>(
    initialRecord?.employeeId ?? null
  );
  const [executorId, setExecutorId] = useState<number | null>(
    initialRecord?.executorId ?? null
  );
  
  const [orderStatus, setOrderStatus] = useState<TOrderStatus>(
    initialRecord?.status ?? 'draft'
  );
  
  const [orderPoints, setOrderPoints] = useState<IOrderPointItem[]>(() => {
    if (initialRecord && initialRecord.points.length > 0) {
      return initialRecord.points.map((value, i) => ({
        id: `point-${i + 1}`,
        value,
        removing: false,
      }));
    }
    return [{ id: 'point-1', value: '', removing: false }];
  });

  const [additionalBasis, setAdditionalBasis] = useState(initialRecord?.basis ?? '');
  const [orderNum, setOrderNum] = useState(initialRecord?.number ?? '');
  const [ministerName, setMinisterName] = useState(initialRecord?.ministerName ?? 'Ф.Қаҳҳорзода');
  const [ministerSigned, setMinisterSigned] = useState(
    initialRecord?.status === 'signed' || initialRecord?.status === 'approved'
  );
  const [attachments, setAttachments] = useState<IOrderAttachment[]>([]);
  const nextIdRef = useRef(1);
  const removeTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const timers = removeTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);
  
  const addAttachments = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const { valid, errors } = filterValidFiles(Array.from(fileList), {
      maxMb: MAX_ORDER_ATTACHMENT_MB,
      ext: ORDER_ATTACHMENT_EXTENSIONS,
    });
    errors.forEach((error) => toast.error(error));
    if (valid.length === 0) return;
    const newFiles: IOrderAttachment[] = valid.map((file) => ({
      id: `att-${nextIdRef.current++}`,
      name: file.name,
      size: file.size,
      file,
    }));
    setAttachments((prev) => [...prev, ...newFiles]);
  };

  const handleAttachInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    addAttachments(e.target.files);
    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const addPoint = () => {
    setOrderPoints((prev) => [
      ...prev,
      { id: `point-new-${nextIdRef.current++}`, value: '', removing: false },
    ]);
  };

  const updatePoint = (id: string, value: string) => {
    setOrderPoints((prev) =>
      prev.map((p) => (p.id === id ? { ...p, value } : p))
    );
  };

  const removePoint = (id: string) => {
    setOrderPoints((prev) =>
      prev.map((p) => (p.id === id ? { ...p, removing: true } : p))
    );
    const timer = setTimeout(() => {
      removeTimersRef.current.delete(timer);
      setOrderPoints((prev) => prev.filter((p) => p.id !== id));
    }, 280);
    removeTimersRef.current.add(timer);
  };

  return {
    state: {
      orderType, setOrderType,
      orderNumber,
      orderDate, setOrderDate,
      organizationId, setOrganizationId,
      employeeId, setEmployeeId,
      executorId, setExecutorId,
      orderStatus, setOrderStatus,
      orderPoints, setOrderPoints,
      additionalBasis, setAdditionalBasis,
      orderNum, setOrderNum,
      ministerName, setMinisterName,
      ministerSigned, setMinisterSigned,
      attachments, setAttachments,
    },
    methods: {
      addAttachments,
      handleAttachInputChange,
      removeAttachment,
      addPoint,
      updatePoint,
      removePoint,
    },
  };
};

import { useRef, useState } from 'react';
import { X, UploadCloud, FileText, ShieldCheck } from 'lucide-react';
import { Select } from 'antd';
import { ORDER_ATTACHMENT_ACCEPT } from '../../model';
import { OrderUserOptionLabel, SectionTitle } from './OrderFieldParts';
import {
  labelCls,
  selectStyle,
  type IOrderUserOption,
} from './orderFieldsModel';
import type { TOrderFormMethods, TOrderFormState } from '../useOrderForm';

interface IProps {
  state: TOrderFormState;
  methods: TOrderFormMethods;
  executors: IOrderUserOption[];
  executorsLoading: boolean;
  onExecutorSearch: (q: string) => void;
}

export const OrderExecutorCard = ({
  state,
  methods,
  executors,
  executorsLoading,
  onExecutorSearch,
}: IProps) => {
  const attachInputRef = useRef<HTMLInputElement>(null);
  const [cachedExecutor, setCachedExecutor] = useState<IOrderUserOption | null>(null);
  const matchedExecutor = executors.find((u) => u.id === state.executorId) ?? null;

  if (
    matchedExecutor &&
    (cachedExecutor?.id !== matchedExecutor.id ||
      cachedExecutor.name !== matchedExecutor.name ||
      cachedExecutor.photo !== matchedExecutor.photo)
  ) {
    setCachedExecutor(matchedExecutor);
  }

  return (
  <div className="w-full lg:w-[320px] flex flex-col gap-6 shrink-0">
    <div className="ui-glass bg-white rounded-2xl p-6 shadow-sm border border-slate-100 dark:bg-th-raised dark:border-th-high">
      <SectionTitle num={3} title="ИСПОЛНИТЕЛЬ" />
      <div className="space-y-5">
        <div>
          <label className={labelCls}>ВЫБРАТЬ ИСПОЛНИТЕЛЯ *</label>
          <Select
            value={state.executorId || undefined}
            onChange={(val) => {
              state.setExecutorId(val);
              const picked = executors.find((u) => u.id === val) ?? null;
              if (picked) setCachedExecutor(picked);
            }}
            placeholder="Выберите исполнителя"
            style={selectStyle}
            options={executors.map((u) => ({ value: u.id, label: u.name, user: u }))}
            optionRender={(option) => <OrderUserOptionLabel user={option.data.user} />}
            labelRender={(props) => {
              const user =
                executors.find((u) => u.id === props.value) ??
                (cachedExecutor?.id === Number(props.value) ? cachedExecutor : undefined);
              return user ? <OrderUserOptionLabel user={user} size="sm" /> : props.label;
            }}
            showSearch
            filterOption={false}
            onSearch={onExecutorSearch}
            loading={executorsLoading}
            notFoundContent={executorsLoading ? 'Поиск...' : 'Не найдено'}
          />
        </div>
        <div>
          <label className={labelCls}>ЭЦП ИСПОЛНИТЕЛЯ</label>
          <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl py-2.5 text-[12px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer">
            <ShieldCheck size={15} />
            <span>Подписать ЭЦП</span>
          </button>
        </div>
      </div>

      <div className="border-t border-slate-100 mt-6 pt-6 dark:border-th-high">
        <SectionTitle num={4} title="ЗАГРУЗИТЬ ПРИЛОЖЕНИЕ" />
        <input
          type="file"
          multiple
          accept={ORDER_ATTACHMENT_ACCEPT}
          ref={attachInputRef}
          onChange={methods.handleAttachInputChange}
          className="hidden"
        />
        <div onClick={() => attachInputRef.current?.click()} className="border-2 border-dashed border-th-accent-200 bg-th-accent-50/50 hover:bg-th-accent-50 rounded-xl p-5 text-center cursor-pointer transition-colors group dark:bg-th-accent-900/35 dark:hover:bg-th-accent-900/50 dark:border-th-accent-800/50">
          <UploadCloud size={28} className="text-th-accent-500 dark:text-th-accent-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
          <p className="text-th-accent-600 dark:text-th-accent-400 font-medium text-[13px] mb-1">Нажмите для выбора файла</p>
          <p className="text-[10px] text-th-accent-400/80 uppercase">PDF, DOC, DOCX, JPG, PNG (макс. 10 МБ)</p>
        </div>

        {state.attachments.length === 0 ? (
          <p className="text-[11px] text-slate-400 mt-4 text-center">Нет загруженных файлов</p>
        ) : (
          <div className="space-y-2 mt-4">
            {state.attachments.map((file) => (
              <div key={file.id} className="flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-100 rounded-lg dark:bg-th-base dark:border-th-high">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText size={14} className="text-slate-400 shrink-0" />
                  <span className="text-[12px] text-slate-600 truncate dark:text-slate-300">{file.name}</span>
                </div>
                <button onClick={() => methods.removeAttachment(file.id)} className="p-1 text-slate-400 hover:text-red-500 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
  );
};

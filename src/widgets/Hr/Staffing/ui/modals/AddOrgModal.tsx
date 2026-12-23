import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ISubOrganization, IEmployee, ORG_TYPES } from '../../model';
import { EmployeePickerModal } from './EmployeePickerModal';
import { If } from '@shared/ui/If';
import { useBodyScrollLockWithGutter } from './lib/useBodyScrollLockWithGutter';
import { OrgCuratorPickerSlot } from './addOrgModal/OrgCuratorPickerSlot';
import { AddOrgModalHeader } from './addOrgModal/AddOrgModalHeader';

export interface IAddOrgModalProps {
  onClose: () => void;
  onSave: (
    name: string,
    shortName: string,
    type: string,
    isMain: boolean,
    curatorName: string,
    curatorId?: number | null
  ) => void;
  employees: IEmployee[];
  organizations: ISubOrganization[];
  dark?: boolean;
}

export const AddOrgModal = ({
  onClose,
  onSave,
  employees,
  organizations,
  dark = false,
}: IAddOrgModalProps) => {
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [type, setType] = useState<string>(ORG_TYPES[0]);
  const [isMain, setIsMain] = useState(organizations.length === 0);
  const [curatorId, setCuratorId] = useState<number | null>(null);
  const [curatorName, setCuratorName] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState('');

  useBodyScrollLockWithGutter();

  const selectedEmp = employees.find((e) => e.id === curatorId) ?? null;

  const cardBg = dark ? 'bg-th-base' : 'bg-white';
  const inputBg = dark
    ? 'bg-th-raised border-th-high text-gray-100 placeholder:text-gray-600'
    : 'bg-gray-50 border-gray-200 text-gray-800 placeholder:text-gray-400';
  const labelCls = dark ? 'text-gray-400' : 'text-gray-500';
  const typeBtnActive = dark
    ? 'bg-th-accent-900/40 border-th-accent-500 text-th-accent-300'
    : 'bg-th-accent-50 border-th-accent-300 text-th-accent-700';
  const typeBtnInactive = dark
    ? 'border-th-high text-gray-400 hover:border-th-higher hover:bg-th-raised'
    : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50';
  const cancelCls = dark
    ? 'bg-th-raised text-gray-300 hover:bg-th-high'
    : 'bg-gray-100 text-gray-600 hover:bg-gray-200';
  const toggleBg = isMain ? 'bg-amber-500' : dark ? 'bg-th-high' : 'bg-gray-200';
  const toggleInfoBg = isMain
    ? dark
      ? 'border-amber-800/40 bg-amber-900/20'
      : 'border-amber-200 bg-amber-50'
    : dark
    ? 'border-th-high bg-th-raised'
    : 'border-gray-100 bg-gray-50';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
      />
      <div
        className={`relative ui-glass-overlay ${cardBg} rounded-3xl shadow-2xl w-full max-w-md overflow-hidden z-50`}
      >
        <AddOrgModalHeader isMain={isMain} onClose={onClose} />
        <div className="px-6 py-5 space-y-4">
          <div
            className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${toggleInfoBg}`}
          >
            <div>
              <p
                className={`text-sm font-semibold ${
                  dark ? 'text-gray-200' : 'text-gray-800'
                }`}
              >
                Вышестоящая организация
              </p>
              <p className={`text-xs mt-0.5 ${dark ? 'text-gray-500' : 'text-gray-500'}`}>
                Выделяется золотым цветом в структуре
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsMain((v) => !v)}
              className={`w-11 h-6 rounded-full transition-all relative shrink-0 ${toggleBg}`}
            >
              <motion.span
                className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
                animate={{ left: isMain ? 22 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
          <div>
            <label
              className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelCls}`}
            >
              Тип
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ORG_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                    type === t ? typeBtnActive : typeBtnInactive
                  }`}
                >
                  <span>{t}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label
              className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelCls}`}
            >
              Полное название *
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Министерство финансов..."
              className={`w-full px-4 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-th-accent-500/20 transition-all ${inputBg} ${
                error ? 'border-red-400' : ''
              }`}
            />
            <If is={!!error}>
              <p className="text-xs text-red-500 mt-1">{error}</p>
            </If>
          </div>
          <div>
            <label
              className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelCls}`}
            >
              Аббревиатура
            </label>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="МФ РТ"
              className={`w-full px-4 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-th-accent-500/20 transition-all ${inputBg}`}
            />
          </div>

          <OrgCuratorPickerSlot
            dark={dark}
            selectedEmp={selectedEmp}
            onClear={() => {
              setCuratorId(null);
              setCuratorName('');
            }}
            onOpenPicker={() => setPickerOpen(true)}
          />

          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-colors ${cancelCls}`}
            >
              Отмена
            </button>
            <button
              onClick={() => {
                if (!name.trim()) {
                  setError('Введите название');
                  return;
                }
                onSave(
                  name.trim(),
                  shortName.trim() || name.trim(),
                  type,
                  isMain,
                  curatorName,
                  curatorId
                );
              }}
              className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-colors shadow-lg ${
                name.trim()
                  ? isMain
                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                    : 'bg-th-accent-600 text-white hover:bg-th-accent-700'
                  : dark
                  ? 'bg-th-high text-gray-500 cursor-not-allowed'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              Создать
            </button>
          </div>
        </div>
      </div>
      <AnimatePresence>
        <If is={pickerOpen}>
          <EmployeePickerModal
            employees={employees}
            selectedId={curatorId}
            onSelect={(emp) => {
              setCuratorId(emp.id);
              setCuratorName(`${emp.lastName} ${emp.firstName}`);
            }}
            onClose={() => setPickerOpen(false)}
            title="Куратор организации"
            dark={dark}
          />
        </If>
      </AnimatePresence>
    </div>
  );
};

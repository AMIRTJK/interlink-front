import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { IStaffingDepartment, IEmployee } from '../../model';
import { EmployeePickerModal } from './EmployeePickerModal';
import { If } from '@shared/ui/If';
import { Unavailable } from '../components/Unavailable';
import { ManagerPickerSlot } from './editDeptModal/ManagerPickerSlot';
import { CuratorPickerSlot } from './editDeptModal/CuratorPickerSlot';

export interface IEditDeptModalProps {
  dept: IStaffingDepartment;
  existingDepts: IStaffingDepartment[];
  employees: IEmployee[];
  dark: boolean;
  onClose: () => void;
  onSave: (deptId: number, name: string, code: string) => void;
  isSaving?: boolean;
}

export const EditDeptModal = ({
  dept,
  existingDepts,
  employees,
  dark,
  onClose,
  onSave,
  isSaving = false,
}: IEditDeptModalProps) => {
  const [name, setName] = useState(dept.name);
  const [curatorId, setCuratorId] = useState<number | null>(dept.curatorId);
  const [curatorName, setCuratorName] = useState(dept.curatorName);
  const [managerId, setManagerId] = useState<number | null>(dept.managerId ?? null);
  const [managerName, setManagerName] = useState(dept.managerName ?? '');
  const [parentDeptId, setParentDeptId] = useState<number | null>(dept.parentDeptId);
  const [curatorPickerOpen, setCuratorPickerOpen] = useState(false);
  const [managerPickerOpen, setManagerPickerOpen] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState(dept.code);
  const [codeError, setCodeError] = useState('');

  React.useEffect(() => {
    const currentCount = Number(document.body.getAttribute('data-modal-count') || 0);
    document.body.setAttribute('data-modal-count', String(currentCount + 1));
    document.body.style.overflow = 'hidden';
    return () => {
      const nextCount = Number(document.body.getAttribute('data-modal-count') || 1) - 1;
      document.body.setAttribute('data-modal-count', String(nextCount));
      if (nextCount <= 0) {
        document.body.style.overflow = '';
        document.body.removeAttribute('data-modal-count');
      }
    };
  }, []);

  const selectedCuratorEmp = employees.find((e) => e.id === curatorId) ?? null;
  const selectedManagerEmp = employees.find((e) => e.id === managerId) ?? null;
  const otherDepts = existingDepts.filter((d) => d.id !== dept.id);

  const cardBg = dark ? 'bg-th-base' : 'bg-white';
  const inputBg = dark
    ? 'bg-th-raised border-th-high text-gray-100'
    : 'bg-gray-50 border-gray-200 text-gray-800';
  const selectBg = dark
    ? 'bg-th-raised border-th-high text-gray-200'
    : 'bg-gray-50 border-gray-200 text-gray-700';
  const labelCls = dark ? 'text-gray-400' : 'text-gray-500';
  const cancelCls = dark
    ? 'bg-th-raised text-gray-300 hover:bg-th-high'
    : 'bg-gray-100 text-gray-600 hover:bg-gray-200';
  const sectionDivider = dark ? 'border-th-high/60' : 'border-gray-100';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
      />
      <div
        className={`relative ui-glass-overlay ${cardBg} rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden z-50`}
      >
        <div
          className="px-6 py-4 border-b"
          style={{
            background: 'linear-gradient(135deg,#4f46e5,#7c3aed)',
            borderColor: dark ? '#374151' : '#f3f4f6',
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Редактировать отдел</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="p-2 rounded-xl hover:bg-white/20 text-white/70 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label
              className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelCls}`}
            >
              Название *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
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
              Код *
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setCodeError('');
              }}
              placeholder="finance"
              className={`w-full px-4 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-th-accent-500/20 transition-all ${inputBg} ${
                codeError ? 'border-red-400' : ''
              }`}
            />
            <If is={!!codeError}>
              <p className="text-xs text-red-500 mt-1">{codeError}</p>
            </If>
          </div>
          <Unavailable>
            <div className="space-y-4">
              <If is={otherDepts.length > 0}>
                <div>
                  <label
                    className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${labelCls}`}
                  >
                    Подчинён отделу
                  </label>
                  <select
                    value={parentDeptId ?? ''}
                    onChange={(e) =>
                      setParentDeptId(e.target.value ? Number(e.target.value) : null)
                    }
                    className={`w-full px-4 py-3 rounded-2xl border text-sm focus:outline-none focus:ring-2 focus:ring-th-accent-500/20 transition-all ${selectBg}`}
                  >
                    <option value="">— Корневой отдел —</option>
                    {otherDepts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </If>
              <div className={`border-t ${sectionDivider}`} />

              <ManagerPickerSlot
                dark={dark}
                selectedManagerEmp={selectedManagerEmp}
                managerName={managerName}
                onClear={() => {
                  setManagerId(null);
                  setManagerName('');
                }}
                onOpenPicker={() => setManagerPickerOpen(true)}
              />

              <CuratorPickerSlot
                dark={dark}
                selectedCuratorEmp={selectedCuratorEmp}
                curatorName={curatorName}
                onClear={() => {
                  setCuratorId(null);
                  setCuratorName('');
                }}
                onOpenPicker={() => setCuratorPickerOpen(true)}
              />
            </div>
          </Unavailable>

          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-colors ${cancelCls}`}
            >
              Отмена
            </button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={isSaving}
              onClick={() => {
                if (!name.trim() || !code.trim()) {
                  setError(name.trim() ? '' : 'Введите название');
                  setCodeError(code.trim() ? '' : 'Введите код');
                  return;
                }
                onSave(dept.id, name.trim(), code.trim());
              }}
              className="flex-1 py-3 rounded-2xl bg-th-accent-600 text-white text-sm font-semibold hover:bg-th-accent-700 transition-colors shadow-lg shadow-th-accent-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Сохранить
            </motion.button>
          </div>
        </div>
        </div>
      <AnimatePresence>
        <If is={managerPickerOpen}>
          <EmployeePickerModal
            employees={employees}
            selectedId={managerId}
            onSelect={(emp) => {
              setManagerId(emp.id);
              setManagerName(`${emp.lastName} ${emp.firstName}`);
            }}
            onClose={() => setManagerPickerOpen(false)}
            title="Выбор руководителя"
            dark={dark}
          />
        </If>
        <If is={curatorPickerOpen}>
          <EmployeePickerModal
            employees={employees}
            selectedId={curatorId}
            onSelect={(emp) => {
              setCuratorId(emp.id);
              setCuratorName(`${emp.lastName} ${emp.firstName}`);
            }}
            onClose={() => setCuratorPickerOpen(false)}
            title="Выбор куратора"
            dark={dark}
          />
        </If>
      </AnimatePresence>
    </div>
  );
};

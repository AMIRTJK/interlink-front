import { X, Network, Landmark } from 'lucide-react';
import { If } from '@shared/ui/If';

interface IProps {
  isMain: boolean;
  onClose: () => void;
}

export function AddOrgModalHeader({ isMain, onClose }: IProps) {
  return (
    <div
      className="px-6 py-5"
      style={{
        background: isMain
          ? 'linear-gradient(135deg,#b45309,#d97706 50%,#f59e0b)'
          : 'linear-gradient(135deg,#4f46e5,#7c3aed)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center">
            <If is={isMain}>
              <Landmark size={16} className="text-white" />
            </If>
            <If is={!isMain}>
              <Network size={16} className="text-white" />
            </If>
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Новая организация</h2>
            <p className="text-xs text-white/60 mt-0.5">
              {isMain ? 'Вышестоящая организация' : 'Подведомственная'}
            </p>
          </div>
        </div>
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
  );
}

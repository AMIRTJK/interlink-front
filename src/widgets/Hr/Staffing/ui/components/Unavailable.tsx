import type { ReactNode } from 'react';
import { Tooltip } from '@shared/ui';

interface IProps {
  children: ReactNode;
  className?: string;
}

/**
 * Отключает элементы, для которых на бэкенде ещё нет ручки. pointer-events
 * снимаем с содержимого, иначе отключённая кнопка не даст показать подсказку.
 */
export const Unavailable = ({ children, className = '' }: IProps) => (
  <Tooltip title="Функция пока недоступна">
    <div className={`cursor-not-allowed ${className}`}>
      <fieldset
        disabled
        className="flex flex-col w-full min-w-0 opacity-50 pointer-events-none"
      >
        {children}
      </fieldset>
    </div>
  </Tooltip>
);

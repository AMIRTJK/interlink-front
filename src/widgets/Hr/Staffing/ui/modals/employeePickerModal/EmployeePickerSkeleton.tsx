interface IProps {
  dark: boolean;
}

export const EmployeePickerSkeleton = ({ dark }: IProps) => (
  <div className="space-y-1">
    {Array.from({ length: 5 }).map((_, idx) => (
      <div
        key={idx}
        className="flex items-center gap-3 px-3 py-2.5 rounded-2xl animate-pulse"
      >
        <div
          className={`w-9 h-9 aspect-square rounded-full shrink-0 ${
            dark ? 'bg-th-raised' : 'bg-gray-200'
          }`}
        />
        <div className="flex-1 min-w-0 space-y-2">
          <div
            className={`h-3.5 rounded-md ${
              dark ? 'bg-th-raised' : 'bg-gray-200'
            }`}
            style={{ width: `${55 + (idx % 3) * 15}%` }}
          />
          <div
            className={`h-2.5 rounded-md ${
              dark ? 'bg-th-raised/60' : 'bg-gray-200/70'
            }`}
            style={{ width: `${35 + (idx % 2) * 20}%` }}
          />
        </div>
      </div>
    ))}
  </div>
);

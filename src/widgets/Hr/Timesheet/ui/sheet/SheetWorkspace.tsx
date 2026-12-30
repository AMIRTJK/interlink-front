import { useState } from "react";
import { Button } from "antd";
import { Shield, WandSparkles } from "lucide-react";
import { cn } from "@shared/lib";
import { useSaveEntries } from "../../api/useSaveEntries";
import type { TTimesheetData } from "../../api/useTimesheetData";
import { groupRowsBySection, type TPeriod } from "../../lib";
import { NO_DEPARTMENT_NAME, type ITimesheet, type ITimesheetRow } from "../../model";
import { SURFACE } from "../common/classes";
import { BulkFillModal } from "./BulkFillModal";
import { EntryModal, type IEntryCell } from "./EntryModal";
import { MarkToolbar } from "./MarkToolbar";
import { PaperHeader } from "./PaperHeader";
import { RouteSection } from "./RouteSection";
import { SheetHeader } from "./SheetHeader";
import { SheetStatusBar } from "./SheetStatusBar";
import { SheetSummary } from "./SheetSummary";
import { SheetTable } from "./SheetTable";
import { SummaryUnits } from "./SummaryUnits";
import { useSheetRows } from "./useSheetRows";

interface IProps {
  data: TTimesheetData;
  rows: ITimesheetRow[];
  period: TPeriod;
  sheet: ITimesheet;
  onBack: () => void;
  onOpenSheet: (sheetId: string) => void;
}

const ORGANIZATION_PLACEHOLDER = "Организация";

export const SheetWorkspace = ({ data, rows, period, sheet, onBack, onOpenSheet }: IProps) => {
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [openCell, setOpenCell] = useState<IEntryCell | null>(null);
  const saveEntries = useSaveEntries(data.organization.savingOrganizationId);
  // Пока у месяца нет табелей подразделений, складывать не из чего: сводный ведут напрямую.
  const isMerged = sheet.kind === "summary" && !period.isSingle && period.units.length > 0;
  // Статусов в API нет — табель открыт для правок всегда.
  const isEditable = !isMerged && (sheet.status === null || sheet.status === "draft");
  const sheetRows = useSheetRows({
    source: isMerged ? rows : rows.filter((row) => row.sheetId === sheet.id),
    year: sheet.year,
    month: sheet.month,
    calendar: data.calendar,
    isEditable,
    onSave: saveEntries,
  });
  const signatures = data.signatures.filter((step) => step.sheetId === sheet.id);
  const sections = groupRowsBySection(sheetRows.rows)
    .map((group) => group.section || NO_DEPARTMENT_NAME)
    .join(", ");

  return (
    <div className="ts-scope">
      <SheetHeader
        title={period.title}
        status={sheet.status}
        isEditable={isEditable}
        onBack={onBack}
      />
      <p
        data-print-hide
        className="mt-4 flex items-start gap-2 px-1 text-xs leading-5 text-amber-700 dark:text-amber-400"
      >
        <Shield className="mt-0.5 size-4 shrink-0" />
        <span>
          {sections || sheet.title} ·{" "}
          {isMerged
            ? "Сводный табель складывается из табелей подразделений; отметки меняются в них."
            : "Участники маршрута и история показаны внизу документа."}
        </span>
      </p>
      {isEditable && (
        <>
          <div data-print-hide className="mt-4">
            <Button icon={<WandSparkles className="size-4" />} onClick={() => setIsBulkOpen(true)}>
              Массовое заполнение
            </Button>
          </div>
          <MarkToolbar
            brush={sheetRows.brush}
            isSaving={sheetRows.isSaving}
            onBrushChange={sheetRows.setBrush}
          />
        </>
      )}
      <article
        data-timesheet-paper
        className={cn(SURFACE, "mt-4 overflow-hidden rounded-3xl shadow-xs")}
      >
        <PaperHeader
          sheet={sheet}
          organization={data.organization.organizationName ?? ORGANIZATION_PLACEHOLDER}
          approval={signatures[signatures.length - 1]}
        />
        <SheetTable
          sheet={sheet}
          calendar={data.calendar}
          isEditable={isEditable}
          sheetRows={sheetRows}
          onOpenDay={setOpenCell}
        />
        <SheetSummary sheet={sheet} rows={sheetRows.rows} calendar={data.calendar} />
        {isMerged && <SummaryUnits units={period.units} onOpen={onOpenSheet} />}
        <RouteSection
          period={period}
          sheet={sheet}
          isMerged={isMerged}
          signatures={signatures}
          events={data.events.filter((event) => event.sheetId === sheet.id)}
        />
      </article>
      <SheetStatusBar status={sheet.status} isMerged={isMerged} />
      {openCell && (
        <EntryModal
          cell={openCell}
          year={sheet.year}
          month={sheet.month}
          calendar={data.calendar}
          onClose={() => setOpenCell(null)}
          onSubmit={(entry) => {
            setOpenCell(null);
            void sheetRows.saveEntries([entry]);
          }}
        />
      )}
      {isBulkOpen && (
        <BulkFillModal
          sheet={sheet}
          rows={sheetRows.rows}
          calendar={data.calendar}
          onApply={sheetRows.saveEntries}
          onClose={() => setIsBulkOpen(false)}
        />
      )}
    </div>
  );
};

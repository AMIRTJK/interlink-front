import { useEffect } from "react";
import { useUrlState } from "@shared/lib";
import { FormTheme } from "../Form";
import { DEFAULT_CALENDAR } from "./calendar";
import { parseMonth } from "./lib";
import { MonthScreen } from "./ui/MonthScreen";
import { TimesheetRegistry } from "./ui/registry/TimesheetRegistry";
import { TimesheetSettings } from "./ui/settings/TimesheetSettings";
import "./ui/style.css";

const URL_DEFAULTS = { month: "", sheet: "", screen: "" };
const SETTINGS_SCREEN = "settings";

const TimesheetScreen = () => {
  const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);

  // Реестр, месяц и табель живут на одном адресе, поэтому прокрутку к началу делаем сами.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [urlState.month, urlState.sheet, urlState.screen]);

  if (urlState.screen === SETTINGS_SCREEN) {
    return (
      <TimesheetSettings calendar={DEFAULT_CALENDAR} onBack={() => setUrlState({ screen: "" })} />
    );
  }

  const date = parseMonth(urlState.month);
  if (!date) {
    return (
      <TimesheetRegistry
        onOpen={(month) => setUrlState({ month, sheet: "" })}
        onOpenSettings={() => setUrlState({ screen: SETTINGS_SCREEN })}
      />
    );
  }

  return (
    <MonthScreen
      key={urlState.month}
      year={date.year}
      month={date.month}
      monthKey={urlState.month}
      onBack={() => setUrlState({ month: "", sheet: "" })}
    />
  );
};

export const TimesheetWidget = () => (
  <FormTheme>
    <TimesheetScreen />
  </FormTheme>
);

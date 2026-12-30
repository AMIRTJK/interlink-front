import { ACKNOWLEDGEMENT_TEXTS } from "./acknowledgements";
import { AGREEMENT_TEXTS } from "./agreements";
import { APPLICATION_TEXTS } from "./applications";
import { LABOR_TEXTS } from "./labor";
import { LIABILITY_TEXTS } from "./liability";
import { POLICY_TEXTS } from "./policies";

/** Тексты по id вида из каталога; у сканов и видов из справочника их нет. */
export const TEMPLATES: Partial<Record<string, string>> = {
  ...LABOR_TEXTS,
  ...APPLICATION_TEXTS,
  ...AGREEMENT_TEXTS,
  ...POLICY_TEXTS,
  ...ACKNOWLEDGEMENT_TEXTS,
  ...LIABILITY_TEXTS,
};

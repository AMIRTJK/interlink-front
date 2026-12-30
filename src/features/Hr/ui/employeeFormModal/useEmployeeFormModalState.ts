import { useState, useEffect, useRef } from "react";
import type { IAdminUser, IPassportOcrResponse } from "@entities/hr";
import { toast } from "@shared/lib";
import type { IPassportSides } from "../PassportUploadStep";
import type { IEmployeeFormValues, TEmployeeFormChange } from "../../formValues";
import {
  applyPassportOcr,
  buildEmployeeFormData,
  mapEmployeeToForm,
  prepareEmployeePayload,
  validateEmployee,
} from "../../lib";
import { findDuplicates, type IDuplicateMatch } from "../../duplicates";
import { useFormUsers } from "../../useFormUsers";
import {
  EMPTY_PASSPORT,
  IPassportMeta,
  PASSPORT_DRAFT_KEY,
  readPassportDraft,
  sideToStored,
} from "./employeeFormModalModel";
import { useEmployeeMutations } from "./useEmployeeMutations";
import { useModalShell } from "./useModalShell";

interface IUseEmployeeFormModalStateProps {
  open: boolean;
  onClose: () => void;
  employee?: IAdminUser | null;
}

export function useEmployeeFormModalState({
  open,
  onClose,
  employee,
}: IUseEmployeeFormModalStateProps) {
  const isEdit = !!employee?.id;
  const { createM, updateM, ocrM } = useEmployeeMutations(employee);
  const users = useFormUsers(open && !isEdit);
  const [duplicates, setDuplicates] = useState<IDuplicateMatch[]>([]);
  const [values, setValues] = useState<IEmployeeFormValues>(() =>
    open && employee ? mapEmployeeToForm(employee) : {},
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passport, setPassport] = useState<IPassportSides>(() =>
    open && !employee ? readPassportDraft() : EMPTY_PASSPORT,
  );
  const [passportMeta, setPassportMeta] = useState<IPassportMeta | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [prevSync, setPrevSync] = useState({ open, employee });
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (prevSync.open !== open || prevSync.employee !== employee) {
    setPrevSync({ open, employee });
    if (open) {
      setErrors({});
      setDuplicates([]);
      setShowForm(false);
      setPassportMeta(null);
      if (employee) {
        setPassport(EMPTY_PASSPORT);
        setValues(mapEmployeeToForm(employee));
      } else {
        setValues({});
        setPassport(readPassportDraft());
      }
    }
  }

  useEffect(
    () => () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    },
    [],
  );

  const canProceed = !!passport.front;
  const formVisible = isEdit || showForm;

  useModalShell(open, onClose);

  const handlePassportChange = async (val: IPassportSides) => {
    setPassport(val);
    if (isEdit) return;
    if (!val.front && !val.back) {
      localStorage.removeItem(PASSPORT_DRAFT_KEY);
      return;
    }
    try {
      const [front, back] = await Promise.all([
        sideToStored(val.front),
        sideToStored(val.back),
      ]);
      localStorage.setItem(PASSPORT_DRAFT_KEY, JSON.stringify({ front, back }));
    } catch {
      // ignore quota exceed
    }
  };

  const handleChange: TEmployeeFormChange = (name, value) => {
    setValues((prev) => {
      const next: IEmployeeFormValues = { ...prev, [name]: value };
      if (name === "organization_id") {
        next.department_ids = undefined;
      }
      return next;
    });
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleProceed = () => {
    if (!passport.front || ocrM.isPending) return;

    const fd = new FormData();
    fd.append("passport_front", passport.front.file);
    if (passport.back) fd.append("passport_back", passport.back.file);

    ocrM.mutate(fd, {
      onSuccess: (data: IPassportOcrResponse) => {
        setPassportMeta({
          passport_front_path: data?.passport_front_path ?? null,
          passport_back_path: data?.passport_back_path ?? null,
          passport_ocr_scanned_at: data?.passport_ocr_scanned_at ?? null,
          passport_ocr_data: data?.passport_ocr_data ?? null,
        });
        setValues((prev) => applyPassportOcr(prev, data?.passport_ocr_data?.fields, true));
        setShowForm(true);
      },
    });
  };

  const closeDuplicates = () => setDuplicates([]);

  const submitEmployee = () => {
    const payload: Record<string, unknown> = {
      ...prepareEmployeePayload(values, isEdit ? employee : null),
      ...(passportMeta ?? {}),
    };
    if (isEdit) delete payload.password;

    const formData = buildEmployeeFormData(payload);
    if (isEdit) formData.append("_method", "PUT");

    const onSuccess = () => {
      localStorage.removeItem(PASSPORT_DRAFT_KEY);
      setValues({});
      setErrors({});
      setPassport(EMPTY_PASSPORT);
      setPassportMeta(null);
      setShowForm(false);
      onClose();
    };

    if (isEdit) {
      updateM.mutate(formData, { onSuccess });
    } else {
      createM.mutate(formData, { onSuccess });
    }
  };

  const handleCreateAnyway = () => {
    closeDuplicates();
    submitEmployee();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateEmployee(values, isEdit);
    setErrors(errs);
    const [firstErrorField] = Object.keys(errs);
    if (firstErrorField !== undefined) {
      toast.error(`Проверьте форму: ${errs[firstErrorField]}`);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(() => {
        const errorEl = document.querySelector(".hr-create-form .text-red-500");
        errorEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    const found = isEdit ? [] : findDuplicates(values, users);
    if (found.length > 0) {
      setDuplicates(found);
      return;
    }
    submitEmployee();
  };

  const isPending = isEdit ? updateM.isPending : createM.isPending;

  return {
    isEdit,
    values,
    errors,
    passport,
    showForm,
    setShowForm,
    canProceed,
    formVisible,
    ocrM,
    isPending,
    handlePassportChange,
    handleChange,
    handleProceed,
    handleSubmit,
    duplicates,
    closeDuplicates,
    handleCreateAnyway,
  };
}

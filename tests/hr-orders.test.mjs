// Приказы: дата уходит на сервер как ГГГГ-ММ-ДД, незаполненная форма не
// отправляется, а выбранные файлы попадают в запрос.
import test from "node:test";
import assert from "node:assert/strict";

const { buildOrderPayload, toIsoDate, toOrderMultipartFields } = await import(
  "../src/widgets/Hr/Orders/orderPayload.ts"
);
const { buildFormData } = await import("../src/shared/lib/utils.ts");

const VALUES = {
  organizationId: 1,
  employeeId: 2,
  executorId: 3,
  type: "Приказ об отпуске",
  number: "ПР-1",
  date: "2026-03-05",
  basis: "",
  points: ["Первый", "  ", "Второй"],
  ministerName: "Министр",
  ministerSigned: false,
  executorSigned: false,
  status: "draft",
};

test("дата приводится к ГГГГ-ММ-ДД без перестановки дня и месяца", () => {
  assert.equal(toIsoDate("05.03.2026"), "2026-03-05");
  assert.equal(toIsoDate("25.12.2026"), "2026-12-25");
  assert.equal(toIsoDate("2026-03-05"), "2026-03-05");
  assert.equal(toIsoDate("2026-03-05T00:00:00.000000Z"), "2026-03-05");
  assert.equal(toIsoDate(""), "");
  assert.equal(toIsoDate(null), "");
  assert.equal(toIsoDate("Invalid Date"), "");
});

test("заполненная форма превращается в тело запроса", () => {
  const { payload, error } = buildOrderPayload(VALUES);
  assert.equal(error, null);
  assert.deepEqual(payload, {
    organization_id: 1,
    employee_id: 2,
    executor_id: 3,
    type: "Приказ об отпуске",
    number: "ПР-1",
    order_date: "2026-03-05",
    basis: "",
    points: ["Первый", "Второй"],
    minister_name: "Министр",
    minister_signed: false,
    executor_signed: false,
    status: "draft",
  });
});

test("подпись министра переводит в «Подписан» только черновик", () => {
  const statusOf = (status) =>
    buildOrderPayload({ ...VALUES, ministerSigned: true, status }).payload.status;
  assert.equal(statusOf("draft"), "signed");
  assert.equal(statusOf("approved"), "approved");
});

test("без обязательного поля запрос не собирается", () => {
  const cases = [
    [{ organizationId: null }, "Выберите организацию"],
    [{ type: "" }, "Выберите тип приказа"],
    [{ date: "" }, "Укажите дату приказа"],
    [{ employeeId: null }, "Выберите сотрудника"],
    [{ executorId: null }, "Выберите исполнителя"],
  ];
  for (const [patch, message] of cases) {
    assert.deepEqual(buildOrderPayload({ ...VALUES, ...patch }), {
      payload: null,
      error: message,
    });
  }
});

test("файлы уходят в attachments, флаги — единицей и нулём", () => {
  const { payload } = buildOrderPayload({ ...VALUES, ministerSigned: true });
  const files = [new File(["a"], "a.pdf"), new File(["b"], "b.docx")];
  const form = buildFormData(toOrderMultipartFields(payload, files));

  assert.equal(form.get("attachments[0]").name, "a.pdf");
  assert.equal(form.get("attachments[1]").name, "b.docx");
  assert.equal(form.get("minister_signed"), "1");
  assert.equal(form.get("executor_signed"), "0");
  assert.equal(form.get("points[1]"), "Второй");
  assert.equal(form.get("order_date"), "2026-03-05");
});

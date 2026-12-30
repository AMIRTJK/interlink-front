const PRINT_CLASS = "timesheet-print";

export const printSheet = () => {
  const style = document.createElement("style");
  style.textContent = "@page { size: A4 landscape; margin: 8mm; }";
  document.head.append(style);
  document.documentElement.classList.add(PRINT_CLASS);
  window.addEventListener(
    "afterprint",
    () => {
      style.remove();
      document.documentElement.classList.remove(PRINT_CLASS);
    },
    { once: true },
  );
  window.print();
};

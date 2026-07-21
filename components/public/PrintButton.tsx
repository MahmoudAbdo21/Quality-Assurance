"use client";

export default function PrintButton() {
  return (
    <button type="button" className="action-btn print-page-button" onClick={() => window.print()}>
      طباعة الشهادة أو حفظها PDF
    </button>
  );
}

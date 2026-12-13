"use client";

import { createContext, useContext, useId, useRef, useState } from "react";
import { buttonClass } from "@/components/ui";
import { MAX_REPORT_BYTES, MAX_REPORT_BYTES_TOTAL, MAX_REPORTS } from "@/lib/assistant/request";

/*
  Findable PDF reports imported for the assistant. Kept in this browser tab only (React state in the
  app frame, so they survive moving between pages); never uploaded to storage. They are sent to the
  assistant with each question and forgotten when the tab is closed or reloaded.
*/
export type Report = { name: string; data: string; bytes: number };
type Ctx = { reports: Report[]; add: (r: Report) => void; remove: (name: string) => void; clear: () => void };
const ReportsContext = createContext<Ctx | null>(null);

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const [reports, setReports] = useState<Report[]>([]);
  const value: Ctx = {
    reports,
    add: (r) => setReports((list) => [...list.filter((x) => x.name !== r.name), r]),
    remove: (name) => setReports((list) => list.filter((x) => x.name !== name)),
    clear: () => setReports([]),
  };
  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports(): Ctx {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error("useReports must be used inside ReportsProvider");
  return ctx;
}

export const formatBytes = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / (1024 * 1024)).toFixed(1)} MB`);

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function ReportImporter() {
  const { reports, add, remove } = useReports();
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const used = reports.reduce((n, r) => n + r.bytes, 0);

  async function importFiles(files: FileList | File[]) {
    let total = used;
    let count = reports.length;
    for (const file of Array.from(files)) {
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) return setMessage({ tone: "error", text: `${file.name} isn't a PDF. Import the PDF report Findable produces.` });
      if (file.size > MAX_REPORT_BYTES) return setMessage({ tone: "error", text: `${file.name} is ${formatBytes(file.size)}. Reports must be ${formatBytes(MAX_REPORT_BYTES)} or smaller.` });
      if (count >= MAX_REPORTS && !reports.some((r) => r.name === file.name)) return setMessage({ tone: "error", text: `You can import up to ${MAX_REPORTS} reports at a time. Remove one first.` });
      if (total + file.size > MAX_REPORT_BYTES_TOTAL) return setMessage({ tone: "error", text: `Together the reports would be over ${formatBytes(MAX_REPORT_BYTES_TOTAL)}. Remove one first.` });
      const data = await readAsBase64(file);
      if (!data.startsWith("JVBERi0")) return setMessage({ tone: "error", text: `${file.name} doesn't look like a valid PDF.` });
      add({ name: file.name, data, bytes: file.size });
      total += file.size;
      count += 1;
      setMessage({ tone: "ok", text: `${file.name} imported. The assistant can now use it.` });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void importFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-start gap-4 border border-dashed p-8 ${dragging ? "border-action bg-surface" : "border-line-strong bg-surface-muted"}`}
      >
        <p className="font-display text-xl font-medium tracking-[-0.02em]">Drop a Findable PDF report here</p>
        <p className="text-sm text-muted">PDF only, up to {formatBytes(MAX_REPORT_BYTES)}, {MAX_REPORTS} reports at a time.</p>
        <label htmlFor={inputId} className={`${buttonClass("primary")} cursor-pointer`}>
          Choose a PDF
        </label>
        <input
          ref={input}
          id={inputId}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) void importFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {message && (
        <p role={message.tone === "error" ? "alert" : "status"} className={`text-sm ${message.tone === "error" ? "text-danger" : "text-success"}`}>
          {message.text}
        </p>
      )}
      {reports.length > 0 && (
        <ul aria-label="Imported reports" className="border-t border-line">
          {reports.map((r) => (
            <li key={r.name} className="flex items-center justify-between gap-4 border-b border-line py-3.5">
              <span className="min-w-0">
                <span className="block truncate font-medium text-ink">{r.name}</span>
                <span className="text-sm text-muted">{formatBytes(r.bytes)} · this tab only</span>
              </span>
              <button type="button" onClick={() => remove(r.name)} className={buttonClass("ghost", "sm")} aria-label={`Remove ${r.name}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

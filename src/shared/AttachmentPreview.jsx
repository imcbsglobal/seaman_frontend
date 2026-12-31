import { useEffect, useState } from "react";
import { X } from "lucide-react";

export default function AttachmentPreview({ file, onClose }) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return undefined;
    let objectUrl = "";
    const controller = new AbortController();
    setPreviewUrl("");
    setError("");
    fetch(file.url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`File request failed (${response.status}).`);
        return response.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError("Could not load this file. Please check your connection and try again.");
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  if (!file) return null;
  const isImage = /\.(png|jpe?g|gif|webp|bmp|tiff?)$/i.test(file.name);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={`Viewing ${file.name}`} onClick={onClose}>
      <section className="flex h-[min(92dvh,60rem)] w-full max-w-6xl flex-col overflow-hidden rounded-lg bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <h2 className="min-w-0 truncate text-sm font-semibold text-ink">{file.name}</h2>
          <button type="button" aria-label="Close file preview" onClick={onClose} className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-ink"><X size={18} /></button>
        </header>
        {error ? (
          <div role="alert" className="flex flex-1 items-center justify-center p-6 text-sm text-red-700">{error}</div>
        ) : !previewUrl ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-500">Loading preview…</div>
        ) : isImage ? (
          <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-slate-100 p-3">
            <img src={previewUrl} alt={file.name} className="max-h-full max-w-full object-contain" />
          </div>
        ) : (
          <iframe title={file.name} src={previewUrl} className="min-h-0 flex-1 border-0" />
        )}
      </section>
    </div>
  );
}

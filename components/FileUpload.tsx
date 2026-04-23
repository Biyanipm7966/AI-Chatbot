"use client";

import { useState, useCallback } from "react";
import { Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface Props {
  onUploadSuccess: (filename: string) => void;
}

type UploadState = "idle" | "uploading" | "success" | "error";

export default function FileUpload({ onUploadSuccess }: Props) {
  const [state, setState] = useState<UploadState>("idle");
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);

  const upload = useCallback(
    async (file: File) => {
      setState("uploading");
      setMessage(`Indexing ${file.name}…`);

      const form = new FormData();
      form.append("file", file);

      try {
        const res = await fetch("/api/upload", { method: "POST", body: form });
        const data = await res.json();

        if (!res.ok) {
          setState("error");
          setMessage(data.error ?? "Upload failed");
          setTimeout(() => setState("idle"), 3000);
          return;
        }

        setState("success");
        setMessage(`Indexed ${data.chunks} chunks from ${file.name}`);
        onUploadSuccess(file.name);
        setTimeout(() => setState("idle"), 4000);
      } catch {
        setState("error");
        setMessage("Network error — is the server running?");
        setTimeout(() => setState("idle"), 3000);
      }
    },
    [onUploadSuccess]
  );

  const handleFile = (file: File) => {
    const allowed = ["application/pdf", "text/plain", "text/markdown"];
    if (!allowed.includes(file.type)) {
      setState("error");
      setMessage("Only PDF, TXT, MD files allowed");
      setTimeout(() => setState("idle"), 3000);
      return;
    }
    upload(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div>
      <p className="text-xs font-medium text-white/40 uppercase tracking-wider mb-2">
        Upload Documents
      </p>

      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 cursor-pointer transition-all ${
          dragging
            ? "border-violet-400 bg-violet-400/10"
            : "border-white/15 hover:border-violet-400/50 hover:bg-white/5"
        }`}
      >
        <input
          type="file"
          className="sr-only"
          accept=".pdf,.txt,.md"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
          disabled={state === "uploading"}
        />

        {state === "uploading" ? (
          <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
        ) : state === "success" ? (
          <CheckCircle className="w-6 h-6 text-emerald-400" />
        ) : state === "error" ? (
          <AlertCircle className="w-6 h-6 text-red-400" />
        ) : (
          <Upload className="w-6 h-6 text-white/30" />
        )}

        <div className="text-center">
          {state === "idle" ? (
            <>
              <p className="text-xs text-white/50">Drop file or click to browse</p>
              <p className="text-[11px] text-white/25 mt-1">PDF · TXT · MD</p>
            </>
          ) : (
            <p
              className={`text-xs text-center ${
                state === "error"
                  ? "text-red-400"
                  : state === "success"
                  ? "text-emerald-400"
                  : "text-white/60"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </label>
    </div>
  );
}

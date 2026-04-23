"use client";

import { Source } from "@/lib/rag";
import { FileText } from "lucide-react";

interface Props {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  streaming?: boolean;
}

export default function MessageBubble({ role, content, sources, streaming }: Props) {
  const isUser = role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${
          isUser
            ? "bg-violet-600 text-white"
            : "bg-white/10 text-white/70"
        }`}
      >
        {isUser ? "U" : "AI"}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%] space-y-2 ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "bg-violet-600 text-white rounded-tr-sm"
              : "bg-white/8 text-white/90 rounded-tl-sm border border-white/10"
          } ${streaming ? "cursor-blink" : ""}`}
        >
          {content || (streaming ? "" : "…")}
        </div>

        {/* Sources */}
        {sources && sources.length > 0 && (
          <div className="space-y-1 w-full">
            <p className="text-[11px] text-white/30 px-1">Sources</p>
            {sources.map((s, i) => (
              <div
                key={i}
                className="flex items-start gap-2 bg-white/5 border border-white/8 rounded-lg px-3 py-2"
              >
                <FileText className="w-3.5 h-3.5 text-violet-400 mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-violet-300 font-medium truncate">{s.filename}</p>
                  <p className="text-[11px] text-white/40 mt-0.5 line-clamp-2">{s.excerpt}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

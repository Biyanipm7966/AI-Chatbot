"use client";

import { useState } from "react";
import ChatInterface from "@/components/ChatInterface";
import FileUpload from "@/components/FileUpload";
import { BookOpen } from "lucide-react";

export default function Home() {
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 flex-shrink-0 border-r border-white/10 bg-[#141414] flex flex-col">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <BookOpen className="w-5 h-5 text-violet-400" />
            <h1 className="font-semibold text-white">RAG Chatbot</h1>
          </div>
          <p className="text-xs text-white/40">Chat with your documents</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <FileUpload onUploadSuccess={(name) => setUploadedDocs((d) => [...d, name])} />

          {uploadedDocs.length > 0 && (
            <div className="mt-6">
              <p className="text-xs font-medium text-white/40 uppercase tracking-wider mb-2">
                Indexed Documents
              </p>
              <ul className="space-y-1">
                {uploadedDocs.map((doc, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-white/70 bg-white/5 rounded-lg px-3 py-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                    <span className="truncate">{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/10">
          <p className="text-xs text-white/30 text-center">
            Powered by Claude + ChromaDB
          </p>
        </div>
      </aside>

      {/* Chat */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <ChatInterface hasDocuments={uploadedDocs.length > 0} />
      </main>
    </div>
  );
}

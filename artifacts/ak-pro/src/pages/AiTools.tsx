import { AppLayout } from "@/components/layout/AppLayout";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, Send, Plus, Trash2, Phone, PhoneOff, MessageSquare,
  Image, BarChart3, FileText, ChevronRight, Bot, User, Loader2, X, MicOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
  useDeleteOpenaiConversation,
  useGenerateOpenaiImage,
  getListOpenaiConversationsQueryKey,
  getGetOpenaiConversationQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useVoiceRecorder, useVoiceStream } from "@workspace/integrations-openai-ai-react/audio";

const TABS = [
  { id: "chat",     label: "Chat",     icon: MessageSquare },
  { id: "image",    label: "Design",   icon: Image },
  { id: "boq",      label: "BOQ",      icon: BarChart3 },
  { id: "drawings", label: "Drawings", icon: FileText },
];

const QUICK_ACTIONS = [
  "Design a modern glass facade",
  "Generate BOQ for ACP cladding",
  "Explain curtain wall systems",
  "Suggest materials for desert climate",
  "Analyze structural efficiency",
];

interface Msg { role: "user" | "assistant"; content: string; id?: number; }

export default function AiTools() {
  const qc = useQueryClient();
  const [activeId, setActiveId]       = useState<number | null>(null);
  const [inputText, setInputText]     = useState("");
  const [isStreaming, setIsStreaming]  = useState(false);
  const [streamContent, setStreamContent] = useState("");
  const [activeTab, setActiveTab]     = useState("chat");
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [imgPrompt, setImgPrompt]     = useState("");
  const [showCall, setShowCall]       = useState(false);
  const [callActive, setCallActive]   = useState(false);
  const [voiceText, setVoiceText]     = useState("");
  const [boqLines, setBoqLines]       = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: convs }    = useListOpenaiConversations();
  const { data: conv }     = useGetOpenaiConversation(activeId!, { query: { enabled: !!activeId, queryKey: getGetOpenaiConversationQueryKey(activeId!) } });
  const createConv         = useCreateOpenaiConversation();
  const deleteConv         = useDeleteOpenaiConversation();
  const generateImage      = useGenerateOpenaiImage();
  const workletPath        = import.meta.env.BASE_URL + "audio-playback-worklet.js";
  const { state: recState, startRecording, stopRecording } = useVoiceRecorder();
  const voiceStream        = useVoiceStream({ workletPath, onTranscript: (_, f) => setVoiceText(f) });

  const msgs = (conv?.messages ?? []) as Msg[];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, streamContent]);

  const newSession = async () => {
    const c = await createConv.mutateAsync({ data: { title: `Session ${new Date().toLocaleDateString()}` } });
    setActiveId(c.id);
    qc.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
  };

  const deleteSession = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteConv.mutateAsync({ id });
    if (activeId === id) setActiveId(null);
    qc.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
  };

  const sendMessage = useCallback(async () => {
    if (!inputText.trim() || !activeId || isStreaming) return;
    const text = inputText;
    setInputText("");
    setIsStreaming(true);
    setStreamContent("");
    const isBOQ = /boq|كميات|quantities|materials|cost/i.test(text);
    try {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${base}/api/openai/conversations/${activeId}/messages`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of dec.decode(value).split("\n")) {
          if (!line.startsWith("data: ")) continue;
          try {
            const d = JSON.parse(line.slice(6));
            if (d.content) { full += d.content; setStreamContent(full); }
            if (d.done && isBOQ) { setBoqLines(full.split("\n").filter(Boolean)); setActiveTab("boq"); }
          } catch {}
        }
      }
      qc.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(activeId) });
    } finally { setIsStreaming(false); setStreamContent(""); }
  }, [inputText, activeId, isStreaming, qc]);

  const openCall = async () => {
    if (!activeId) {
      const c = await createConv.mutateAsync({ data: { title: "Voice Session" } });
      setActiveId(c.id);
      qc.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
    }
    setShowCall(true);
  };

  const acceptCall = async () => { setCallActive(true); await startRecording(); };

  const endCall = async () => {
    if (recState === "recording") {
      const blob = await stopRecording();
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      await voiceStream.streamVoiceResponse(`${base}/api/openai/conversations/${activeId}/voice-messages`, blob);
      qc.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(activeId!) });
    }
    setCallActive(false); setShowCall(false); setVoiceText("");
  };

  const genImage = async () => {
    if (!imgPrompt.trim()) return;
    const r = await generateImage.mutateAsync({ data: { prompt: imgPrompt } });
    setGeneratedImg(`data:image/png;base64,${r.b64_json}`);
  };

  return (
    <AppLayout>
      <div style={{ display: "flex", height: "calc(100vh - var(--navbar-h))", overflow: "hidden" }}>

        {/* ── Left sidebar ───────────────────────── */}
        <motion.aside
          initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="glass-panel"
          style={{ width: 240, flexShrink: 0, display: "flex", flexDirection: "column", borderRight: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div style={{ padding: "16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <button
              onClick={newSession} disabled={createConv.isPending}
              className="btn btn-ghost btn-sm"
              style={{ width: "100%", justifyContent: "flex-start", gap: "8px" }}
            >
              <Plus style={{ width: 14, height: 14 }} /> New Session
            </button>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "8px" }} className="space-y-0.5">
            {convs?.map((c) => (
              <div
                key={c.id} onClick={() => setActiveId(c.id)}
                className="group"
                style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  padding: "8px 10px", borderRadius: "10px", cursor: "pointer",
                  background: activeId === c.id ? "rgba(201,162,39,0.08)" : "transparent",
                  border: activeId === c.id ? "1px solid rgba(201,162,39,0.25)" : "1px solid transparent",
                  transition: "all var(--dur-fast)",
                }}
              >
                <MessageSquare style={{ width: 13, height: 13, color: activeId === c.id ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))", flexShrink: 0 }} />
                <span
                  className="ds-small"
                  style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 500, color: activeId === c.id ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))" }}
                >
                  {c.title}
                </span>
                <button
                  onClick={(e) => deleteSession(c.id, e)}
                  className="opacity-0 group-hover:opacity-100"
                  style={{ padding: 2, color: "hsl(var(--muted-foreground))", transition: "opacity var(--dur-fast)", background: "none", border: "none", cursor: "pointer" }}
                >
                  <Trash2 style={{ width: 12, height: 12 }} />
                </button>
              </div>
            ))}
            {!convs?.length && (
              <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))", textAlign: "center", padding: "32px 16px" }}>
                No sessions yet.
              </p>
            )}
          </div>
        </motion.aside>

        {/* ── Center chat ────────────────────────── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {activeId ? (
            <>
              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "32px 32px 16px" }} className="space-y-4">
                <AnimatePresence initial={false}>
                  {msgs.map((m, i) => (
                    <motion.div key={m.id ?? i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      style={{ display: "flex", gap: "12px", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}
                    >
                      {m.role === "assistant" && (
                        <div className="icon-box icon-box-sm icon-box-glow" style={{ flexShrink: 0 }}>
                          <Bot style={{ width: 14, height: 14, color: "hsl(var(--primary))" }} />
                        </div>
                      )}
                      <div
                        className="ds-small"
                        style={{
                          maxWidth: "70%", padding: "12px 16px",
                          borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                          background: m.role === "user" ? "rgba(201,162,39,0.1)" : "rgba(255,255,255,0.04)",
                          border: m.role === "user" ? "1px solid rgba(201,162,39,0.2)" : "1px solid rgba(255,255,255,0.07)",
                          lineHeight: "var(--lh-body)", whiteSpace: "pre-wrap",
                          color: "hsl(var(--foreground))",
                        }}
                      >
                        {m.content}
                      </div>
                      {m.role === "user" && (
                        <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <User style={{ width: 14, height: 14, color: "hsl(var(--muted-foreground))" }} />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Streaming */}
                {isStreaming && streamContent && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", gap: "12px" }}>
                    <div className="icon-box icon-box-sm icon-box-glow-md" style={{ flexShrink: 0, animation: "pulse 1s infinite" }}>
                      <Bot style={{ width: 14, height: 14, color: "hsl(var(--primary))" }} />
                    </div>
                    <div className="ds-small" style={{ maxWidth: "70%", padding: "12px 16px", borderRadius: "16px 16px 16px 4px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", lineHeight: "var(--lh-body)", whiteSpace: "pre-wrap" }}>
                      {streamContent}<span style={{ display: "inline-block", width: 6, height: 14, background: "hsl(var(--primary) / 0.7)", marginLeft: 2, borderRadius: 2, animation: "pulse 0.8s infinite" }} />
                    </div>
                  </motion.div>
                )}
                {isStreaming && !streamContent && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", gap: "12px" }}>
                    <div className="icon-box icon-box-sm" style={{ flexShrink: 0 }}>
                      <Loader2 style={{ width: 14, height: 14, color: "hsl(var(--primary))", animation: "spin 1s linear infinite" }} />
                    </div>
                    <div style={{ padding: "12px 16px", borderRadius: "16px 16px 16px 4px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 6, alignItems: "center" }}>
                      {[0, 1, 2].map(i => (
                        <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "hsl(var(--primary) / 0.6)", animation: `bounce 1s ${i * 0.12}s infinite` }} />
                      ))}
                    </div>
                  </motion.div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input bar */}
              <div
                className="glass-panel"
                style={{ padding: "16px 24px", borderTop: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
                  <button onClick={openCall} className="btn btn-ghost btn-sm" style={{ flexShrink: 0, width: 44, height: 44, padding: 0, justifyContent: "center" }}>
                    <Mic style={{ width: 16, height: 16 }} />
                  </button>
                  <textarea
                    value={inputText} onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                    placeholder="Describe what you want to design, analyze, or generate..."
                    className="ds-textarea"
                    rows={1}
                    style={{ flex: 1, minHeight: 44, maxHeight: 120 }}
                  />
                  <button
                    onClick={sendMessage} disabled={!inputText.trim() || isStreaming}
                    className="btn btn-primary btn-sm"
                    style={{ flexShrink: 0, width: 44, height: 44, padding: 0, justifyContent: "center" }}
                  >
                    <Send style={{ width: 16, height: 16 }} />
                  </button>
                </div>
                <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textAlign: "center", marginTop: "8px", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
                  Try: "Design a modern glass facade" · "Generate BOQ for ACP cladding" · "Analyze structural systems"
                </p>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
                style={{ textAlign: "center", maxWidth: 400, padding: "0 24px" }}
              >
                <div className="icon-box icon-box-xl icon-box-glow-lg" style={{ margin: "0 auto 32px", boxShadow: "0 0 50px rgba(201,162,39,0.25)" }}>
                  <Bot style={{ width: 32, height: 32, color: "hsl(var(--primary))" }} />
                </div>
                <h2 className="ds-h3" style={{ marginBottom: "16px" }}>AI Architect Console</h2>
                <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))", marginBottom: "32px", lineHeight: "var(--lh-body)" }}>
                  Start a new session or select one from history. Your AI partner is ready.
                </p>
                <button onClick={newSession} className="btn btn-primary btn-lg">
                  <Plus style={{ width: 18, height: 18 }} /> Start New Session
                </button>
              </motion.div>
            </div>
          )}
        </div>

        {/* ── Right panel ────────────────────────── */}
        <motion.aside
          initial={{ x: 16, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="glass-panel"
          style={{ width: 288, flexShrink: 0, display: "flex", flexDirection: "column", borderLeft: "1px solid rgba(255,255,255,0.06)" }}
        >
          {/* Tab bar */}
          <div style={{ padding: "12px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px", background: "rgba(255,255,255,0.04)", padding: "4px", borderRadius: "12px" }}>
              {TABS.map(t => (
                <button
                  key={t.id} onClick={() => setActiveTab(t.id)}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
                    padding: "8px 4px", borderRadius: "8px",
                    background: activeTab === t.id ? "rgba(201,162,39,0.1)" : "transparent",
                    border: activeTab === t.id ? "1px solid rgba(201,162,39,0.25)" : "1px solid transparent",
                    color: activeTab === t.id ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                    cursor: "pointer", transition: "all var(--dur-fast)",
                    fontSize: "11px", fontWeight: 500,
                  }}
                >
                  <t.icon style={{ width: 13, height: 13 }} />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
            {activeTab === "chat" && (
              <div>
                <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: "12px" }}>Quick Actions</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {QUICK_ACTIONS.map(a => (
                    <button
                      key={a} onClick={() => setInputText(a)}
                      className="ds-small"
                      style={{
                        textAlign: "left", padding: "10px 12px", borderRadius: "10px",
                        border: "1px solid rgba(255,255,255,0.06)", background: "transparent",
                        color: "hsl(var(--muted-foreground))", cursor: "pointer",
                        display: "flex", alignItems: "center", gap: "8px",
                        transition: "all var(--dur-fast)",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(201,162,39,0.2)"; e.currentTarget.style.color = "hsl(var(--foreground))"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "hsl(var(--muted-foreground))"; }}
                    >
                      <ChevronRight style={{ width: 12, height: 12, color: "hsl(var(--primary))", flexShrink: 0 }} />
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "image" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))" }}>Design Generator</p>
                <textarea
                  value={imgPrompt} onChange={e => setImgPrompt(e.target.value)}
                  placeholder="Describe the architectural design to generate..."
                  className="ds-textarea" rows={4}
                />
                <button
                  onClick={genImage} disabled={generateImage.isPending || !imgPrompt.trim()}
                  className="btn btn-primary btn-md" style={{ width: "100%" }}
                >
                  {generateImage.isPending ? <><Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} /> Generating...</> : "Generate Design"}
                </button>
                {generatedImg && (
                  <motion.img initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    src={generatedImg} alt="Generated design"
                    style={{ width: "100%", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.08)" }}
                  />
                )}
              </div>
            )}

            {activeTab === "boq" && (
              <div>
                <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: "12px" }}>Bill of Quantities</p>
                {boqLines.length ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {boqLines.map((l, i) => (
                      <div key={i} className="ds-small" style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)", fontFamily: "monospace", lineHeight: "var(--lh-body)" }}>
                        {l}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "48px 0" }}>
                    <BarChart3 style={{ width: 40, height: 40, color: "rgba(255,255,255,0.1)", margin: "0 auto 12px" }} />
                    <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))" }}>Ask the AI to generate a BOQ. Results appear here.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "drawings" && (
              <div style={{ textAlign: "center", padding: "48px 0" }}>
                <FileText style={{ width: 40, height: 40, color: "rgba(255,255,255,0.1)", margin: "0 auto 12px" }} />
                <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))" }}>Go to the Drawings page to generate technical documents.</p>
              </div>
            )}
          </div>
        </motion.aside>
      </div>

      {/* ── Voice Call Overlay ──────────────────── */}
      <AnimatePresence>
        {showCall && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(6,13,26,0.85)", backdropFilter: "blur(24px)" }}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "32px", position: "relative" }}
            >
              {/* Rings */}
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ position: "absolute", borderRadius: "50%", border: "1px solid rgba(201,162,39,0.15)", width: `${i * 90 + 110}px`, height: `${i * 90 + 110}px`, animation: `ping 2s ${i * 0.4}s infinite` }} />
                ))}
              </div>

              {/* Orb */}
              <div
                className="icon-box icon-box-xl"
                style={{ width: 112, height: 112, borderRadius: "50%", border: "2px solid hsl(var(--primary))", boxShadow: callActive ? "0 0 80px rgba(201,162,39,0.8)" : "0 0 50px rgba(201,162,39,0.5)", transition: "box-shadow var(--dur-normal)" }}
              >
                {callActive ? <MicOff style={{ width: 32, height: 32, color: "hsl(var(--primary))" }} /> : <Phone style={{ width: 32, height: 32, color: "hsl(var(--primary))" }} />}
              </div>

              <div style={{ textAlign: "center", zIndex: 10 }}>
                <p className="ds-h4" style={{ marginBottom: "6px" }}>AI Architect</p>
                <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))" }}>
                  {!callActive ? "AI Architect is calling..." : recState === "recording" ? "Listening..." : "Processing..."}
                </p>
                {voiceText && <p className="ds-small" style={{ color: "hsl(var(--primary))", marginTop: "12px", maxWidth: 280, textAlign: "center" }}>{voiceText}</p>}
              </div>

              <div style={{ display: "flex", gap: "24px", zIndex: 10 }}>
                {!callActive ? (
                  <>
                    <button onClick={() => { setShowCall(false); setCallActive(false); }} className="btn btn-destructive" style={{ width: 64, height: 64, borderRadius: "50%", padding: 0 }}>
                      <PhoneOff style={{ width: 22, height: 22 }} />
                    </button>
                    <button onClick={acceptCall} className="btn btn-ghost" style={{ width: 64, height: 64, borderRadius: "50%", padding: 0, boxShadow: "0 0 24px rgba(201,162,39,0.4)" }}>
                      <Phone style={{ width: 22, height: 22 }} />
                    </button>
                  </>
                ) : (
                  <button onClick={endCall} className="btn btn-destructive" style={{ width: 64, height: 64, borderRadius: "50%", padding: 0 }}>
                    <X style={{ width: 22, height: 22 }} />
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}

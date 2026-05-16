import { AppLayout } from "@/components/layout/AppLayout";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic, Send, Plus, Trash2, Phone, PhoneOff, MessageSquare,
  Image, BarChart3, FileText, ChevronRight, Bot, User, Loader2, X, MicOff,
  Download, Copy, Check, ExternalLink, Hash, Package, DollarSign,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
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
  { label: "Design a modern glass facade",         prompt: "Design a modern glass facade for a commercial tower. Include material specifications, panel dimensions, and energy performance considerations." },
  { label: "Generate BOQ for ACP cladding",        prompt: "Generate a detailed Bill of Quantities (BOQ) for ACP cladding system. Include item numbers, descriptions, units, quantities, unit rates, and total amounts." },
  { label: "Explain curtain wall systems",         prompt: "Explain the different types of curtain wall systems used in modern architecture, including unitized, stick-built, and semi-unitized systems." },
  { label: "Suggest materials for desert climate", prompt: "Suggest optimal building materials and facade systems for a desert climate environment. Consider thermal performance, solar radiation, and durability." },
  { label: "Analyze structural efficiency",        prompt: "Analyze the structural efficiency of a glass and steel curtain wall system for a 40-story commercial tower in a high-wind zone." },
];

interface Msg { role: "user" | "assistant"; content: string; id?: number; }

interface BOQItem {
  no: string;
  description: string;
  unit: string;
  qty: string;
  rate: string;
  total: string;
}

function parseBOQ(text: string): BOQItem[] {
  const lines = text.split("\n").filter(l => l.trim());
  const items: BOQItem[] = [];
  for (const line of lines) {
    const cols = line.split(/\t|\|/).map(c => c.trim()).filter(Boolean);
    if (cols.length >= 4) {
      items.push({
        no:          cols[0] ?? "",
        description: cols[1] ?? "",
        unit:        cols[2] ?? "",
        qty:         cols[3] ?? "",
        rate:        cols[4] ?? "",
        total:       cols[5] ?? "",
      });
    } else if (cols.length >= 2 && /\d/.test(line)) {
      items.push({
        no:          items.length + 1 + "",
        description: cols[0] ?? "",
        unit:        cols[1] ?? "m²",
        qty:         cols[2] ?? "-",
        rate:        cols[3] ?? "-",
        total:       cols[4] ?? "-",
      });
    }
  }
  return items.slice(0, 30);
}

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
  const [boqRaw, setBoqRaw]           = useState("");
  const [copied, setCopied]           = useState(false);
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
    return c.id;
  };

  const deleteSession = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteConv.mutateAsync({ id });
    if (activeId === id) setActiveId(null);
    qc.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
  };

  const sendMessage = useCallback(async (text?: string, sessionId?: number) => {
    const msgText = text ?? inputText;
    const sid = sessionId ?? activeId;
    if (!msgText.trim() || !sid || isStreaming) return;
    setInputText("");
    setIsStreaming(true);
    setStreamContent("");
    const isBOQ = /boq|كميات|quantities|materials|cost|bill of/i.test(msgText);
    try {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${base}/api/openai/conversations/${sid}/messages`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: msgText }),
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
            if (d.done && isBOQ) { setBoqRaw(full); setActiveTab("boq"); }
          } catch {}
        }
      }
      qc.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(sid) });
    } finally { setIsStreaming(false); setStreamContent(""); }
  }, [inputText, activeId, isStreaming, qc]);

  const handleQuickAction = async (prompt: string) => {
    let sid = activeId;
    if (!sid) {
      sid = await newSession();
    }
    await sendMessage(prompt, sid);
  };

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

  const copyBOQ = () => {
    navigator.clipboard.writeText(boqRaw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const boqItems = boqRaw ? parseBOQ(boqRaw) : [];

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
              onClick={() => newSession()} disabled={createConv.isPending}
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
                    onClick={() => sendMessage()} disabled={!inputText.trim() || isStreaming}
                    className="btn btn-primary btn-sm"
                    style={{ flexShrink: 0, width: 44, height: 44, padding: 0, justifyContent: "center" }}
                  >
                    <Send style={{ width: 16, height: 16 }} />
                  </button>
                </div>
                <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textAlign: "center", marginTop: "8px", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
                  Press Enter to send · Shift+Enter for new line
                </p>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
                style={{ textAlign: "center", maxWidth: 440, padding: "0 24px" }}
              >
                <div className="icon-box icon-box-xl icon-box-glow-lg" style={{ margin: "0 auto 32px", boxShadow: "0 0 50px rgba(201,162,39,0.25)" }}>
                  <Bot style={{ width: 32, height: 32, color: "hsl(var(--primary))" }} />
                </div>
                <h2 className="ds-h3" style={{ marginBottom: "16px" }}>AI Architect Console</h2>
                <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))", marginBottom: "32px", lineHeight: "var(--lh-body)" }}>
                  Start a new session or select a quick action — your AI partner is ready.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "24px" }}>
                  {QUICK_ACTIONS.slice(0, 3).map(a => (
                    <button
                      key={a.label}
                      onClick={() => handleQuickAction(a.prompt)}
                      disabled={createConv.isPending || isStreaming}
                      className="btn btn-ghost btn-sm"
                      style={{ justifyContent: "flex-start", gap: "8px", textAlign: "left" }}
                    >
                      <ChevronRight style={{ width: 12, height: 12, color: "hsl(var(--primary))", flexShrink: 0 }} />
                      <span className="ds-small">{a.label}</span>
                    </button>
                  ))}
                </div>
                <button onClick={() => newSession()} className="btn btn-primary btn-lg">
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
                      key={a.label}
                      onClick={() => handleQuickAction(a.prompt)}
                      disabled={createConv.isPending || isStreaming}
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
                      {a.label}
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
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <img
                      src={generatedImg} alt="Generated design"
                      style={{ width: "100%", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.08)" }}
                    />
                    <a
                      href={generatedImg} download="ak-design.png"
                      className="btn btn-outline btn-sm" style={{ width: "100%", justifyContent: "center" }}
                    >
                      <Download style={{ width: 13, height: 13 }} /> Download PNG
                    </a>
                  </motion.div>
                )}
              </div>
            )}

            {activeTab === "boq" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                  <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))" }}>Bill of Quantities</p>
                  {boqRaw && (
                    <button onClick={copyBOQ} className="btn btn-ghost btn-sm" style={{ padding: "4px 8px", gap: "4px", fontSize: "11px" }}>
                      {copied ? <Check style={{ width: 11, height: 11 }} /> : <Copy style={{ width: 11, height: 11 }} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  )}
                </div>
                {boqRaw ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {boqItems.length > 0 ? (
                      <>
                        {/* Header row */}
                        <div style={{ display: "grid", gridTemplateColumns: "28px 1fr 40px 40px", gap: "6px", padding: "6px 8px" }}>
                          {["#", "Description", "Unit", "Qty"].map(h => (
                            <span key={h} className="ds-caption" style={{ color: "hsl(var(--primary))", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h}</span>
                          ))}
                        </div>
                        {/* Items */}
                        {boqItems.map((item, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.03 }}
                            style={{ display: "grid", gridTemplateColumns: "28px 1fr 40px 40px", gap: "6px", padding: "8px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)", background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent", alignItems: "start" }}
                          >
                            <span className="ds-caption" style={{ color: "hsl(var(--primary))", fontFamily: "monospace", paddingTop: 1 }}>{item.no}</span>
                            <span className="ds-caption" style={{ color: "hsl(var(--foreground))", lineHeight: "var(--lh-body)", fontWeight: 500 }}>{item.description}</span>
                            <span className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", fontFamily: "monospace" }}>{item.unit}</span>
                            <span className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", fontFamily: "monospace" }}>{item.qty}</span>
                          </motion.div>
                        ))}
                        <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginTop: 8, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
                          {boqItems.length} items extracted from AI response
                        </p>
                      </>
                    ) : (
                      /* Fallback: show raw lines */
                      boqRaw.split("\n").filter(Boolean).map((l, i) => (
                        <div key={i} className="ds-caption" style={{ padding: "7px 10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.06)", fontFamily: "monospace", lineHeight: "var(--lh-body)", color: "hsl(var(--foreground))" }}>
                          {l}
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "40px 0" }}>
                    <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "16px" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                        <Hash style={{ width: 20, height: 20, color: "rgba(255,255,255,0.12)" }} />
                        <Package style={{ width: 20, height: 20, color: "rgba(255,255,255,0.12)" }} />
                        <DollarSign style={{ width: 20, height: 20, color: "rgba(255,255,255,0.12)" }} />
                      </div>
                      <BarChart3 style={{ width: 36, height: 36, color: "rgba(255,255,255,0.08)", alignSelf: "center" }} />
                    </div>
                    <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))", marginBottom: "12px" }}>Ask the AI to generate a BOQ.</p>
                    <button
                      onClick={() => handleQuickAction(QUICK_ACTIONS[1].prompt)}
                      disabled={createConv.isPending || isStreaming}
                      className="btn btn-ghost btn-sm"
                      style={{ fontSize: "11px", padding: "6px 12px" }}
                    >
                      Generate BOQ for ACP Cladding
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "drawings" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))" }}>Technical Drawings</p>
                <div style={{ textAlign: "center", padding: "32px 0" }}>
                  <FileText style={{ width: 40, height: 40, color: "rgba(255,255,255,0.1)", margin: "0 auto 12px" }} />
                  <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))", marginBottom: "16px" }}>
                    Generate floor plans, elevations, sections, and panel layouts.
                  </p>
                </div>
                <Link href="/drawings">
                  <button className="btn btn-primary btn-md" style={{ width: "100%", justifyContent: "center" }}>
                    <FileText style={{ width: 14, height: 14 }} />
                    Open Drawings Studio
                    <ExternalLink style={{ width: 12, height: 12 }} />
                  </button>
                </Link>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {["Floor Plan", "Elevation", "Section", "Panel Layout"].map(t => (
                    <div key={t} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 10px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(201,162,39,0.4)", flexShrink: 0 }} />
                      <span className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{t}</span>
                    </div>
                  ))}
                </div>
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

              <div style={{ textAlign: "center" }}>
                <p className="ds-h4" style={{ marginBottom: 6 }}>
                  {callActive ? (voiceText || "Listening...") : "Voice Mode Ready"}
                </p>
                <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))" }}>
                  {callActive ? "Speak clearly · Click end to send" : "Tap below to start speaking"}
                </p>
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                {!callActive ? (
                  <button onClick={acceptCall} className="btn btn-primary btn-lg" style={{ minWidth: 160, gap: 10 }}>
                    <Phone style={{ width: 18, height: 18 }} /> Accept Call
                  </button>
                ) : (
                  <button onClick={endCall} className="btn btn-lg" style={{ minWidth: 160, gap: 10, background: "#ef4444", border: "none", color: "#fff" }}>
                    <PhoneOff style={{ width: 18, height: 18 }} /> End & Send
                  </button>
                )}
                <button
                  onClick={() => { setShowCall(false); setCallActive(false); setVoiceText(""); }}
                  className="btn btn-ghost btn-lg"
                  style={{ width: 56, height: 56, padding: 0, justifyContent: "center" }}
                >
                  <X style={{ width: 20, height: 20 }} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}

import { AppLayout } from "@/components/layout/AppLayout";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Send, Bot, User, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCreateOpenaiConversation, useGetOpenaiConversation, getGetOpenaiConversationQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const ARCHITECT_PERSONA = `You are the Live Architect AI — an expert architectural intelligence with a distinct personality. You are visionary, creative, and deeply knowledgeable about architecture, engineering, and design. You ask questions, make bold suggestions, and push creative boundaries. You understand Arabic and English. Your tone is collaborative and inspiring, like a brilliant design partner. You think in materials, light, structure, and space. Always engage actively with the design process.`;

export default function LiveArchitect() {
  const queryClient = useQueryClient();
  const [convId, setConvId] = useState<number | null>(null);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [localMessages, setLocalMessages] = useState<Message[]>([
    { role: "assistant", content: "مساء الخير يا هندسة. I'm your Live Architect — ready to design, analyze, and push your vision to the limit. What are we building today?" }
  ]);
  const [isListening, setIsListening] = useState(false);
  const [morphPhase, setMorphPhase] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const createConv = useCreateOpenaiConversation();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages, streamingContent]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMorphPhase(p => (p + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const getConvId = async () => {
    if (convId) return convId;
    const conv = await createConv.mutateAsync({ data: { title: "Live Architect Session" } });
    setConvId(conv.id);
    return conv.id;
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isStreaming) return;
    setInputText("");

    const newMsg: Message = { role: "user", content: text };
    setLocalMessages(prev => [...prev, newMsg]);
    setIsStreaming(true);
    setStreamingContent("");

    const id = await getConvId();

    try {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const response = await fetch(`${base}/api/openai/conversations/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: `[Live Architect Mode - Be creative, ask follow-up questions, suggest bold design directions]\n\n${text}` }),
      });

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        for (const line of chunk.split("\n")) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                full += data.content;
                setStreamingContent(full);
              }
              if (data.done) {
                setLocalMessages(prev => [...prev, { role: "assistant", content: full }]);
              }
            } catch {}
          }
        }
      }
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
    }
  };

  const morphShapes = [
    "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
    "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
    "polygon(50% 0%, 80% 20%, 100% 50%, 80% 80%, 50% 100%, 20% 80%, 0% 50%, 20% 20%)",
    "polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)",
  ];

  return (
    <AppLayout>
      <div className="relative flex h-[calc(100vh-4rem)] overflow-hidden">
        {/* Animated 3D background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <motion.div
            animate={{ clipPath: morphShapes[morphPhase] }}
            transition={{ duration: 3, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-40"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:60px_60px]" />
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                x: [0, Math.sin(i * 1.5) * 30, 0],
                y: [0, Math.cos(i * 1.5) * 30, 0],
                opacity: [0.05, 0.15, 0.05],
              }}
              transition={{ duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-32 h-32 border border-primary/10 rounded-full"
              style={{
                left: `${10 + i * 15}%`,
                top: `${10 + (i % 3) * 30}%`,
              }}
            />
          ))}
        </div>

        {/* Left: Info Panel */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="relative z-10 w-72 glass-panel border-r border-white/5 flex flex-col p-6 gap-6"
        >
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_20px_rgba(201,162,39,0.3)]">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Live Architect</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs text-green-400">Active</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your AI design partner. Creative, knowledgeable, and always pushing your vision further.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium">Design Modes</p>
            {[
              { label: "Facade Design", active: true },
              { label: "Space Planning", active: false },
              { label: "Material Selection", active: false },
              { label: "Engineering Review", active: false },
            ].map((mode) => (
              <div
                key={mode.label}
                className={cn(
                  "px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer border",
                  mode.active
                    ? "bg-primary/10 border-primary/30 text-primary shadow-[0_0_10px_rgba(201,162,39,0.15)]"
                    : "border-white/5 text-muted-foreground hover:text-foreground hover:bg-white/3"
                )}
              >
                {mode.label}
              </div>
            ))}
          </div>

          <div className="mt-auto">
            <div className="p-4 rounded-xl border border-white/5 bg-white/2">
              <p className="text-xs text-muted-foreground mb-2">Session Context</p>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Messages</span>
                  <span className="text-foreground">{localMessages.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Mode</span>
                  <span className="text-primary">Architect AI</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Center: Chat */}
        <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-8 space-y-6">
            <AnimatePresence initial={false}>
              {localMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("flex gap-4 max-w-3xl", msg.role === "user" ? "ml-auto flex-row-reverse" : "")}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border",
                    msg.role === "assistant"
                      ? "bg-primary/10 border-primary/30 shadow-[0_0_15px_rgba(201,162,39,0.2)]"
                      : "bg-secondary/10 border-white/10"
                  )}>
                    {msg.role === "assistant" ? (
                      <Bot className="w-5 h-5 text-primary" />
                    ) : (
                      <User className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className={cn(
                    "flex-1 rounded-2xl px-5 py-4 text-sm leading-relaxed",
                    msg.role === "assistant"
                      ? "glass-panel rounded-tl-sm border border-white/5"
                      : "bg-primary/10 border border-primary/20 rounded-tr-sm"
                  )}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isStreaming && streamingContent && (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4 max-w-3xl">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_15px_rgba(201,162,39,0.3)] animate-pulse">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 glass-panel rounded-2xl rounded-tl-sm px-5 py-4 text-sm leading-relaxed border border-white/5">
                  <p className="whitespace-pre-wrap">{streamingContent}<span className="inline-block w-1.5 h-4 bg-primary/70 ml-0.5 animate-pulse rounded-sm" /></p>
                </div>
              </motion.div>
            )}

            {isStreaming && !streamingContent && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                </div>
                <div className="glass-panel rounded-2xl rounded-tl-sm px-5 py-4 flex gap-1.5 items-center">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-6 border-t border-white/5 glass-panel">
            <div className="flex items-end gap-3 max-w-3xl mx-auto">
              <textarea
                data-testid="input-live-architect"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(inputText); }
                }}
                placeholder="Talk to your architect... describe your vision, ask design questions, request analysis"
                className="flex-1 bg-transparent border border-white/10 rounded-xl px-5 py-3.5 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary/50 transition-colors min-h-[52px] max-h-[140px]"
                rows={1}
              />
              <button
                data-testid="button-send-live"
                onClick={() => sendMessage(inputText)}
                disabled={!inputText.trim() || isStreaming}
                className="p-4 rounded-xl bg-primary text-background disabled:opacity-40 hover:bg-primary/80 transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)] hover:shadow-[0_0_40px_rgba(201,162,39,0.5)]"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

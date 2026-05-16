import { AppLayout } from "@/components/layout/AppLayout";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Send, Plus, Trash2, Phone, PhoneOff, MessageSquare, Image, FileText, BarChart3, Layers, ChevronRight, Bot, User, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useListOpenaiConversations,
  useCreateOpenaiConversation,
  useGetOpenaiConversation,
  useDeleteOpenaiConversation,
  getListOpenaiConversationsQueryKey,
  getGetOpenaiConversationQueryKey,
  useGenerateOpenaiImage,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useVoiceRecorder, useVoiceStream } from "@workspace/integrations-openai-ai-react/audio";

const OUTPUT_TABS = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "image", label: "Design", icon: Image },
  { id: "boq", label: "BOQ", icon: BarChart3 },
  { id: "drawings", label: "Drawings", icon: FileText },
];

interface Message {
  role: "user" | "assistant";
  content: string;
  id?: number;
}

export default function AiTools() {
  const queryClient = useQueryClient();
  const [activeConvId, setActiveConvId] = useState<number | null>(null);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [activeTab, setActiveTab] = useState("chat");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imagePrompt, setImagePrompt] = useState("");
  const [showCallUI, setShowCallUI] = useState(false);
  const [callAccepted, setCallAccepted] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [boqContent, setBoqContent] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations } = useListOpenaiConversations();
  const { data: conversation } = useGetOpenaiConversation(activeConvId!, {
    query: { enabled: !!activeConvId, queryKey: getGetOpenaiConversationQueryKey(activeConvId!) },
  });
  const createConv = useCreateOpenaiConversation();
  const deleteConv = useDeleteOpenaiConversation();
  const generateImage = useGenerateOpenaiImage();

  const workletPath = import.meta.env.BASE_URL + "audio-playback-worklet.js";
  const { state: recordingState, startRecording, stopRecording } = useVoiceRecorder();
  const voiceStream = useVoiceStream({
    workletPath,
    onTranscript: (_, full) => setVoiceTranscript(full),
  });

  const messages = (conversation?.messages ?? []) as Message[];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  const handleNewConversation = async () => {
    const conv = await createConv.mutateAsync({ data: { title: `Session ${new Date().toLocaleDateString()}` } });
    setActiveConvId(conv.id);
    queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
  };

  const handleDeleteConversation = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteConv.mutateAsync({ id });
    if (activeConvId === id) setActiveConvId(null);
    queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
  };

  const handleSendMessage = useCallback(async () => {
    if (!inputText.trim() || !activeConvId || isStreaming) return;
    const text = inputText;
    setInputText("");
    setIsStreaming(true);
    setStreamingContent("");

    // Detect BOQ request
    const isBOQ = /boq|كميات|quantities|materials|cost/i.test(text);

    try {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const response = await fetch(`${base}/api/openai/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      const reader = response.body!.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                full += data.content;
                setStreamingContent(full);
              }
              if (data.done) {
                if (isBOQ) {
                  setBoqContent(full.split("\n").filter(Boolean));
                  setActiveTab("boq");
                }
              }
            } catch {}
          }
        }
      }

      queryClient.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(activeConvId) });
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
    }
  }, [inputText, activeConvId, isStreaming, queryClient]);

  const handleVoiceToggle = async () => {
    if (!activeConvId) {
      const conv = await createConv.mutateAsync({ data: { title: "Voice Session" } });
      setActiveConvId(conv.id);
      queryClient.invalidateQueries({ queryKey: getListOpenaiConversationsQueryKey() });
      setShowCallUI(true);
      return;
    }
    setShowCallUI(true);
  };

  const handleAcceptCall = async () => {
    setCallAccepted(true);
    await startRecording();
  };

  const handleEndVoice = async () => {
    if (recordingState === "recording") {
      const blob = await stopRecording();
      const arrayBuffer = await blob.arrayBuffer();
      const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      await voiceStream.streamVoiceResponse(
        `${base}/api/openai/conversations/${activeConvId}/voice-messages`,
        blob
      );
      queryClient.invalidateQueries({ queryKey: getGetOpenaiConversationQueryKey(activeConvId!) });
    }
    setCallAccepted(false);
    setShowCallUI(false);
    setVoiceTranscript("");
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    const result = await generateImage.mutateAsync({ data: { prompt: imagePrompt, size: "1024x1024" } });
    setGeneratedImage(`data:image/png;base64,${result.b64_json}`);
  };

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        {/* Left Panel — Conversation History */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-64 flex-shrink-0 glass-panel border-r border-white/5 flex flex-col"
        >
          <div className="p-4 border-b border-white/5">
            <button
              data-testid="button-new-conversation"
              onClick={handleNewConversation}
              disabled={createConv.isPending}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary/10 border border-primary/30 text-primary text-sm font-medium hover:bg-primary/20 transition-all shadow-[0_0_15px_rgba(201,162,39,0.1)] hover:shadow-[0_0_20px_rgba(201,162,39,0.2)]"
            >
              <Plus className="w-4 h-4" />
              New Session
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {conversations?.map((conv) => (
              <div
                key={conv.id}
                data-testid={`conv-item-${conv.id}`}
                onClick={() => setActiveConvId(conv.id)}
                className={cn(
                  "group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 text-sm",
                  activeConvId === conv.id
                    ? "bg-primary/10 text-primary border border-primary/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="flex-1 truncate font-medium">{conv.title}</span>
                <button
                  data-testid={`button-delete-conv-${conv.id}`}
                  onClick={(e) => handleDeleteConversation(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-destructive transition-all"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            {(!conversations || conversations.length === 0) && (
              <p className="text-xs text-muted-foreground text-center py-8 px-4">
                No sessions yet. Start a new one.
              </p>
            )}
          </div>
        </motion.div>

        {/* Center — Main AI Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {activeConvId ? (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => (
                    <motion.div
                      key={msg.id ?? i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
                    >
                      {msg.role === "assistant" && (
                        <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(201,162,39,0.2)]">
                          <Bot className="w-4 h-4 text-primary" />
                        </div>
                      )}
                      <div className={cn(
                        "max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        msg.role === "user"
                          ? "bg-primary/10 border border-primary/20 text-foreground rounded-tr-sm"
                          : "glass-panel text-foreground rounded-tl-sm"
                      )}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      {msg.role === "user" && (
                        <div className="w-8 h-8 rounded-lg bg-secondary/20 border border-white/10 flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-foreground" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Streaming message */}
                {isStreaming && streamingContent && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(201,162,39,0.3)] animate-pulse">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                    <div className="max-w-[70%] glass-panel rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed">
                      <p className="whitespace-pre-wrap">{streamingContent}</p>
                      <span className="inline-block w-1.5 h-4 bg-primary/70 ml-0.5 animate-pulse rounded-sm" />
                    </div>
                  </motion.div>
                )}

                {isStreaming && !streamingContent && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                      <Loader2 className="w-4 h-4 text-primary animate-spin" />
                    </div>
                    <div className="glass-panel rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <div key={i} className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-white/5 glass-panel">
                <div className="flex items-end gap-3">
                  <button
                    data-testid="button-voice-toggle"
                    onClick={handleVoiceToggle}
                    className="p-3 rounded-xl border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 transition-all shadow-[0_0_15px_rgba(201,162,39,0.1)] hover:shadow-[0_0_20px_rgba(201,162,39,0.3)] flex-shrink-0"
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                  <textarea
                    data-testid="input-message"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Describe what you want to design, analyze, or generate..."
                    className="flex-1 bg-transparent border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary/50 transition-colors min-h-[48px] max-h-[120px]"
                    rows={1}
                  />
                  <button
                    data-testid="button-send-message"
                    onClick={handleSendMessage}
                    disabled={!inputText.trim() || isStreaming}
                    className="p-3 rounded-xl bg-primary text-background hover:bg-primary/80 disabled:opacity-40 transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)] hover:shadow-[0_0_30px_rgba(201,162,39,0.5)] flex-shrink-0"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Try: "Design a modern glass facade" / "Generate BOQ for ACP cladding" / "Analyze structural systems"
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center max-w-lg px-8"
              >
                <div className="w-24 h-24 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-8 shadow-[0_0_40px_rgba(201,162,39,0.2)]">
                  <Bot className="w-12 h-12 text-primary" />
                </div>
                <h2 className="text-3xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50">AI Architect Console</h2>
                <p className="text-muted-foreground mb-8 leading-relaxed">
                  Start a new session or select one from the history. Your AI architectural partner is ready.
                </p>
                <button
                  data-testid="button-start-session"
                  onClick={handleNewConversation}
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-background font-bold hover:bg-primary/80 transition-all shadow-[0_0_30px_rgba(201,162,39,0.4)] hover:shadow-[0_0_50px_rgba(201,162,39,0.6)]"
                >
                  <Plus className="w-5 h-5" /> Start New Session
                </button>
              </motion.div>
            </div>
          )}
        </div>

        {/* Right Panel — Outputs */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-80 flex-shrink-0 glass-panel border-l border-white/5 flex flex-col"
        >
          <div className="p-4 border-b border-white/5">
            <div className="flex gap-1 bg-white/5 rounded-lg p-1">
              {OUTPUT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  data-testid={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-md text-xs font-medium transition-all",
                    activeTab === tab.id
                      ? "bg-primary/10 text-primary border border-primary/30"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === "chat" && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Quick Actions</p>
                {[
                  "Design a modern glass facade",
                  "Generate a BOQ for ACP cladding",
                  "Explain curtain wall systems",
                  "Suggest facade materials for desert climate",
                  "Analyze structural efficiency",
                ].map((action) => (
                  <button
                    key={action}
                    data-testid={`quick-action-${action.slice(0, 10)}`}
                    onClick={() => {
                      setInputText(action);
                    }}
                    className="w-full text-left p-3 rounded-lg border border-white/5 hover:border-primary/20 hover:bg-primary/5 text-xs text-muted-foreground hover:text-foreground transition-all flex items-center gap-2"
                  >
                    <ChevronRight className="w-3 h-3 text-primary flex-shrink-0" />
                    {action}
                  </button>
                ))}
              </div>
            )}

            {activeTab === "image" && (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Design Generator</p>
                <textarea
                  data-testid="input-image-prompt"
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  placeholder="Describe the architectural design to generate..."
                  className="w-full bg-transparent border border-white/10 rounded-lg px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary/50 transition-colors h-24"
                />
                <button
                  data-testid="button-generate-image"
                  onClick={handleGenerateImage}
                  disabled={generateImage.isPending || !imagePrompt.trim()}
                  className="w-full py-2.5 rounded-lg bg-primary text-background text-sm font-medium disabled:opacity-40 transition-all shadow-[0_0_20px_rgba(201,162,39,0.2)] hover:shadow-[0_0_30px_rgba(201,162,39,0.4)]"
                >
                  {generateImage.isPending ? (
                    <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Generating...</span>
                  ) : "Generate Design"}
                </button>
                {generatedImage && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                    <img src={generatedImage} alt="Generated architectural design" className="w-full rounded-lg border border-white/10" data-testid="img-generated-design" />
                  </motion.div>
                )}
              </div>
            )}

            {activeTab === "boq" && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Bill of Quantities</p>
                {boqContent.length > 0 ? (
                  <div className="space-y-2">
                    {boqContent.map((line, i) => (
                      <div key={i} className="p-2.5 rounded-lg border border-white/5 bg-white/2 text-xs text-foreground font-mono">
                        {line}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BarChart3 className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-xs text-muted-foreground">Ask the AI to generate a BOQ in the chat. Results will appear here.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "drawings" && (
              <div className="text-center py-12">
                <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-xs text-muted-foreground">Explore the Drawings page to generate technical documents.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Voice Call UI */}
      <AnimatePresence>
        {showCallUI && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative flex flex-col items-center justify-center gap-8 p-12"
            >
              {/* Animated rings */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="absolute rounded-full border border-primary/20 animate-ping"
                    style={{
                      width: `${i * 100 + 100}px`,
                      height: `${i * 100 + 100}px`,
                      animationDelay: `${i * 0.4}s`,
                      animationDuration: "2s",
                    }}
                  />
                ))}
              </div>

              {/* Orb */}
              <div className={cn(
                "relative w-28 h-28 rounded-full border-2 border-primary flex items-center justify-center shadow-[0_0_60px_rgba(201,162,39,0.5)] transition-all",
                callAccepted && recordingState === "recording" ? "shadow-[0_0_80px_rgba(201,162,39,0.8)] animate-pulse" : ""
              )}>
                <div className="absolute inset-2 rounded-full bg-primary/10 backdrop-blur-md" />
                {callAccepted ? (
                  recordingState === "recording" ? (
                    <MicOff className="relative z-10 w-10 h-10 text-primary" />
                  ) : (
                    <Mic className="relative z-10 w-10 h-10 text-primary animate-pulse" />
                  )
                ) : (
                  <Phone className="relative z-10 w-10 h-10 text-primary" />
                )}
              </div>

              <div className="text-center z-10">
                <p className="text-xl font-bold text-foreground mb-1">AI Architect</p>
                <p className="text-sm text-muted-foreground">
                  {!callAccepted ? "AI Architect is calling..." : recordingState === "recording" ? "Listening..." : "Processing..."}
                </p>
                {voiceTranscript && (
                  <p className="mt-3 text-sm text-primary max-w-xs text-center">{voiceTranscript}</p>
                )}
              </div>

              <div className="flex gap-6 z-10">
                {!callAccepted ? (
                  <>
                    <button
                      data-testid="button-decline-call"
                      onClick={() => { setShowCallUI(false); setCallAccepted(false); }}
                      className="w-16 h-16 rounded-full bg-destructive/20 border border-destructive/40 flex items-center justify-center hover:bg-destructive/30 transition-all"
                    >
                      <PhoneOff className="w-6 h-6 text-destructive" />
                    </button>
                    <button
                      data-testid="button-accept-call"
                      onClick={handleAcceptCall}
                      className="w-16 h-16 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center hover:bg-primary/30 transition-all shadow-[0_0_30px_rgba(201,162,39,0.4)]"
                    >
                      <Phone className="w-6 h-6 text-primary" />
                    </button>
                  </>
                ) : (
                  <button
                    data-testid="button-end-call"
                    onClick={handleEndVoice}
                    className="w-16 h-16 rounded-full bg-destructive/20 border border-destructive/40 flex items-center justify-center hover:bg-destructive/30 transition-all"
                  >
                    <X className="w-6 h-6 text-destructive" />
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

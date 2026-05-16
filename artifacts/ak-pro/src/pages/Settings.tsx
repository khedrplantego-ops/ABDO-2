import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Mic, Globe, Bot, Palette, Bell, Shield, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "voice", label: "Voice & Audio", icon: Mic },
  { id: "language", label: "Language", icon: Globe },
  { id: "ai", label: "AI Personality", icon: Bot },
  { id: "appearance", label: "Appearance", icon: Palette },
];

const AI_VOICES = [
  { id: "alloy", label: "Alloy", desc: "Neutral, professional" },
  { id: "echo", label: "Echo", desc: "Warm, conversational" },
  { id: "fable", label: "Fable", desc: "Expressive, dynamic" },
  { id: "nova", label: "Nova", desc: "Energetic, bright" },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState("voice");
  const [selectedVoice, setSelectedVoice] = useState("alloy");
  const [language, setLanguage] = useState("en");
  const [aiPersonality, setAiPersonality] = useState("architect");
  const [micSensitivity, setMicSensitivity] = useState(70);
  const [notifications, setNotifications] = useState(true);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_15px_rgba(201,162,39,0.2)]">
              <SettingsIcon className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          </div>
          <p className="text-muted-foreground text-sm">Customize your AK P-PRO™ experience</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar nav */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-1">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                data-testid={`settings-nav-${section.id}`}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                  activeSection === section.id
                    ? "bg-primary/10 border border-primary/30 text-primary shadow-[0_0_10px_rgba(201,162,39,0.15)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent"
                )}
              >
                <section.icon className="w-4 h-4" />
                {section.label}
                <ChevronRight className={cn("w-3 h-3 ml-auto transition-transform", activeSection === section.id ? "rotate-90" : "")} />
              </button>
            ))}
          </motion.div>

          {/* Settings Content */}
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3 space-y-5"
          >
            {activeSection === "voice" && (
              <>
                <SettingsCard title="AI Voice" desc="Choose the voice for your AI Architect">
                  <div className="grid grid-cols-2 gap-3">
                    {AI_VOICES.map((voice) => (
                      <button
                        key={voice.id}
                        data-testid={`voice-${voice.id}`}
                        onClick={() => setSelectedVoice(voice.id)}
                        className={cn(
                          "text-left p-3.5 rounded-xl border transition-all",
                          selectedVoice === voice.id
                            ? "border-primary/50 bg-primary/10 shadow-[0_0_10px_rgba(201,162,39,0.15)]"
                            : "border-white/5 hover:border-white/10"
                        )}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className={cn("w-2 h-2 rounded-full", selectedVoice === voice.id ? "bg-primary" : "bg-white/20")} />
                          <p className={cn("text-sm font-medium", selectedVoice === voice.id ? "text-primary" : "text-foreground")}>{voice.label}</p>
                        </div>
                        <p className="text-xs text-muted-foreground ml-4">{voice.desc}</p>
                      </button>
                    ))}
                  </div>
                </SettingsCard>

                <SettingsCard title="Microphone Sensitivity" desc={`Current: ${micSensitivity}%`}>
                  <input
                    data-testid="input-mic-sensitivity"
                    type="range"
                    min={0}
                    max={100}
                    value={micSensitivity}
                    onChange={(e) => setMicSensitivity(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Low</span><span>High</span>
                  </div>
                </SettingsCard>

                <SettingsCard title="Notifications">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-foreground font-medium">Session Notifications</p>
                      <p className="text-xs text-muted-foreground">Get notified when AI completes long tasks</p>
                    </div>
                    <button
                      data-testid="toggle-notifications"
                      onClick={() => setNotifications(!notifications)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        notifications ? "bg-primary shadow-[0_0_10px_rgba(201,162,39,0.4)]" : "bg-white/10"
                      )}
                    >
                      <div className={cn("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", notifications ? "left-7" : "left-1")} />
                    </button>
                  </div>
                </SettingsCard>
              </>
            )}

            {activeSection === "language" && (
              <SettingsCard title="Interface Language" desc="Choose your preferred language">
                <div className="space-y-2">
                  {[
                    { id: "en", label: "English", native: "English" },
                    { id: "ar", label: "Arabic", native: "العربية" },
                    { id: "fr", label: "French", native: "Français" },
                  ].map((lang) => (
                    <button
                      key={lang.id}
                      data-testid={`lang-${lang.id}`}
                      onClick={() => setLanguage(lang.id)}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-xl border transition-all",
                        language === lang.id
                          ? "border-primary/50 bg-primary/10 shadow-[0_0_10px_rgba(201,162,39,0.15)]"
                          : "border-white/5 hover:border-white/10"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn("w-2 h-2 rounded-full", language === lang.id ? "bg-primary" : "bg-white/20")} />
                        <span className={cn("text-sm font-medium", language === lang.id ? "text-primary" : "text-foreground")}>{lang.label}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{lang.native}</span>
                    </button>
                  ))}
                </div>
              </SettingsCard>
            )}

            {activeSection === "ai" && (
              <SettingsCard title="AI Personality Mode" desc="How the AI Architect communicates with you">
                <div className="space-y-2">
                  {[
                    { id: "architect", label: "Senior Architect", desc: "Technical, precise, professional" },
                    { id: "creative", label: "Creative Director", desc: "Visionary, bold, design-forward" },
                    { id: "consultant", label: "Consultant", desc: "Balanced, methodical, client-focused" },
                    { id: "mentor", label: "Mentor", desc: "Educational, patient, detailed explanations" },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      data-testid={`personality-${mode.id}`}
                      onClick={() => setAiPersonality(mode.id)}
                      className={cn(
                        "w-full text-left p-4 rounded-xl border transition-all",
                        aiPersonality === mode.id
                          ? "border-primary/50 bg-primary/10 shadow-[0_0_10px_rgba(201,162,39,0.15)]"
                          : "border-white/5 hover:border-white/10"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <div className={cn("w-2 h-2 rounded-full flex-shrink-0", aiPersonality === mode.id ? "bg-primary" : "bg-white/20")} />
                        <p className={cn("text-sm font-medium", aiPersonality === mode.id ? "text-primary" : "text-foreground")}>{mode.label}</p>
                      </div>
                      <p className="text-xs text-muted-foreground ml-4">{mode.desc}</p>
                    </button>
                  ))}
                </div>
              </SettingsCard>
            )}

            {activeSection === "appearance" && (
              <>
                <SettingsCard title="Theme">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "dark", label: "Dark", colors: ["#060D1A", "#C9A227", "#0EA5E9"] },
                      { id: "midnight", label: "Midnight", colors: ["#0A0A0F", "#C9A227", "#8B5CF6"] },
                      { id: "carbon", label: "Carbon", colors: ["#111111", "#C9A227", "#22C55E"] },
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        data-testid={`theme-${theme.id}`}
                        className={cn(
                          "p-3 rounded-xl border text-xs font-medium transition-all",
                          theme.id === "dark"
                            ? "border-primary/50 shadow-[0_0_10px_rgba(201,162,39,0.15)]"
                            : "border-white/5 hover:border-white/10"
                        )}
                      >
                        <div className="flex gap-1 mb-2 justify-center">
                          {theme.colors.map((c) => (
                            <div key={c} className="w-4 h-4 rounded-full" style={{ backgroundColor: c }} />
                          ))}
                        </div>
                        <p className={theme.id === "dark" ? "text-primary" : "text-muted-foreground"}>{theme.label}</p>
                      </button>
                    ))}
                  </div>
                </SettingsCard>

                <SettingsCard title="About">
                  <div className="space-y-2 text-sm">
                    {[
                      { label: "Version", value: "1.0.0" },
                      { label: "AI Model", value: "GPT-5.4" },
                      { label: "Voice Model", value: "GPT-Audio" },
                    ].map((item) => (
                      <div key={item.label} className="flex justify-between py-2 border-b border-white/5 last:border-0">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="text-foreground font-mono text-xs font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </SettingsCard>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

function SettingsCard({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="glass-panel rounded-2xl border border-white/5 p-6">
      <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
      {desc && <p className="text-xs text-muted-foreground mb-4">{desc}</p>}
      {!desc && <div className="mb-4" />}
      {children}
    </div>
  );
}

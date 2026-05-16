import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Mic, Globe, Bot, Palette, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "voice",      label: "Voice & Audio", icon: Mic },
  { id: "language",   label: "Language",      icon: Globe },
  { id: "ai",         label: "AI Personality", icon: Bot },
  { id: "appearance", label: "Appearance",    icon: Palette },
];

const VOICES = [
  { id: "alloy", label: "Alloy", desc: "Neutral, professional" },
  { id: "echo",  label: "Echo",  desc: "Warm, conversational" },
  { id: "fable", label: "Fable", desc: "Expressive, dynamic" },
  { id: "nova",  label: "Nova",  desc: "Energetic, bright" },
];

const PERSONALITIES = [
  { id: "architect",  label: "Senior Architect",  desc: "Technical, precise, professional" },
  { id: "creative",   label: "Creative Director", desc: "Visionary, bold, design-forward" },
  { id: "consultant", label: "Consultant",        desc: "Balanced, methodical, client-focused" },
  { id: "mentor",     label: "Mentor",            desc: "Educational, patient, detailed" },
];

const THEMES = [
  { id: "dark",     label: "Dark",     swatches: ["#060D1A", "#C9A227", "#0EA5E9"] },
  { id: "midnight", label: "Midnight", swatches: ["#0A0A0F", "#C9A227", "#8B5CF6"] },
  { id: "carbon",   label: "Carbon",   swatches: ["#111111", "#C9A227", "#22C55E"] },
];

export default function Settings() {
  const [section, setSection]       = useState("voice");
  const [voice, setVoice]           = useState("alloy");
  const [language, setLanguage]     = useState("en");
  const [personality, setPersonality] = useState("architect");
  const [theme, setTheme]           = useState("dark");
  const [micLevel, setMicLevel]     = useState(70);
  const [notifications, setNotifications] = useState(true);

  return (
    <AppLayout>
      <div className="ds-container" style={{ paddingTop: 40, paddingBottom: 40 }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div className="icon-box icon-box-md icon-box-glow">
              <SettingsIcon style={{ width: 18, height: 18, color: "hsl(var(--primary))" }} />
            </div>
            <h1 className="ds-h3">Settings</h1>
          </div>
          <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))", paddingLeft: 52 }}>
            Customize your AK P-PRO™ experience
          </p>
        </motion.div>

        <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 32 }}>

          {/* Sidebar nav */}
          <motion.nav initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
            style={{ display: "flex", flexDirection: "column", gap: 4 }}
          >
            {SECTIONS.map(s => (
              <button
                key={s.id} onClick={() => setSection(s.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
                  borderRadius: "var(--r-btn)", cursor: "pointer",
                  background: section === s.id ? "rgba(201,162,39,0.08)" : "transparent",
                  border: section === s.id ? "1px solid rgba(201,162,39,0.25)" : "1px solid transparent",
                  color: section === s.id ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                  transition: "all var(--dur-fast)", textAlign: "left",
                  fontWeight: section === s.id ? 600 : 400,
                  fontSize: "var(--text-small)",
                }}
              >
                <s.icon style={{ width: 16, height: 16, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{s.label}</span>
                <ChevronRight style={{ width: 13, height: 13, opacity: section === s.id ? 1 : 0, transition: "opacity var(--dur-fast)" }} />
              </button>
            ))}
          </motion.nav>

          {/* Content */}
          <motion.div
            key={section} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            style={{ display: "flex", flexDirection: "column", gap: 24 }}
          >
            {/* ── Voice ── */}
            {section === "voice" && (
              <>
                <SettingsSection title="AI Voice" desc="Choose the voice for your AI Architect">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    {VOICES.map(v => (
                      <OptionCard
                        key={v.id} active={voice === v.id}
                        title={v.label} desc={v.desc}
                        onClick={() => setVoice(v.id)}
                      />
                    ))}
                  </div>
                </SettingsSection>

                <SettingsSection title="Microphone Sensitivity" desc={`Current: ${micLevel}%`}>
                  <input
                    type="range" min={0} max={100} value={micLevel}
                    onChange={e => setMicLevel(Number(e.target.value))}
                    style={{ width: "100%", accentColor: "hsl(var(--primary))" }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                    <span className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0 }}>Low</span>
                    <span className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0 }}>High</span>
                  </div>
                </SettingsSection>

                <SettingsSection title="Notifications">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <p className="ds-body" style={{ fontWeight: 500, marginBottom: 4 }}>Session Notifications</p>
                      <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))" }}>Get notified when AI completes long tasks</p>
                    </div>
                    <button
                      onClick={() => setNotifications(!notifications)}
                      style={{
                        width: 48, height: 26, borderRadius: 13, position: "relative",
                        background: notifications ? "hsl(var(--primary))" : "rgba(255,255,255,0.1)",
                        border: "none", cursor: "pointer",
                        transition: "background var(--dur-fast)",
                        boxShadow: notifications ? "0 0 12px rgba(201,162,39,0.4)" : "none",
                      }}
                    >
                      <div style={{
                        position: "absolute", top: 3, width: 20, height: 20, borderRadius: "50%",
                        background: "#fff", transition: "left var(--dur-fast)",
                        left: notifications ? 25 : 3,
                      }} />
                    </button>
                  </div>
                </SettingsSection>
              </>
            )}

            {/* ── Language ── */}
            {section === "language" && (
              <SettingsSection title="Interface Language" desc="Choose your preferred language">
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { id: "en", label: "English",  native: "English" },
                    { id: "ar", label: "Arabic",   native: "العربية" },
                    { id: "fr", label: "French",   native: "Français" },
                  ].map(l => (
                    <button
                      key={l.id} onClick={() => setLanguage(l.id)}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "14px 18px", borderRadius: "var(--r-btn)", cursor: "pointer",
                        background: language === l.id ? "rgba(201,162,39,0.08)" : "transparent",
                        border: language === l.id ? "1px solid rgba(201,162,39,0.3)" : "1px solid rgba(255,255,255,0.07)",
                        transition: "all var(--dur-fast)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: language === l.id ? "hsl(var(--primary))" : "rgba(255,255,255,0.2)" }} />
                        <span className="ds-body" style={{ fontWeight: 500, color: language === l.id ? "hsl(var(--primary))" : "hsl(var(--foreground))" }}>{l.label}</span>
                      </div>
                      <span className="ds-body" style={{ color: "hsl(var(--muted-foreground))" }}>{l.native}</span>
                    </button>
                  ))}
                </div>
              </SettingsSection>
            )}

            {/* ── AI Personality ── */}
            {section === "ai" && (
              <SettingsSection title="AI Personality Mode" desc="How the AI Architect communicates with you">
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {PERSONALITIES.map(p => (
                    <OptionCard key={p.id} active={personality === p.id} title={p.label} desc={p.desc} onClick={() => setPersonality(p.id)} />
                  ))}
                </div>
              </SettingsSection>
            )}

            {/* ── Appearance ── */}
            {section === "appearance" && (
              <>
                <SettingsSection title="Theme">
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    {THEMES.map(t => (
                      <button
                        key={t.id} onClick={() => setTheme(t.id)}
                        style={{
                          padding: "16px 12px", borderRadius: "var(--r-card)", textAlign: "center", cursor: "pointer",
                          background: theme === t.id ? "rgba(201,162,39,0.06)" : "transparent",
                          border: theme === t.id ? "1px solid rgba(201,162,39,0.35)" : "1px solid rgba(255,255,255,0.07)",
                          transition: "all var(--dur-fast)",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "center", gap: 5, marginBottom: 10 }}>
                          {t.swatches.map(c => (
                            <div key={c} style={{ width: 18, height: 18, borderRadius: "50%", background: c, border: "1px solid rgba(255,255,255,0.1)" }} />
                          ))}
                        </div>
                        <span className="ds-small" style={{ fontWeight: 600, color: theme === t.id ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))" }}>{t.label}</span>
                      </button>
                    ))}
                  </div>
                </SettingsSection>

                <SettingsSection title="About">
                  {[
                    { label: "Version",      value: "1.0.0" },
                    { label: "AI Model",     value: "GPT-5.4" },
                    { label: "Voice Model",  value: "GPT-Audio" },
                    { label: "Image Model",  value: "GPT-Image-1" },
                  ].map(item => (
                    <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <span className="ds-body" style={{ color: "hsl(var(--muted-foreground))" }}>{item.label}</span>
                      <span className="ds-small" style={{ fontFamily: "monospace", fontWeight: 600 }}>{item.value}</span>
                    </div>
                  ))}
                </SettingsSection>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

/* ── Sub-components ── */

function SettingsSection({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="ds-card" style={{ padding: "28px 28px" }}>
      <h3 className="ds-h4" style={{ marginBottom: desc ? 6 : 20 }}>{title}</h3>
      {desc && <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))", marginBottom: 20 }}>{desc}</p>}
      {children}
    </div>
  );
}

function OptionCard({ active, title, desc, onClick }: { active: boolean; title: string; desc: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: "left", padding: "14px 16px", borderRadius: "var(--r-btn)", cursor: "pointer",
        background: active ? "rgba(201,162,39,0.08)" : "transparent",
        border: active ? "1px solid rgba(201,162,39,0.3)" : "1px solid rgba(255,255,255,0.07)",
        transition: "all var(--dur-fast)", display: "block", width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: active ? "hsl(var(--primary))" : "rgba(255,255,255,0.2)", transition: "background var(--dur-fast)" }} />
        <span className="ds-small" style={{ fontWeight: 600, color: active ? "hsl(var(--primary))" : "hsl(var(--foreground))" }}>{title}</span>
      </div>
      <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", paddingLeft: 15, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{desc}</p>
    </button>
  );
}

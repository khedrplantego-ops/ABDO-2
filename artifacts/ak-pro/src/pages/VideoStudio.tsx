import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Video, Play, Sparkles, Sun, Moon, Monitor, Loader2, Wand2 } from "lucide-react";
import { useState } from "react";
import { useGenerateOpenaiImage } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const STYLES = [
  { id: "flythrough",    label: "Cinematic Flythrough",  desc: "Smooth aerial camera through and around the building" },
  { id: "daynight",      label: "Day / Night Cycle",     desc: "Time-lapse from sunrise to moonlit facade" },
  { id: "social",        label: "Social Media",          desc: "9:16 format, high-impact reveal sequence" },
  { id: "presentation",  label: "Presentation",          desc: "Professional walkthrough for client delivery" },
];

const LIGHTING = [
  { id: "golden",   label: "Golden Hour", icon: Sun },
  { id: "night",    label: "Night Glow",  icon: Moon },
  { id: "overcast", label: "Overcast",    icon: Monitor },
  { id: "dramatic", label: "Dramatic",    icon: Sparkles },
];

export default function VideoStudio() {
  const [prompt, setPrompt]           = useState("");
  const [style, setStyle]             = useState("flythrough");
  const [lighting, setLighting]       = useState("golden");
  const [frame, setFrame]             = useState<string | null>(null);
  const generateImage = useGenerateOpenaiImage();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    const s = STYLES.find(x => x.id === style);
    const l = LIGHTING.find(x => x.id === lighting);
    const enhanced = `Architectural visualization, ${s?.desc}, ${l?.label} lighting. ${prompt}. Photorealistic, cinematic, professional architectural render, 8K quality.`;
    const r = await generateImage.mutateAsync({ data: { prompt: enhanced } });
    setFrame(`data:image/png;base64,${r.b64_json}`);
  };

  return (
    <AppLayout>
      <div className="ds-container" style={{ paddingTop: 40, paddingBottom: 40 }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div className="icon-box icon-box-md icon-box-glow">
              <Video style={{ width: 18, height: 18, color: "hsl(var(--primary))" }} />
            </div>
            <h1 className="ds-h3">Video Studio</h1>
          </div>
          <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))", paddingLeft: 52 }}>
            Generate cinematic architectural visualizations and presentation sequences
          </p>
        </motion.div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 32 }}>

          {/* Controls */}
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Prompt */}
            <div>
              <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: 8 }}>Describe Your Building</p>
              <textarea
                value={prompt} onChange={e => setPrompt(e.target.value)}
                placeholder="e.g. 40-story glass tower with parametric facade in downtown Dubai, ACP panels with LED strips..."
                className="ds-textarea"
                rows={5}
              />
            </div>

            {/* Style */}
            <div>
              <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: 12 }}>Video Style</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {STYLES.map(s => (
                  <button
                    key={s.id} onClick={() => setStyle(s.id)}
                    style={{
                      textAlign: "left", padding: "12px 16px", borderRadius: "var(--r-btn)",
                      background: style === s.id ? "rgba(201,162,39,0.08)" : "transparent",
                      border: style === s.id ? "1px solid rgba(201,162,39,0.3)" : "1px solid rgba(255,255,255,0.07)",
                      cursor: "pointer", transition: "all var(--dur-fast)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: style === s.id ? "hsl(var(--primary))" : "rgba(255,255,255,0.2)" }} />
                      <span className="ds-small" style={{ fontWeight: 600, color: style === s.id ? "hsl(var(--primary))" : "hsl(var(--foreground))" }}>{s.label}</span>
                    </div>
                    <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", paddingLeft: 15, textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{s.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Lighting */}
            <div>
              <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: 12 }}>Lighting Condition</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {LIGHTING.map(l => (
                  <button
                    key={l.id} onClick={() => setLighting(l.id)}
                    className="btn btn-sm"
                    style={{
                      background: lighting === l.id ? "rgba(201,162,39,0.08)" : "transparent",
                      border: lighting === l.id ? "1px solid rgba(201,162,39,0.3)" : "1px solid rgba(255,255,255,0.07)",
                      color: lighting === l.id ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                      gap: 6, justifyContent: "flex-start", paddingLeft: 12,
                    }}
                  >
                    <l.icon style={{ width: 14, height: 14 }} />{l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate */}
            <button
              onClick={handleGenerate} disabled={!prompt.trim() || generateImage.isPending}
              className="btn btn-primary btn-lg" style={{ width: "100%" }}
            >
              {generateImage.isPending
                ? <><Loader2 style={{ width: 16, height: 16, animation: "spin 1s linear infinite" }} /> Generating...</>
                : <><Wand2 style={{ width: 16, height: 16 }} /> Generate Visualization</>
              }
            </button>
          </motion.div>

          {/* Preview */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
            <div
              className="ds-card"
              style={{ aspectRatio: "16/9", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", padding: 0 }}
            >
              {frame ? (
                <>
                  <img src={frame} alt="Generated visualization" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(6,13,26,0.5), transparent)" }} />
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0, transition: "opacity var(--dur-fast)" }}
                    className="hover:!opacity-100"
                  >
                    <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(201,162,39,0.15)", border: "2px solid hsl(var(--primary))", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(201,162,39,0.5)", backdropFilter: "blur(8px)" }}>
                      <Play style={{ width: 28, height: 28, color: "hsl(var(--primary))", marginLeft: 3 }} />
                    </div>
                  </div>
                  <div style={{ position: "absolute", bottom: 16, left: 20, right: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                    <div>
                      <p className="ds-small" style={{ fontWeight: 600 }}>{STYLES.find(s => s.id === style)?.label}</p>
                      <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{LIGHTING.find(l => l.id === lighting)?.label}</p>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "hsl(var(--primary))", border: "1px solid rgba(201,162,39,0.3)", borderRadius: 6, padding: "3px 8px", background: "rgba(201,162,39,0.1)" }}>PREVIEW FRAME</span>
                  </div>
                </>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 32, textAlign: "center" }}>
                  {generateImage.isPending ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        style={{ width: 48, height: 48, borderRadius: "50%", border: "2px solid rgba(201,162,39,0.2)", borderTopColor: "hsl(var(--primary))" }}
                      />
                      <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))" }}>Generating cinematic frame...</p>
                    </>
                  ) : (
                    <>
                      <Video style={{ width: 56, height: 56, color: "rgba(255,255,255,0.08)" }} />
                      <div>
                        <p className="ds-body" style={{ fontWeight: 500, marginBottom: 6 }}>Video Preview</p>
                        <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))" }}>Configure settings and generate a visualization frame</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Format tags */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 16 }}>
              {[{ ratio: "16:9", label: "Presentation" }, { ratio: "9:16", label: "Social Media" }, { ratio: "1:1", label: "Portfolio" }].map(f => (
                <div key={f.ratio} className="ds-card" style={{ padding: "14px 16px", textAlign: "center" }}>
                  <Monitor style={{ width: 16, height: 16, color: "hsl(var(--muted-foreground))", margin: "0 auto 6px" }} />
                  <p className="ds-small" style={{ fontWeight: 600, marginBottom: 2 }}>{f.ratio}</p>
                  <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{f.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

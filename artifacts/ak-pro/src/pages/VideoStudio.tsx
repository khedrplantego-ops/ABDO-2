import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Video, Play, Sparkles, Sun, Moon, Smartphone, Monitor, Loader2, Wand2 } from "lucide-react";
import { useState } from "react";
import { useGenerateOpenaiImage } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const STYLES = [
  { id: "flythrough", label: "Cinematic Flythrough", desc: "Smooth aerial camera through and around the building" },
  { id: "daynight", label: "Day/Night Cycle", desc: "Time-lapse from sunrise to moonlit facade" },
  { id: "social", label: "Social Media", desc: "9:16 format, high-impact reveal sequence" },
  { id: "presentation", label: "Presentation", desc: "Professional walkthrough for client delivery" },
];

const LIGHTING = [
  { id: "golden", label: "Golden Hour", icon: Sun },
  { id: "night", label: "Night Glow", icon: Moon },
  { id: "overcast", label: "Overcast", icon: Monitor },
  { id: "dramatic", label: "Dramatic", icon: Sparkles },
];

export default function VideoStudio() {
  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("flythrough");
  const [selectedLighting, setSelectedLighting] = useState("golden");
  const [generatedFrame, setGeneratedFrame] = useState<string | null>(null);
  const generateImage = useGenerateOpenaiImage();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    const style = STYLES.find(s => s.id === selectedStyle);
    const light = LIGHTING.find(l => l.id === selectedLighting);
    const enhancedPrompt = `Architectural visualization, ${style?.desc}, ${light?.label} lighting. ${prompt}. Photorealistic, cinematic, professional architectural render, 8K quality.`;
    const result = await generateImage.mutateAsync({ data: { prompt: enhancedPrompt, size: "1536x1024" } });
    setGeneratedFrame(`data:image/png;base64,${result.b64_json}`);
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_15px_rgba(201,162,39,0.2)]">
              <Video className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Video Studio</h1>
          </div>
          <p className="text-muted-foreground text-sm">Generate cinematic architectural visualizations and presentation sequences</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Controls */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 space-y-5">
            {/* Prompt */}
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-widest font-medium block mb-2">Describe Your Building</label>
              <textarea
                data-testid="input-video-prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. 40-story glass tower with parametric facade in downtown Dubai, ACP panels with LED strips..."
                className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary/50 transition-colors h-28"
              />
            </div>

            {/* Style Selection */}
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-widest font-medium block mb-3">Video Style</label>
              <div className="space-y-2">
                {STYLES.map((style) => (
                  <button
                    key={style.id}
                    data-testid={`style-${style.id}`}
                    onClick={() => setSelectedStyle(style.id)}
                    className={cn(
                      "w-full text-left p-3.5 rounded-xl border transition-all",
                      selectedStyle === style.id
                        ? "border-primary/50 bg-primary/10 shadow-[0_0_15px_rgba(201,162,39,0.15)]"
                        : "border-white/5 hover:border-white/10 hover:bg-white/2"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={cn("w-2 h-2 rounded-full", selectedStyle === style.id ? "bg-primary" : "bg-white/20")} />
                      <p className={cn("text-sm font-medium", selectedStyle === style.id ? "text-primary" : "text-foreground")}>{style.label}</p>
                    </div>
                    <p className="text-xs text-muted-foreground ml-4">{style.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Lighting */}
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-widest font-medium block mb-3">Lighting Condition</label>
              <div className="grid grid-cols-2 gap-2">
                {LIGHTING.map((light) => (
                  <button
                    key={light.id}
                    data-testid={`lighting-${light.id}`}
                    onClick={() => setSelectedLighting(light.id)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all",
                      selectedLighting === light.id
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-white/5 text-muted-foreground hover:text-foreground hover:bg-white/3"
                    )}
                  >
                    <light.icon className="w-4 h-4" />
                    {light.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate */}
            <button
              data-testid="button-generate-video"
              onClick={handleGenerate}
              disabled={!prompt.trim() || generateImage.isPending}
              className="w-full py-4 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-40 transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)] hover:shadow-[0_0_40px_rgba(201,162,39,0.5)] hover:bg-primary/80 flex items-center justify-center gap-2"
            >
              {generateImage.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Generating Frame...</>
              ) : (
                <><Wand2 className="w-4 h-4" /> Generate Visualization</>
              )}
            </button>
          </motion.div>

          {/* Output Preview */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-3">
            <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden aspect-video relative flex items-center justify-center">
              {generatedFrame ? (
                <>
                  <img src={generatedFrame} alt="Generated visualization" className="w-full h-full object-cover" data-testid="img-generated-video" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <button className="w-16 h-16 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center backdrop-blur-md shadow-[0_0_30px_rgba(201,162,39,0.5)]">
                      <Play className="w-8 h-8 text-primary ml-1" />
                    </button>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-foreground font-medium">{STYLES.find(s => s.id === selectedStyle)?.label}</p>
                      <p className="text-xs text-muted-foreground">{LIGHTING.find(l => l.id === selectedLighting)?.label}</p>
                    </div>
                    <span className="text-xs text-primary font-mono border border-primary/30 px-2 py-0.5 rounded bg-primary/10">PREVIEW FRAME</span>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  {generateImage.isPending ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full"
                      />
                      <p className="text-sm text-muted-foreground">Generating cinematic frame...</p>
                    </>
                  ) : (
                    <>
                      <Video className="w-16 h-16 text-muted-foreground/20" />
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground mb-1">Video Preview</p>
                        <p className="text-xs text-muted-foreground">Configure your settings and generate a visualization frame</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Format options */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { label: "16:9", desc: "Presentation" },
                { label: "9:16", desc: "Social Media" },
                { label: "1:1", desc: "Portfolio" },
              ].map((fmt) => (
                <div key={fmt.label} className="glass-panel rounded-xl border border-white/5 p-3 text-center">
                  <Monitor className="w-5 h-5 text-muted-foreground mx-auto mb-1" />
                  <p className="text-xs font-medium text-foreground">{fmt.label}</p>
                  <p className="text-xs text-muted-foreground">{fmt.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

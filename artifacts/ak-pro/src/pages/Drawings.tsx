import { AppLayout } from "@/components/layout/AppLayout";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Loader2, Download, LayoutDashboard, ArrowUpRight, Layers, Square } from "lucide-react";
import { useState } from "react";
import { useGenerateOpenaiImage } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const DRAWING_TYPES = [
  { id: "floor-plan", label: "Floor Plan", desc: "Top-down architectural floor layout", icon: LayoutDashboard },
  { id: "elevation", label: "Elevation", desc: "Vertical facade technical drawing", icon: ArrowUpRight },
  { id: "section", label: "Section", desc: "Cross-sectional building view", icon: Layers },
  { id: "panel-layout", label: "Panel Layout", desc: "Facade cladding panel grid", icon: Square },
];

const SCALES = ["1:50", "1:100", "1:200", "1:500"];

export default function Drawings() {
  const [drawingType, setDrawingType] = useState("floor-plan");
  const [scale, setScale] = useState("1:100");
  const [description, setDescription] = useState("");
  const [generatedDrawing, setGeneratedDrawing] = useState<string | null>(null);
  const generateImage = useGenerateOpenaiImage();

  const handleGenerate = async () => {
    if (!description.trim()) return;
    const type = DRAWING_TYPES.find(t => t.id === drawingType);
    const prompt = `Professional architectural ${type?.label} technical drawing, ${description}, scale ${scale}. Black and white line drawing, clean architectural drafting style, AutoCAD style, precise technical illustration with dimension lines and annotations, white background.`;
    const result = await generateImage.mutateAsync({ data: { prompt, size: "1024x1024" } });
    setGeneratedDrawing(`data:image/png;base64,${result.b64_json}`);
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_15px_rgba(201,162,39,0.2)]">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Technical Drawings</h1>
          </div>
          <p className="text-muted-foreground text-sm">Generate professional architectural drawings, plans, and elevations</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
            {/* Drawing Type */}
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-widest font-medium block mb-3">Drawing Type</label>
              <div className="space-y-2">
                {DRAWING_TYPES.map((type) => (
                  <button
                    key={type.id}
                    data-testid={`drawing-type-${type.id}`}
                    onClick={() => setDrawingType(type.id)}
                    className={cn(
                      "w-full text-left flex items-center gap-3 p-3.5 rounded-xl border transition-all",
                      drawingType === type.id
                        ? "border-primary/50 bg-primary/10 shadow-[0_0_10px_rgba(201,162,39,0.15)]"
                        : "border-white/5 hover:border-white/10 hover:bg-white/2"
                    )}
                  >
                    <type.icon className={cn("w-4 h-4", drawingType === type.id ? "text-primary" : "text-muted-foreground")} />
                    <div>
                      <p className={cn("text-sm font-medium", drawingType === type.id ? "text-primary" : "text-foreground")}>{type.label}</p>
                      <p className="text-xs text-muted-foreground">{type.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Scale */}
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-widest font-medium block mb-3">Scale</label>
              <div className="grid grid-cols-2 gap-2">
                {SCALES.map((s) => (
                  <button
                    key={s}
                    data-testid={`scale-${s.replace(":", "-")}`}
                    onClick={() => setScale(s)}
                    className={cn(
                      "py-2.5 rounded-xl border text-sm font-mono font-medium transition-all",
                      scale === s
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-white/5 text-muted-foreground hover:text-foreground hover:bg-white/3"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-widest font-medium block mb-2">Building Description</label>
              <textarea
                data-testid="input-drawing-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. 3-bedroom apartment, 150sqm, open-plan kitchen/living area, two bathrooms..."
                className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-primary/50 transition-colors h-28"
              />
            </div>

            {/* Generate */}
            <button
              data-testid="button-generate-drawing"
              onClick={handleGenerate}
              disabled={!description.trim() || generateImage.isPending}
              className="w-full py-4 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-40 transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)] hover:shadow-[0_0_40px_rgba(201,162,39,0.5)] hover:bg-primary/80"
            >
              {generateImage.isPending ? (
                <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Generating...</span>
              ) : "Generate Drawing"}
            </button>
          </motion.div>

          {/* Drawing Output */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {generatedDrawing ? (
                <motion.div key="drawing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                  {/* Drawing Header */}
                  <div className="glass-panel rounded-xl p-4 border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-primary" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{DRAWING_TYPES.find(t => t.id === drawingType)?.label}</p>
                        <p className="text-xs text-muted-foreground">Scale: {scale} — AK P-PRO™ Generated</p>
                      </div>
                    </div>
                    <a
                      href={generatedDrawing}
                      download="drawing.png"
                      data-testid="button-download-drawing"
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  </div>

                  {/* Drawing */}
                  <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
                    <img
                      src={generatedDrawing}
                      alt={`Generated ${drawingType}`}
                      className="w-full"
                      data-testid="img-generated-drawing"
                    />
                  </div>

                  {/* Legend */}
                  <div className="grid grid-cols-3 gap-3">
                    {["Walls", "Openings", "Annotations"].map((item) => (
                      <div key={item} className="glass-panel rounded-xl p-3 border border-white/5 text-center">
                        <div className="w-6 h-1 bg-foreground rounded mx-auto mb-1.5" />
                        <p className="text-xs text-muted-foreground">{item}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full glass-panel rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-4 py-24"
                >
                  {generateImage.isPending ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full"
                      />
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground mb-1">Drawing in progress...</p>
                        <p className="text-xs text-muted-foreground">Generating technical documentation</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <FileText className="w-16 h-16 text-muted-foreground/15" />
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground mb-1">Technical Drawing Output</p>
                        <p className="text-xs text-muted-foreground max-w-48">Configure your drawing parameters and click generate to produce technical documentation</p>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

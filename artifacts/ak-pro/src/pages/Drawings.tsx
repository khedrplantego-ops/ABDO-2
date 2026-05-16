import { AppLayout } from "@/components/layout/AppLayout";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Loader2, Download, LayoutDashboard, ArrowUpRight, Layers, Square } from "lucide-react";
import { useState } from "react";
import { useGenerateOpenaiImage } from "@workspace/api-client-react";
import { useI18n } from "@/lib/i18n";

const SCALES = ["1:50", "1:100", "1:200", "1:500"];

export default function Drawings() {
  const { t } = useI18n();

  const TYPES = [
    { id: "floor-plan",   titleKey: "dr_floor_plan" as const,   descKey: "dr_floor_plan_desc" as const,   icon: LayoutDashboard },
    { id: "elevation",    titleKey: "dr_elevation" as const,     descKey: "dr_elevation_desc" as const,     icon: ArrowUpRight },
    { id: "section",      titleKey: "dr_section" as const,       descKey: "dr_section_desc" as const,       icon: Layers },
    { id: "panel-layout", titleKey: "dr_panel" as const,         descKey: "dr_panel_desc" as const,         icon: Square },
  ];

  const [drawingType, setDrawingType] = useState("floor-plan");
  const [scale, setScale]             = useState("1:100");
  const [description, setDescription] = useState("");
  const [drawing, setDrawing]         = useState<string | null>(null);
  const generateImage = useGenerateOpenaiImage();

  const handleGenerate = async () => {
    if (!description.trim()) return;
    const type = TYPES.find(t => t.id === drawingType);
    const prompt = `Professional architectural ${type ? t(type.titleKey) : drawingType} technical drawing, ${description}, scale ${scale}. Black and white line drawing, clean architectural drafting style, AutoCAD precision, dimension lines and annotations, white background.`;
    const r = await generateImage.mutateAsync({ data: { prompt } });
    setDrawing(`data:image/png;base64,${r.b64_json}`);
  };

  const currentType = TYPES.find(tp => tp.id === drawingType)!;

  return (
    <AppLayout>
      <div className="ds-container" style={{ paddingTop: 40, paddingBottom: 40 }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div className="icon-box icon-box-md icon-box-glow">
              <FileText style={{ width: 18, height: 18, color: "hsl(var(--primary))" }} />
            </div>
            <h1 className="ds-h3">{t("dr_title")}</h1>
          </div>
          <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))", paddingInlineStart: 52 }}>
            {t("dr_desc")}
          </p>
        </motion.div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 32 }}>

          {/* Controls */}
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Type */}
            <div>
              <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: 12 }}>{t("dr_type")}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {TYPES.map(tp => (
                  <button
                    key={tp.id} onClick={() => setDrawingType(tp.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 12, textAlign: "start",
                      padding: "12px 16px", borderRadius: "var(--r-btn)",
                      background: drawingType === tp.id ? "rgba(201,162,39,0.08)" : "transparent",
                      border: drawingType === tp.id ? "1px solid rgba(201,162,39,0.3)" : "1px solid rgba(255,255,255,0.07)",
                      cursor: "pointer", transition: "all var(--dur-fast)",
                    }}
                  >
                    <tp.icon style={{ width: 16, height: 16, color: drawingType === tp.id ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))", flexShrink: 0 }} />
                    <div>
                      <p className="ds-small" style={{ fontWeight: 600, color: drawingType === tp.id ? "hsl(var(--primary))" : "hsl(var(--foreground))", marginBottom: 1 }}>{t(tp.titleKey)}</p>
                      <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{t(tp.descKey)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Scale */}
            <div>
              <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: 12 }}>{t("dr_scale")}</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {SCALES.map(s => (
                  <button
                    key={s} onClick={() => setScale(s)}
                    className="btn btn-sm"
                    style={{
                      fontFamily: "monospace",
                      background: scale === s ? "rgba(201,162,39,0.08)" : "transparent",
                      border: scale === s ? "1px solid rgba(201,162,39,0.3)" : "1px solid rgba(255,255,255,0.07)",
                      color: scale === s ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", marginBottom: 8 }}>{t("dr_building_desc")}</p>
              <textarea
                value={description} onChange={e => setDescription(e.target.value)}
                placeholder={t("dr_building_placeholder")}
                className="ds-textarea"
                rows={5}
              />
            </div>

            {/* Generate */}
            <button
              onClick={handleGenerate} disabled={!description.trim() || generateImage.isPending}
              className="btn btn-primary btn-lg" style={{ width: "100%" }}
            >
              {generateImage.isPending
                ? <><Loader2 style={{ width: 16, height: 16, animation: "spin 1s linear infinite" }} /> {t("dr_generating")}</>
                : t("dr_generate")
              }
            </button>
          </motion.div>

          {/* Output */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
            <AnimatePresence mode="wait">
              {drawing ? (
                <motion.div key="drawing" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Meta bar */}
                  <div className="ds-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <FileText style={{ width: 16, height: 16, color: "hsl(var(--primary))" }} />
                      <div>
                        <p className="ds-small" style={{ fontWeight: 600 }}>{t(currentType.titleKey)}</p>
                        <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>Scale: {scale} — AK P-PRO™</p>
                      </div>
                    </div>
                    <a
                      href={drawing} download="drawing.png"
                      className="btn btn-outline btn-sm"
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <Download style={{ width: 13, height: 13 }} /> {t("dr_download")}
                    </a>
                  </div>

                  {/* Drawing */}
                  <div style={{ background: "#fff", borderRadius: "var(--r-card)", overflow: "hidden", boxShadow: "0 8px 40px rgba(0,0,0,0.4)" }}>
                    <img src={drawing} alt={`Generated ${drawingType}`} style={{ width: "100%", display: "block" }} />
                  </div>

                  {/* Legend */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                    {(["dr_walls", "dr_openings", "dr_annotations"] as const).map(key => (
                      <div key={key} className="ds-card" style={{ padding: "12px 16px", textAlign: "center" }}>
                        <div style={{ width: 24, height: 2, background: "hsl(var(--foreground))", borderRadius: 1, margin: "0 auto 8px" }} />
                        <p className="ds-caption" style={{ color: "hsl(var(--muted-foreground))", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>{t(key)}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="ds-card"
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "96px 32px", textAlign: "center" }}
                >
                  {generateImage.isPending ? (
                    <>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        style={{ width: 48, height: 48, borderRadius: "50%", border: "2px solid rgba(201,162,39,0.2)", borderTopColor: "hsl(var(--primary))", marginBottom: 16 }}
                      />
                      <p className="ds-body" style={{ fontWeight: 500, marginBottom: 6 }}>{t("dr_drawing_prog")}</p>
                      <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))" }}>{t("dr_drawing_sub")}</p>
                    </>
                  ) : (
                    <>
                      <FileText style={{ width: 56, height: 56, color: "rgba(255,255,255,0.08)", marginBottom: 16 }} />
                      <p className="ds-body" style={{ fontWeight: 500, marginBottom: 8 }}>{t("dr_output")}</p>
                      <p className="ds-small" style={{ color: "hsl(var(--muted-foreground))", maxWidth: 240 }}>{t("dr_output_desc")}</p>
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

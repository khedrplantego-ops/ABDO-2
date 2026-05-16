import { AppLayout } from "@/components/layout/AppLayout";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, ScanLine, Loader2, X, CheckCircle2, AlertTriangle, Lightbulb, Layers, Drill } from "lucide-react";
import { useAnalyzeOpenaiImage } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

export default function ImageAnalyzer() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzeImage = useAnalyzeOpenaiImage();

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setImageBase64(result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleAnalyze = () => {
    if (!imageBase64) return;
    analyzeImage.mutate({ data: { imageBase64, question: question || undefined } });
  };

  const result = analyzeImage.data;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_15px_rgba(201,162,39,0.2)]">
              <ScanLine className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Image Analyzer</h1>
          </div>
          <p className="text-muted-foreground ml-13">Upload an architectural image for AI analysis — materials, facade style, structural systems, and design insights.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Panel */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            {/* Dropzone */}
            <div
              data-testid="dropzone-image"
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative border-2 border-dashed rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden",
                isDragging
                  ? "border-primary bg-primary/10 shadow-[0_0_30px_rgba(201,162,39,0.2)]"
                  : "border-white/10 hover:border-primary/40 hover:bg-white/2",
                imagePreview ? "h-72" : "h-52"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                data-testid="input-image-file"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />

              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Uploaded building" className="w-full h-full object-cover" data-testid="img-preview" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                  <button
                    data-testid="button-clear-image"
                    onClick={(e) => { e.stopPropagation(); setImageFile(null); setImagePreview(null); setImageBase64(null); analyzeImage.reset(); }}
                    className="absolute top-3 right-3 p-1.5 rounded-full bg-background/80 border border-white/10 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-4 left-4">
                    <p className="text-xs text-foreground font-medium">{imageFile?.name}</p>
                    <p className="text-xs text-muted-foreground">{(imageFile!.size / 1024).toFixed(0)} KB</p>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Upload className="w-7 h-7 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">Drop your building image here</p>
                    <p className="text-xs text-muted-foreground mt-1">or click to browse • PNG, JPG, WEBP</p>
                  </div>
                </div>
              )}
            </div>

            {/* Optional Question */}
            <div>
              <label className="text-xs text-muted-foreground uppercase tracking-widest font-medium block mb-2">Specific Question (optional)</label>
              <input
                data-testid="input-analysis-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. What facade system is being used? What materials would you recommend?"
                className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>

            {/* Analyze button */}
            <button
              data-testid="button-analyze-image"
              onClick={handleAnalyze}
              disabled={!imageBase64 || analyzeImage.isPending}
              className="w-full py-4 rounded-xl bg-primary text-background font-bold text-sm disabled:opacity-40 transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)] hover:shadow-[0_0_40px_rgba(201,162,39,0.5)] hover:bg-primary/80"
            >
              {analyzeImage.isPending ? (
                <span className="flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Architecture...</span>
              ) : "Analyze Image"}
            </button>

            {/* Scanning animation */}
            {analyzeImage.isPending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative h-2 rounded-full bg-white/5 overflow-hidden"
              >
                <motion.div
                  animate={{ x: ["-100%", "200%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full"
                />
              </motion.div>
            )}
          </motion.div>

          {/* Results Panel */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <AnimatePresence mode="wait">
              {!result && !analyzeImage.isPending && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center gap-4 py-16 glass-panel rounded-2xl border border-white/5"
                >
                  <ScanLine className="w-16 h-16 text-muted-foreground/20" />
                  <p className="text-muted-foreground text-sm text-center max-w-48">Upload an architectural image to receive a detailed AI analysis</p>
                </motion.div>
              )}

              {analyzeImage.isPending && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center gap-6 py-16 glass-panel rounded-2xl border border-white/5"
                >
                  <div className="relative">
                    <div className="w-20 h-20 rounded-2xl border border-primary/30 flex items-center justify-center bg-primary/10 shadow-[0_0_30px_rgba(201,162,39,0.3)]">
                      <ScanLine className="w-10 h-10 text-primary" />
                    </div>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-2 border-transparent border-t-primary rounded-2xl"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground mb-1">Analyzing architecture...</p>
                    <p className="text-xs text-muted-foreground">Detecting materials, systems, and style</p>
                  </div>
                </motion.div>
              )}

              {result && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Facade Style */}
                  <div className="glass-panel rounded-2xl p-5 border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                      <Layers className="w-4 h-4 text-primary" />
                      <p className="text-xs font-medium text-primary uppercase tracking-widest">Facade Style</p>
                    </div>
                    <p className="text-lg font-bold text-foreground" data-testid="text-facade-style">{result.facadeStyle}</p>
                    <p className="text-xs text-muted-foreground mt-1">Structural: {result.structuralSystem}</p>
                  </div>

                  {/* Materials */}
                  <div className="glass-panel rounded-2xl p-5 border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                      <Drill className="w-4 h-4 text-primary" />
                      <p className="text-xs font-medium text-primary uppercase tracking-widest">Detected Materials</p>
                    </div>
                    <div className="flex flex-wrap gap-2" data-testid="list-materials">
                      {result.materials.map((mat) => (
                        <span key={mat} className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium">
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Insights */}
                  <div className="glass-panel rounded-2xl p-5 border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      <p className="text-xs font-medium text-primary uppercase tracking-widest">Analysis</p>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed" data-testid="text-insights">{result.insights}</p>
                  </div>

                  {/* Recommendations */}
                  <div className="glass-panel rounded-2xl p-5 border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                      <Lightbulb className="w-4 h-4 text-primary" />
                      <p className="text-xs font-medium text-primary uppercase tracking-widest">Recommendations</p>
                    </div>
                    <ul className="space-y-2" data-testid="list-recommendations">
                      {result.recommendations.map((rec, i) => (
                        <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                          <span className="text-primary font-mono text-xs mt-0.5 flex-shrink-0">0{i + 1}</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

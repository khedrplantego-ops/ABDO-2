import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Hexagon, Activity, Cpu, Layers, Video, ArrowRight, ScanLine } from "lucide-react";

const FEATURES = [
  { icon: Cpu,      title: "Design Engine",      desc: "Iterate instantly. Generate conceptual masses, refine details, and explore variations in real time.", href: "/ai-tools" },
  { icon: ScanLine, title: "Image Analysis",      desc: "Upload reference images or site photos. Extract materials, structural systems, and facade styles.", href: "/image-analyzer" },
  { icon: Video,    title: "Cinematic Studio",    desc: "Transform static concepts into photorealistic flythroughs and immersive architectural renders.", href: "/video-studio" },
  { icon: Activity, title: "Voice Intelligence",  desc: "Talk to your designs. Low-latency voice AI understands complex architectural language naturally.", href: "/live-architect" },
  { icon: Layers,   title: "Automated BOQ",       desc: "Extract quantities, materials, and preliminary cost estimates directly from conversation context.", href: "/ai-tools" },
  { icon: Hexagon,  title: "Parametric Control",  desc: "Precision engineering meets generative AI. Control dimensions while the model creates the aesthetic.", href: "/ai-tools" },
];

export default function Home() {
  return (
    <AppLayout showNav={false}>
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden">

        {/* Animated background */}
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 opacity-20 animate-pulse"
            style={{
              backgroundImage: "linear-gradient(to right,#C9A22714 1px,transparent 1px),linear-gradient(to bottom,#C9A22714 1px,transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(ellipse 70% 60% at 50% 50%,#000 60%,transparent 100%)",
            }}
          />
          <div
            className="absolute rounded-full mix-blend-screen opacity-40 animate-pulse"
            style={{ width: "600px", height: "600px", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "radial-gradient(circle,rgba(201,162,39,0.25) 0%,transparent 70%)", filter: "blur(40px)", animationDuration: "8s" }}
          />
          <div
            className="absolute rounded-full mix-blend-screen opacity-30 animate-pulse"
            style={{ width: "500px", height: "500px", top: "30%", right: "15%", background: "radial-gradient(circle,rgba(0,255,255,0.15) 0%,transparent 70%)", filter: "blur(50px)", animationDuration: "11s" }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center text-center" style={{ maxWidth: "800px", padding: "80px 24px 40px" }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.75, filter: "blur(12px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="icon-box icon-box-xl icon-box-glow-lg"
            style={{ marginBottom: "32px", boxShadow: "0 0 50px rgba(201,162,39,0.45)" }}
          >
            <Hexagon
              style={{ width: 32, height: 32, color: "hsl(var(--primary))", animation: "spin 12s linear infinite" }}
            />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="ds-h1 glow-text-primary"
            style={{
              fontSize: "clamp(48px, 8vw, 96px)",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              textTransform: "uppercase",
              background: "linear-gradient(135deg, #fff 60%, rgba(255,255,255,0.4))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginBottom: "24px",
            }}
          >
            AK P-PRO
            <span style={{ fontSize: "0.45em", verticalAlign: "super", WebkitTextFillColor: "hsl(var(--primary))", color: "hsl(var(--primary))" }}>™</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="ds-body-lg"
            style={{ color: "hsl(var(--muted-foreground))", marginBottom: "48px", lineHeight: 1.6, fontWeight: 300, maxWidth: "540px" }}
          >
            The Ultimate AI-Powered Architectural Operating System.<br />
            Not a tool. A living intelligence.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}
          >
            <Link href="/ai-tools" className="btn btn-primary btn-lg" style={{ minWidth: "200px" }}>
              <span>Enter Mission Control</span>
              <ArrowRight style={{ width: 20, height: 20 }} />
            </Link>
            <Link href="/live-architect" className="btn btn-ghost btn-lg" style={{ minWidth: "180px" }}>
              <Activity style={{ width: 18, height: 18 }} />
              <span>Live Architect</span>
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center"
          style={{ gap: "8px" }}
        >
          <span className="ds-caption" style={{ color: "hsl(var(--muted-foreground))" }}>System Online</span>
          <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, hsl(var(--primary) / 0.5), transparent)" }} />
        </motion.div>
      </section>

      {/* ── Features Grid ────────────────────────────── */}
      <section
        className="relative z-10"
        style={{
          padding: "80px 24px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          background: "hsl(var(--background))",
        }}
      >
        <div className="ds-container">
          {/* Section heading */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            style={{ textAlign: "center", marginBottom: "64px" }}
          >
            <p className="ds-caption" style={{ color: "hsl(var(--primary))", marginBottom: "12px" }}>
              Platform Capabilities
            </p>
            <h2 className="ds-h2" style={{ color: "hsl(var(--foreground))", marginBottom: "16px" }}>
              Everything an architect needs
            </h2>
            <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))", maxWidth: "480px", margin: "0 auto" }}>
              From design ideation to final documentation — AI-powered end to end.
            </p>
          </motion.div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
            {FEATURES.map(({ icon: Icon, title, desc, href }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
              >
                <Link href={href}>
                  <div
                    className="ds-card ds-card-hover"
                    style={{ height: "100%", cursor: "pointer", position: "relative", overflow: "hidden" }}
                  >
                    {/* Watermark icon */}
                    <div style={{ position: "absolute", top: 0, right: 0, padding: "24px", opacity: 0.04, pointerEvents: "none" }}>
                      <Icon style={{ width: 96, height: 96, color: "hsl(var(--primary))" }} />
                    </div>

                    <div className="icon-box icon-box-md icon-box-glow" style={{ marginBottom: "24px" }}>
                      <Icon style={{ width: 20, height: 20, color: "hsl(var(--primary))" }} />
                    </div>

                    <h3
                      className="ds-h4"
                      style={{ color: "hsl(var(--foreground))", marginBottom: "12px", transition: "color var(--dur-fast)" }}
                    >
                      {title}
                    </h3>
                    <p className="ds-body" style={{ color: "hsl(var(--muted-foreground))", fontWeight: 300 }}>
                      {desc}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </AppLayout>
  );
}

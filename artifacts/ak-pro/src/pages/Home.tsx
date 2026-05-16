import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Hexagon, Activity, Cpu, Layers, Video, ArrowRight, ScanLine } from "lucide-react";

export default function Home() {
  return (
    <AppLayout showNav={false}>
      {/* Hero Section */}
      <section className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden">
        {/* Animated grid/particles background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#C9A22711_1px,transparent_1px),linear-gradient(to_bottom,#C9A22711_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 animate-pulse" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-primary/20 rounded-full blur-[100px] pointer-events-none mix-blend-screen opacity-50 animate-pulse" style={{ animationDuration: '8s' }} />
          <div className="absolute top-1/3 right-1/4 w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] bg-secondary/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen opacity-40 animate-pulse" style={{ animationDuration: '10s' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="w-20 h-20 mb-8 rounded-xl border border-primary/50 bg-primary/10 flex items-center justify-center shadow-[0_0_30px_rgba(201,162,39,0.4)] backdrop-blur-md"
          >
            <Hexagon className="w-10 h-10 text-primary animate-[spin_10s_linear_infinite]" />
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-6xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-white/40 mb-6 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] uppercase"
          >
            AK P-PRO<span className="text-primary glow-text-primary text-4xl md:text-6xl align-top">™</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-muted-foreground max-w-3xl mb-12 font-light leading-relaxed"
          >
            The Ultimate AI-Powered Architectural Operating System.
            <br/>Not a tool. A living intelligence.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-6"
          >
            <Link 
              href="/ai-tools"
              className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-background bg-primary overflow-hidden rounded-lg transition-transform hover:scale-105 shadow-[0_0_40px_rgba(201,162,39,0.4)]"
            >
              <div className="absolute inset-0 w-full h-full -x-100 bg-white/20 group-hover:translate-x-full transition-transform duration-500 ease-out skew-x-12" />
              <span className="relative flex items-center gap-2 text-lg">
                Enter Mission Control <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            
            <Link 
              href="/live-architect"
              className="group inline-flex items-center justify-center px-8 py-4 font-bold text-primary border border-primary/50 bg-primary/5 rounded-lg transition-all hover:bg-primary/10 hover:shadow-[0_0_20px_rgba(201,162,39,0.2)] backdrop-blur-md"
            >
              <span className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5" /> Live Architect
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-muted-foreground uppercase tracking-widest font-mono">System Online</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-primary/50 to-transparent" />
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 relative z-10 border-t border-white/5 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <FeatureCard 
              icon={Cpu}
              title="Design Engine"
              desc="Iterate instantly. Generate conceptual masses, refine details, and explore variations in seconds."
              href="/ai-tools"
              delay={0.1}
            />
            
            <FeatureCard 
              icon={ScanLine}
              title="Image Analysis"
              desc="Upload reference images or site photos. Instantly extract materials, structural systems, and styles."
              href="/image-analyzer"
              delay={0.2}
            />
            
            <FeatureCard 
              icon={Video}
              title="Cinematic Studio"
              desc="Transform static concepts into photorealistic flythroughs and immersive architectural videos."
              href="/video-studio"
              delay={0.3}
            />
            
            <FeatureCard 
              icon={Activity}
              title="Voice Intelligence"
              desc="Talk to your designs. Our low-latency voice model understands complex architectural prompts naturally."
              href="/live-architect"
              delay={0.4}
            />
            
            <FeatureCard 
              icon={Layers}
              title="Automated BOQ"
              desc="Extract quantities, materials, and preliminary cost estimates directly from conversation context."
              href="/ai-tools"
              delay={0.5}
            />
            
            <FeatureCard 
              icon={Hexagon}
              title="Parametric Control"
              desc="Precision engineering meets generative AI. Control dimensions while the model creates the aesthetic."
              href="/ai-tools"
              delay={0.6}
            />

          </div>
        </div>
      </section>
    </AppLayout>
  );
}

function FeatureCard({ icon: Icon, title, desc, href, delay }: { icon: any, title: string, desc: string, href: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, delay }}
    >
      <Link href={href}>
        <div className="glass-panel p-8 rounded-2xl h-full transition-all duration-300 hover:border-primary/30 hover:bg-white/5 group cursor-pointer relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 group-hover:rotate-12 duration-500 pointer-events-none">
            <Icon className="w-32 h-32 text-primary" />
          </div>
          
          <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(201,162,39,0.1)] group-hover:shadow-[0_0_20px_rgba(201,162,39,0.3)]">
            <Icon className="w-6 h-6 text-primary glow-text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-foreground group-hover:text-primary transition-colors">{title}</h3>
          <p className="text-muted-foreground font-light leading-relaxed">{desc}</p>
        </div>
      </Link>
    </motion.div>
  );
}

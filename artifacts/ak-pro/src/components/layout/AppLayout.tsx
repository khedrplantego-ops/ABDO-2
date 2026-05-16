import { ReactNode } from "react";
import { Navbar } from "./Navbar";

interface AppLayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export function AppLayout({ children, showNav = true }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/30">
      {showNav && <Navbar />}
      <main className={`flex-1 flex flex-col relative ${showNav ? "mt-16" : ""}`}>
        {/* Ambient background glows */}
        <div className="fixed top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none z-[-1]" />
        <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[150px] pointer-events-none z-[-1]" />
        
        {/* Grid pattern overlay */}
        <div className="fixed inset-0 pointer-events-none z-[-1] opacity-[0.02]" 
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "40px 40px" }} 
        />
        
        {children}
      </main>
    </div>
  );
}

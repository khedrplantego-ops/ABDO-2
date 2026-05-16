import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Hexagon, Activity, LayoutTemplate, Layers, Settings, Video, FileText, Image as ImageIcon } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();

  const navItems = [
    { name: "AI Tools", href: "/ai-tools", icon: Hexagon },
    { name: "Live Architect", href: "/live-architect", icon: Activity },
    { name: "Image Analyzer", href: "/image-analyzer", icon: ImageIcon },
    { name: "Projects", href: "/projects", icon: LayoutTemplate },
    { name: "Video Studio", href: "/video-studio", icon: Video },
    { name: "Drawings", href: "/drawings", icon: FileText },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 glass-panel border-b-0 border-white/5 h-16 flex items-center px-6">
      <Link href="/" className="flex items-center gap-2 group mr-10">
        <div className="w-8 h-8 rounded border border-primary/50 flex items-center justify-center bg-primary/10 group-hover:bg-primary/20 transition-colors shadow-[0_0_15px_rgba(201,162,39,0.3)]">
          <Layers className="w-5 h-5 text-primary" />
        </div>
        <span className="font-bold tracking-widest text-lg glow-text-primary">
          AK P-PRO<span className="text-primary text-xs align-top">™</span>
        </span>
      </Link>

      <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const active = location.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-300",
                active 
                  ? "bg-primary/10 text-primary border border-primary/30 shadow-[0_0_10px_rgba(201,162,39,0.2)]" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-4 h-4", active ? "text-primary glow-text-primary" : "")} />
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="ml-4 flex items-center gap-2">
        <Link href="/settings" className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors">
          <Settings className="w-5 h-5" />
        </Link>
      </div>
    </nav>
  );
}

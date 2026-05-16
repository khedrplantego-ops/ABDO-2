import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Activity, LayoutTemplate, Layers, Settings, Video, FileText, Image as ImageIcon, Hexagon } from "lucide-react";

const NAV_ITEMS = [
  { name: "AI Tools",       href: "/ai-tools",       icon: Hexagon },
  { name: "Live Architect", href: "/live-architect",  icon: Activity },
  { name: "Image Analyzer", href: "/image-analyzer",  icon: ImageIcon },
  { name: "Projects",       href: "/projects",        icon: LayoutTemplate },
  { name: "Video Studio",   href: "/video-studio",    icon: Video },
  { name: "Drawings",       href: "/drawings",        icon: FileText },
];

export function Navbar() {
  const [location] = useLocation();

  return (
    <nav
      className="fixed top-0 left-0 w-full z-50 glass-panel"
      style={{
        height: "var(--navbar-h)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        paddingLeft: "var(--container-px)",
        paddingRight: "var(--container-px)",
      }}
    >
      {/* Logo */}
      <Link
        href="/"
        style={{ display: "flex", alignItems: "center", gap: "10px", marginRight: "40px", flexShrink: 0 }}
        className="group"
      >
        <div
          className="icon-box icon-box-sm icon-box-glow"
          style={{ boxShadow: "0 0 18px rgba(201,162,39,0.35)" }}
        >
          <Layers style={{ width: 16, height: 16, color: "hsl(var(--primary))" }} />
        </div>
        <span
          className="glow-text-primary"
          style={{ fontWeight: 700, letterSpacing: "0.12em", fontSize: "15px", color: "hsl(var(--foreground))" }}
        >
          AK P-PRO<span style={{ color: "hsl(var(--primary))", fontSize: "10px", verticalAlign: "super" }}>™</span>
        </span>
      </Link>

      {/* Nav links */}
      <div className="flex-1 flex items-center gap-1 overflow-x-auto no-scrollbar">
        {NAV_ITEMS.map(({ name, href, icon: Icon }) => {
          const active = location.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                height: "36px",
                padding: "0 14px",
                borderRadius: "10px",
                fontSize: "var(--text-small)",
                fontWeight: 500,
                transition: "all var(--dur-fast) var(--ease)",
                border: active ? "1px solid rgba(201,162,39,0.3)" : "1px solid transparent",
                background: active ? "rgba(201,162,39,0.08)" : "transparent",
                color: active ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))",
                boxShadow: active ? "0 0 12px rgba(201,162,39,0.15)" : "none",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
              className={cn(!active && "hover:!text-foreground hover:!bg-white/5")}
            >
              <Icon
                style={{
                  width: 16,
                  height: 16,
                  color: active ? "hsl(var(--primary))" : "currentColor",
                  flexShrink: 0,
                }}
              />
              {name}
            </Link>
          );
        })}
      </div>

      {/* Settings */}
      <div style={{ marginLeft: "16px", flexShrink: 0 }}>
        <Link
          href="/settings"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            color: "hsl(var(--muted-foreground))",
            transition: "all var(--dur-fast) var(--ease)",
            border: "1px solid transparent",
          }}
          className={cn(
            location.startsWith("/settings") && "!border-primary/30 !bg-primary/10 !text-primary",
            "hover:!text-foreground hover:!bg-white/5"
          )}
        >
          <Settings style={{ width: 16, height: 16 }} />
        </Link>
      </div>
    </nav>
  );
}

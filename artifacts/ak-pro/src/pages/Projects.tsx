import { AppLayout } from "@/components/layout/AppLayout";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, LayoutTemplate, BarChart3, Image, Video, FileText, Clock, TrendingUp, Loader2 } from "lucide-react";
import { useState } from "react";
import {
  useListProjects,
  useGetProjectStats,
  useCreateProject,
  useDeleteProject,
  getListProjectsQueryKey,
  getGetProjectStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

const TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  design: { icon: Image, color: "text-primary border-primary/30 bg-primary/10", label: "Design" },
  analysis: { icon: BarChart3, color: "text-cyan-400 border-cyan-400/30 bg-cyan-400/10", label: "Analysis" },
  video: { icon: Video, color: "text-purple-400 border-purple-400/30 bg-purple-400/10", label: "Video" },
  drawing: { icon: FileText, color: "text-blue-400 border-blue-400/30 bg-blue-400/10", label: "Drawing" },
};

export default function Projects() {
  const queryClient = useQueryClient();
  const { data: projects, isLoading } = useListProjects();
  const { data: stats } = useGetProjectStats();
  const createProject = useCreateProject();
  const deleteProject = useDeleteProject();
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("design");

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await createProject.mutateAsync({ data: { name: newName, type: newType } });
    setNewName("");
    setShowCreate(false);
    queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetProjectStatsQueryKey() });
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteProject.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetProjectStatsQueryKey() });
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center shadow-[0_0_15px_rgba(201,162,39,0.2)]">
                <LayoutTemplate className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">Projects</h1>
            </div>
            <p className="text-muted-foreground text-sm ml-13">Manage and track all your architectural projects</p>
          </div>
          <button
            data-testid="button-new-project"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-background text-sm font-bold hover:bg-primary/80 transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)] hover:shadow-[0_0_30px_rgba(201,162,39,0.5)]"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </motion.div>

        {/* Stats Bar */}
        {stats && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {[
              { label: "Total Projects", value: stats.totalProjects, icon: LayoutTemplate, color: "text-primary" },
              { label: "Sessions", value: stats.totalConversations, icon: TrendingUp, color: "text-cyan-400" },
              { label: "Design", value: stats.designProjects, icon: Image, color: "text-primary" },
              { label: "Analysis", value: stats.analysisProjects, icon: BarChart3, color: "text-cyan-400" },
              { label: "Video", value: stats.videoProjects, icon: Video, color: "text-purple-400" },
            ].map((stat) => (
              <div key={stat.label} className="glass-panel rounded-xl p-4 border border-white/5" data-testid={`stat-${stat.label.toLowerCase().replace(" ", "-")}`}>
                <div className="flex items-center gap-2 mb-2">
                  <stat.icon className={cn("w-4 h-4", stat.color)} />
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
                <p className={cn("text-2xl font-bold", stat.color)}>{stat.value}</p>
              </div>
            ))}
          </motion.div>
        )}

        {/* Projects Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence>
              {projects.map((project, i) => {
                const config = TYPE_CONFIG[project.type] ?? TYPE_CONFIG.design;
                const Icon = config.icon;
                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05 }}
                    data-testid={`card-project-${project.id}`}
                    className="glass-panel rounded-2xl border border-white/5 overflow-hidden group hover:border-primary/20 transition-all duration-300 cursor-pointer"
                  >
                    {/* Thumbnail or Placeholder */}
                    <div className="h-36 bg-gradient-to-br from-white/3 to-transparent relative overflow-hidden">
                      {project.thumbnailUrl ? (
                        <img src={project.thumbnailUrl} alt={project.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Icon className="w-16 h-16 text-white/5" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />

                      {/* Type badge */}
                      <div className={cn("absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5", config.color)}>
                        <Icon className="w-3 h-3" />
                        {config.label}
                      </div>

                      {/* Delete button */}
                      <button
                        data-testid={`button-delete-project-${project.id}`}
                        onClick={(e) => handleDelete(project.id, e)}
                        className="absolute top-3 right-3 p-1.5 rounded-lg bg-background/80 border border-white/10 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors" data-testid={`text-project-name-${project.id}`}>
                        {project.name}
                      </h3>
                      {project.description && (
                        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{project.description}</p>
                      )}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(project.createdAt).toLocaleDateString()}
                        <span className={cn("ml-auto px-2 py-0.5 rounded-full text-xs border", 
                          project.status === "active" ? "border-green-400/30 text-green-400 bg-green-400/10" : "border-white/10 text-muted-foreground"
                        )}>
                          {project.status}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-24">
            <LayoutTemplate className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No projects yet</h3>
            <p className="text-muted-foreground text-sm mb-6">Create your first architectural project to get started</p>
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary/10 border border-primary/30 text-primary text-sm font-medium hover:bg-primary/20 transition-all"
            >
              <Plus className="w-4 h-4" /> Create Project
            </button>
          </div>
        )}

        {/* Create Project Modal */}
        <AnimatePresence>
          {showCreate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-xl"
              onClick={() => setShowCreate(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-panel rounded-2xl border border-white/10 p-8 w-full max-w-md shadow-2xl"
              >
                <h2 className="text-xl font-bold text-foreground mb-6">New Project</h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-widest block mb-2">Project Name</label>
                    <input
                      data-testid="input-project-name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Al-Madinah Tower Facade"
                      className="w-full bg-transparent border border-white/10 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
                      onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground uppercase tracking-widest block mb-2">Project Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(TYPE_CONFIG).map(([type, config]) => (
                        <button
                          key={type}
                          data-testid={`type-${type}`}
                          onClick={() => setNewType(type)}
                          className={cn(
                            "flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all",
                            newType === type
                              ? "border-primary/50 bg-primary/10 text-primary shadow-[0_0_10px_rgba(201,162,39,0.2)]"
                              : "border-white/5 text-muted-foreground hover:text-foreground hover:bg-white/3"
                          )}
                        >
                          <config.icon className="w-4 h-4" />
                          {config.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowCreate(false)}
                    className="flex-1 py-2.5 rounded-xl border border-white/10 text-muted-foreground text-sm hover:text-foreground hover:bg-white/3 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    data-testid="button-confirm-create-project"
                    onClick={handleCreate}
                    disabled={!newName.trim() || createProject.isPending}
                    className="flex-1 py-2.5 rounded-xl bg-primary text-background text-sm font-bold disabled:opacity-40 transition-all shadow-[0_0_20px_rgba(201,162,39,0.3)]"
                  >
                    {createProject.isPending ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Create Project"}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}

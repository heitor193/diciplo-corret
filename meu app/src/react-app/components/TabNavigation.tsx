import { useLocation, useNavigate } from "react-router";
import { Home, ListTodo, FolderKanban, BarChart3, User } from "lucide-react";

export default function TabNavigation() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { path: "/", icon: Home, label: "Hoje" },
    { path: "/tasks", icon: ListTodo, label: "Tarefas" },
    { path: "/categories", icon: FolderKanban, label: "Categorias" },
    { path: "/stats", icon: BarChart3, label: "Stats" },
    { path: "/profile", icon: User, label: "Perfil" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-warm-white/95 backdrop-blur-xl border-t border-peach-light/40 safe-area-bottom">
      <div className="container mx-auto px-2">
        <div className="flex items-center justify-around h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = location.pathname === tab.path;

            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={`flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-all ${
                  isActive
                    ? "text-peach scale-105"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform`} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`text-xs font-medium ${isActive ? 'font-semibold' : ''}`}>{tab.label}</span>
                {isActive && (
                  <div className="absolute bottom-0 h-1 w-10 bg-gradient-to-r from-peach-light to-pink-soft rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

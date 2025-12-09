import { Moon, Sun, Sparkles } from "lucide-react";

interface HeaderProps {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function Header({ isDarkMode, onToggleDarkMode }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-cream-light/90 backdrop-blur-xl border-b border-peach-light/30">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-peach-light to-pink-soft flex items-center justify-center shadow-soft">
            <Sparkles className="w-5 h-5 text-text-primary" />
          </div>
          <h1 className="text-xl font-bold text-text-primary">
            Disciplo
          </h1>
        </div>

        <button
          onClick={onToggleDarkMode}
          className="p-2 rounded-xl hover:bg-warm-gray/50 transition-colors"
          aria-label="Toggle dark mode"
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-text-secondary" />
          ) : (
            <Moon className="w-5 h-5 text-text-secondary" />
          )}
        </button>
      </div>
    </header>
  );
}

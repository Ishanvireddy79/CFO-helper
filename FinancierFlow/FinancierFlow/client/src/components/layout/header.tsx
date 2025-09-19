import { useState } from "react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onQuickAdd: () => void;
}

export default function Header({ onQuickAdd }: HeaderProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your financial overview.</p>
        </div>
        <div className="flex items-center gap-4">
          {/* Quick Add Transaction */}
          <Button 
            onClick={onQuickAdd}
            className="flex items-center gap-2"
            data-testid="button-quick-add"
          >
            <i className="fas fa-plus w-4"></i>
            Quick Add
          </Button>
          
          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            data-testid="button-notifications"
          >
            <i className="fas fa-bell w-5"></i>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full text-xs"></span>
          </Button>
          
          {/* Dark Mode Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            data-testid="button-dark-mode"
          >
            <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} w-5`}></i>
          </Button>
        </div>
      </div>
    </header>
  );
}

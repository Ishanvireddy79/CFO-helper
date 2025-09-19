import { useAuth } from "@/hooks/use-auth";

interface SidebarProps {
  onNavigate: (view: string) => void;
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  const { user, logoutMutation } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-chart-line text-primary-foreground text-sm"></i>
          </div>
          <span className="font-bold text-lg">Finance Builder</span>
        </div>
      </div>
      
      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          <li>
            <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-md bg-primary text-primary-foreground font-medium" data-testid="nav-dashboard">
              <i className="fas fa-home w-4"></i>
              Dashboard
            </a>
          </li>
          <li>
            <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" data-testid="nav-transactions">
              <i className="fas fa-exchange-alt w-4"></i>
              Transactions
            </a>
          </li>
          <li>
            <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" data-testid="nav-categories">
              <i className="fas fa-tags w-4"></i>
              Categories
            </a>
          </li>
          <li>
            <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" data-testid="nav-reports">
              <i className="fas fa-chart-bar w-4"></i>
              Reports
            </a>
          </li>
          <li>
            <a href="#" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors" data-testid="nav-budget">
              <i className="fas fa-piggy-bank w-4"></i>
              Budget
            </a>
          </li>
          <li>
            <button 
              onClick={() => onNavigate("aiAssistant")}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
              data-testid="nav-ai-assistant"
            >
              <i className="fas fa-robot w-4"></i>
              AI Assistant
            </button>
          </li>
        </ul>
        
        <div className="mt-8">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Tools</h3>
          <ul className="space-y-2">
            <li>
              <button 
                onClick={() => onNavigate("receiptScanner")}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                data-testid="nav-receipt-scanner"
              >
                <i className="fas fa-camera w-4"></i>
                Receipt Scanner
              </button>
            </li>
            <li>
              <button 
                onClick={() => onNavigate("voiceInput")}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                data-testid="nav-voice-input"
              >
                <i className="fas fa-microphone w-4"></i>
                Voice Entry
              </button>
            </li>
          </ul>
        </div>
      </nav>
      
      {/* User Profile Section */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <i className="fas fa-user text-muted-foreground text-sm"></i>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate" data-testid="text-user-name">
              {user?.firstName && user?.lastName 
                ? `${user.firstName} ${user.lastName}` 
                : user?.username || "User"}
            </p>
            <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
              {user?.email || ""}
            </p>
          </div>
        </div>
        <div className="space-y-1">
          <button 
            onClick={() => onNavigate("settings")}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
            data-testid="nav-settings"
          >
            <i className="fas fa-cog w-3"></i>
            Settings
          </button>
          <button 
            onClick={() => onNavigate("help")}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
            data-testid="nav-help"
          >
            <i className="fas fa-question-circle w-3"></i>
            Help Center
          </button>
          <button 
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt w-3"></i>
            {logoutMutation.isPending ? "Logging out..." : "Log Out"}
          </button>
        </div>
      </div>
    </aside>
  );
}

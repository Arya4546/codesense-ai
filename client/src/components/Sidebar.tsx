import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { 
  FaGithub, 
  FaCode, 
  FaChartLine, 
  FaGear, 
  FaRightFromBracket,
  FaChevronRight,
  FaPlus,
  FaTerminal,
  FaCreditCard
} from 'react-icons/fa6';
import { cn } from '../lib/utils';
import { Logo } from './Logo';

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Repositories', icon: FaCode, path: '/repositories' },
    { name: 'Analytics', icon: FaChartLine, path: '/analytics' },
    { name: 'Billing', icon: FaCreditCard, path: '/billing' },
    { name: 'Terminal', icon: FaTerminal, path: '/terminal' },
    { name: 'Settings', icon: FaGear, path: '/settings' },
  ];

  return (
    <aside className="w-64 h-full bg-background border-r border-border/50 flex flex-col">
      <div className="p-6 border-b border-border/10 flex items-center justify-between h-16 shrink-0">
        <Logo />
        <button 
          onClick={onClose}
          className="md:hidden p-2 -mr-2 text-muted-foreground hover:text-foreground"
        >
          <FaChevronRight className="h-4 w-4 rotate-180" />
        </button>
      </div>

      <div className="p-4">
        <button 
          onClick={() => navigate('/repositories?sync=true')}
          className="w-full flex items-center justify-between text-left text-xs font-bold uppercase tracking-widest bg-primary text-primary-foreground px-4 py-3 hover:opacity-90 transition-all rounded-none"
        >
          <span className="flex items-center gap-2">
            <FaPlus className="h-3 w-3" /> Connect Repo
          </span>
          <FaChevronRight className="h-2.5 w-2.5 opacity-50" />
        </button>
      </div>

      <nav className="flex-1 px-4 py-6 overflow-y-auto space-y-1">
        <p className="px-4 mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">Core Platform</p>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all group rounded-none",
              isActive 
                ? "bg-muted text-foreground" 
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            <item.icon className={cn(
              "h-4 w-4 transition-colors",
              "group-hover:text-primary"
            )} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto p-4 border-t border-border/10 space-y-2">
        {!user?.githubId && (
          <div className="bg-muted/30 p-4 border border-border/40 mb-4 transition-all hover:border-primary/40 group">
             <div className="flex items-center gap-3 mb-2">
               <FaGithub className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
               <span className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground">GitHub Identity</span>
             </div>
             <p className="text-[10px] text-muted-foreground/60 leading-normal mb-3">Sync your projects and collaborate with AI.</p>
             <button 
                onClick={() => navigate('/repositories')}
                className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline"
             >
               Link Account
             </button>
          </div>
        )}

        <div className="flex items-center gap-3 px-4 py-3 border border-transparent">
          <div className="h-8 w-8 bg-muted flex items-center justify-center border border-border font-bold">
             {user?.name?.[0] || 'U'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-bold truncate">{user?.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>

        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-destructive transition-colors group"
        >
          <FaRightFromBracket className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

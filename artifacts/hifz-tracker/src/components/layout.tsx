import { Link, useLocation } from "wouter";
import { BookOpen, LayoutDashboard, Brain, History } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/track", label: "Track Progress", icon: BookOpen },
    { path: "/review", label: "Daily Review", icon: Brain },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-xl">
            <BookOpen className="w-6 h-6 text-primary" />
          </div>
          <span className="font-serif font-semibold text-xl tracking-tight text-foreground">HifzTracker</span>
        </div>
        
        <nav className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            return (
              <Link 
                key={item.path} 
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 shrink-0 md:shrink ${
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-sm font-medium" 
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-primary-foreground" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-12 overflow-y-auto w-full max-w-6xl mx-auto">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-forwards h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { FaBarsStaggered } from 'react-icons/fa6';
import { cn } from '../lib/utils';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex overflow-hidden">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Positioned relatively in flex on large screens, absolute on small */}
      <div className={cn(
        "fixed md:relative z-50 h-full transition-transform duration-300 ease-in-out shrink-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <Sidebar onClose={() => setIsSidebarOpen(false)} />
      </div>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between px-6 border-b border-border/10 h-16 shrink-0 bg-background/50 backdrop-blur-md">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 hover:bg-muted/50 transition-colors"
          >
            <FaBarsStaggered className="h-5 w-5" />
          </button>
          <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">CodeSense</span>
          <div className="w-9" /> {/* Spacer */}
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-8 md:px-12 md:py-16 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

'use client';

import React from 'react';
import { useApp } from '@/lib/store';
import { Layout, Blocks, Cpu, Database, FolderOpen, Play, Settings, Sparkles } from 'lucide-react';

export const WorkspaceSidebar: React.FC = () => {
  const { activeWorkspaceTab, setActiveWorkspaceTab, projectBrain } = useApp();

  const menuItems = [
    { id: 'pages', label: 'Pages', icon: Layout },
    { id: 'components', label: 'Canvas', icon: Blocks },
    { id: 'backend', label: 'Backend', icon: Cpu },
    { id: 'database', label: 'Database', icon: Database },
    { id: 'assets', label: 'Assets', icon: FolderOpen },
    { id: 'deploy', label: 'Deploy', icon: Play },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <aside className="w-64 border-r border-zinc-900 bg-zinc-950/80 flex flex-col h-full shrink-0">
      {/* Brand logo */}
      <div className="h-14 px-4 flex items-center gap-2 border-b border-zinc-900 bg-zinc-900/10">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
        <div>
          <h1 className="text-xs font-bold tracking-tight text-white">{projectBrain.metadata.name}</h1>
          <span className="text-[9px] text-purple-400 font-mono tracking-widest uppercase">Workspace</span>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeWorkspaceTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveWorkspaceTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-purple-600/10 border border-purple-500/20 text-white shadow-sm shadow-purple-500/5'
                  : 'text-zinc-400 hover:text-zinc-200 border border-transparent hover:bg-zinc-900/50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-zinc-500'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-zinc-900 bg-zinc-900/5 flex flex-col gap-1 text-[10px] text-zinc-500">
        <div className="flex justify-between">
          <span>Engine version:</span>
          <span className="font-mono text-zinc-400">v1.2.0</span>
        </div>
        <div className="flex justify-between">
          <span>DB Status:</span>
          <span className="text-emerald-500 font-medium">Online</span>
        </div>
      </div>
    </aside>
  );
};

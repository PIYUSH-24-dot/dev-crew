'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/store';
import { Terminal, FileText, Cpu, Trash2, ArrowRight } from 'lucide-react';
import { AgentType } from '../../../shared/src/types';

export const WorkspaceConsole: React.FC = () => {
  const { agentLogs, clearAgentLogs, addAgentLog } = useApp();
  const [activeConsoleTab, setActiveConsoleTab] = useState<'terminal' | 'logs' | 'agents'>('terminal');
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    'Initializing local compilation container...',
    'Docker connection established: postgresql container running on port 5432',
    'NextJS development server listening on http://localhost:3000',
    'NestJS API server listening on http://localhost:8000',
    'Workspace ready for layout manipulations.'
  ]);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll console
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agentLogs, terminalLogs, activeConsoleTab]);

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const cmd = terminalInput.trim();
    setTerminalLogs(prev => [...prev, `$ ${cmd}`]);
    setTerminalInput('');

    // Mock command executions
    setTimeout(() => {
      if (cmd.toLowerCase().startsWith('npm run')) {
        setTerminalLogs(prev => [...prev, 'Building package workspaces...', 'Compilation success: 0 warnings, 0 errors.']);
      } else if (cmd.toLowerCase().includes('prisma')) {
        setTerminalLogs(prev => [...prev, 'Running database migrations...', 'Prisma Client updated. Sync completed.']);
      } else if (cmd.toLowerCase().includes('git')) {
        setTerminalLogs(prev => [...prev, 'Initial commit created successfully. HEAD is at v1.0.0']);
      } else {
        setTerminalLogs(prev => [...prev, `Command "${cmd}" executed successfully.`]);
      }
    }, 500);
  };

  const getAgentLabel = (agent: AgentType) => {
    return agent.replace('-', ' ').toUpperCase();
  };

  const getAgentColor = (agent: AgentType) => {
    switch (agent) {
      case 'product-manager': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'architect': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      case 'frontend': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'backend': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'database': return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
      case 'security': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'qa': return 'text-pink-400 bg-pink-500/10 border-pink-500/20';
      case 'devops': return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    }
  };

  return (
    <div className="h-64 border-t border-zinc-900 bg-zinc-950/90 flex flex-col overflow-hidden shrink-0">
      {/* Console Tab Bar */}
      <div className="h-10 border-b border-zinc-900 px-4 flex items-center justify-between bg-zinc-900/20 shrink-0">
        <div className="flex gap-2 text-xs">
          <button
            onClick={() => setActiveConsoleTab('terminal')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
              activeConsoleTab === 'terminal' ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Terminal
          </button>
          <button
            onClick={() => setActiveConsoleTab('logs')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all ${
              activeConsoleTab === 'logs' ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Build Logs
          </button>
          <button
            onClick={() => setActiveConsoleTab('agents')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all relative ${
              activeConsoleTab === 'agents' ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            AI Agent Activity
            {agentLogs.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-purple-600 text-[8px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                {agentLogs.length}
              </span>
            )}
          </button>
        </div>

        <button
          onClick={() => {
            if (activeConsoleTab === 'terminal') setTerminalLogs([]);
            else clearAgentLogs();
          }}
          className="text-zinc-500 hover:text-red-400 p-1.5 rounded-lg transition-colors"
          title="Clear console"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Console Display */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] leading-relaxed space-y-1.5 bg-zinc-950 text-zinc-300 select-text">
        {activeConsoleTab === 'terminal' && (
          <div className="space-y-1">
            {terminalLogs.map((log, idx) => (
              <div key={idx} className="whitespace-pre-wrap">
                {log.startsWith('$ ') ? (
                  <span className="text-purple-400 font-semibold">{log}</span>
                ) : (
                  <span>{log}</span>
                )}
              </div>
            ))}
            <div ref={consoleEndRef} />
          </div>
        )}

        {activeConsoleTab === 'logs' && (
          <div className="space-y-1 text-zinc-400">
            <div>[System Compiler] Starting local web bundle compile...</div>
            <div>[System Compiler] NextJS App router layout verified successfully.</div>
            <div>[System Compiler] Tailwind compiler output generated: globals.css (4.8kb)</div>
            <div>[System Compiler] Prisma physical mapping verify: successfully loaded User model schema.</div>
            <div className="text-emerald-500 font-semibold">[System Compiler] Local development servers up-to-date. Hot-reload ready.</div>
            <div ref={consoleEndRef} />
          </div>
        )}

        {activeConsoleTab === 'agents' && (
          <div className="space-y-2">
            {agentLogs.length === 0 ? (
              <div className="text-zinc-600 italic">No agent log streams generated yet. Perform visual edits or assistant chats to trigger agent loops.</div>
            ) : (
              agentLogs.map((log) => (
                <div key={log.id} className="flex gap-2 items-start text-zinc-300">
                  <span className="text-zinc-600 select-none">[{log.timestamp}]</span>
                  <span className={`px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-semibold border shrink-0 ${getAgentColor(log.agent)}`}>
                    {getAgentLabel(log.agent)}
                  </span>
                  <span>{log.message}</span>
                </div>
              ))
            )}
            <div ref={consoleEndRef} />
          </div>
        )}
      </div>

      {/* Terminal Input Box */}
      {activeConsoleTab === 'terminal' && (
        <form onSubmit={handleTerminalSubmit} className="h-9 border-t border-zinc-900 flex items-center bg-zinc-950 px-3 shrink-0">
          <span className="text-purple-400 font-bold mr-2 shrink-0">$</span>
          <input
            type="text"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            placeholder="Run terminal command (e.g. npm run build, prisma studio, git log)..."
            className="flex-1 bg-transparent border-0 text-[11px] font-mono text-white placeholder-zinc-600 focus:ring-0 focus:outline-none"
          />
          <button type="submit" className="text-zinc-500 hover:text-white transition-colors">
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  );
};

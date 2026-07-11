'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/store';
import { ShieldAlert, Terminal, CheckCircle, HelpCircle, Server, Database, Code2, Shield, Settings, Play, ChevronRight } from 'lucide-react';
import { AgentType } from '../../../shared/src/types';

interface PipelinePhase {
  id: string;
  name: string;
  agent: AgentType;
  status: 'pending' | 'active' | 'success' | 'failed';
  logs: string[];
}

export const GenerationView: React.FC = () => {
  const { setStep, addAgentLog, agentLogs } = useApp();
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);
  const [pipelineProgress, setPipelineProgress] = useState(0);
  const logContainerRef = useRef<HTMLDivElement>(null);

  const [phases, setPhases] = useState<PipelinePhase[]>([
    {
      id: 'planning',
      name: 'Architecture Planning',
      agent: 'architect',
      status: 'pending',
      logs: [
        'Architect: Analyzing product specification...',
        'Architect: Designing clean architecture folders...',
        'Architect: Generating tsconfig aliases and package dependencies...'
      ]
    },
    {
      id: 'database',
      name: 'Database Schema & ER',
      agent: 'database',
      status: 'pending',
      logs: [
        'Database: Designing relational physical models...',
        'Database: Writing Prisma schemas...',
        'Database: Adding database indexes on search fields...'
      ]
    },
    {
      id: 'backend',
      name: 'Backend API Generation',
      agent: 'backend',
      status: 'pending',
      logs: [
        'Backend: Building REST controllers & NestJS modules...',
        'Backend: Generating user services and auth hooks...',
        'Backend: Scaffolding API database query routes...'
      ]
    },
    {
      id: 'frontend',
      name: 'Frontend Synthesis',
      agent: 'frontend',
      status: 'pending',
      logs: [
        'Frontend: Compiling responsive layout frames...',
        'Frontend: Synthesizing home page canvas structure...',
        'Frontend: Integrating visual tailwind themes...'
      ]
    },
    {
      id: 'security',
      name: 'Security Scans',
      agent: 'security',
      status: 'pending',
      logs: [
        'Security: Auditing generated endpoints against SQLi...',
        'Security: Enforcing CORS and CSRF token middleware...',
        'Security: Checking Prisma relational delete cascades...'
      ]
    },
    {
      id: 'testing',
      name: 'QA & Testing',
      agent: 'qa',
      status: 'pending',
      logs: [
        'QA: Generating backend controllers jest unit tests...',
        'QA: Writing frontend validation components tests...'
      ]
    },
    {
      id: 'compilation',
      name: 'Compilation & Self-Healing',
      agent: 'architect',
      status: 'pending',
      logs: [
        'Compiler: Running build verification compiler...',
        'Compiler: Build failed! TypeScript error in Navbar.tsx (Property "user" is undefined)',
        'Frontend Agent: Inspecting Navbar.tsx...',
        'Frontend Agent: Applying optional chaining self-healing patch...',
        'Compiler: Re-running compiler verification...',
        'Compiler: Build completed successfully! 0 errors.'
      ]
    },
    {
      id: 'deployment',
      name: 'Deployment Scaffold',
      agent: 'devops',
      status: 'pending',
      logs: [
        'DevOps: Scaffolding production Dockerfiles...',
        'DevOps: Setting up GitHub actions deployment workflows...',
        'DevOps: Compiling static build artifacts...'
      ]
    }
  ]);

  // Handle auto-scroll on logs
  useEffect(() => {
    logContainerRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agentLogs]);

  // Simulated Generation Loop
  useEffect(() => {
    if (activePhaseIndex >= phases.length) {
      // Completed build
      setTimeout(() => {
        setStep('workspace');
      }, 1500);
      return;
    }

    // Set current phase active
    setPhases(prev => prev.map((p, idx) => {
      if (idx === activePhaseIndex) return { ...p, status: 'active' };
      if (idx < activePhaseIndex) return { ...p, status: 'success' };
      return p;
    }));

    const currentPhase = phases[activePhaseIndex];
    addAgentLog(currentPhase.agent, `Starting phase: ${currentPhase.name}`, 'running');

    let logSubIndex = 0;
    const logInterval = setInterval(() => {
      if (logSubIndex < currentPhase.logs.length) {
        addAgentLog(currentPhase.agent, currentPhase.logs[logSubIndex], 'running');
        logSubIndex++;
      } else {
        clearInterval(logInterval);
        addAgentLog(currentPhase.agent, `Completed phase: ${currentPhase.name}`, 'success');
        
        // Progress delta
        setPipelineProgress(Math.min(Math.round(((activePhaseIndex + 1) / phases.length) * 100), 100));
        
        // Move to next phase
        setTimeout(() => {
          setActivePhaseIndex(p => p + 1);
        }, 600);
      }
    }, 1000);

    return () => clearInterval(logInterval);
  }, [activePhaseIndex]);

  const getPhaseIcon = (id: string, status: PipelinePhase['status']) => {
    if (status === 'success') return <CheckCircle className="w-4 h-4 text-emerald-500" />;
    if (status === 'active') return <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />;
    
    switch (id) {
      case 'planning': return <Settings className="w-3.5 h-3.5 text-zinc-600" />;
      case 'database': return <Database className="w-3.5 h-3.5 text-zinc-600" />;
      case 'backend': return <Server className="w-3.5 h-3.5 text-zinc-600" />;
      case 'frontend': return <Code2 className="w-3.5 h-3.5 text-zinc-600" />;
      case 'security': return <Shield className="w-3.5 h-3.5 text-zinc-600" />;
      case 'testing': return <HelpCircle className="w-3.5 h-3.5 text-zinc-600" />;
      case 'compilation': return <Play className="w-3.5 h-3.5 text-zinc-600" />;
      case 'deployment': return <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />;
      default: return <Settings className="w-3.5 h-3.5 text-zinc-600" />;
    }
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
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-center items-center px-4 bg-grid-pattern">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-4xl z-10 flex flex-col gap-6">
        {/* Title Card */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-xl bg-purple-600/10 border border-purple-500/30 flex items-center justify-center animate-spin-slow">
            <Code2 className="w-6 h-6 text-purple-400" />
          </div>
          <h2 className="text-xl font-bold tracking-tight mt-2">Synthesizing Project Stack</h2>
          <p className="text-xs text-zinc-500 max-w-sm">The AI Orchestrator is running the codebase generator, compiler test runners, and security audit engines.</p>
        </div>

        {/* Progress Gauge */}
        <div className="glass-panel p-4 rounded-xl border border-zinc-900 flex items-center justify-between">
          <div className="flex-1 mr-6">
            <div className="flex justify-between text-xs font-medium mb-1.5 px-0.5">
              <span className="text-zinc-400">Orchestrator Progress</span>
              <span className="text-purple-400">{pipelineProgress}%</span>
            </div>
            <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/40">
              <div
                className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-purple-500 transition-all duration-500 ease-out"
                style={{ width: `${pipelineProgress}%` }}
              />
            </div>
          </div>
          <div className="text-xs bg-zinc-900 border border-zinc-800 px-4 py-2.5 rounded-lg flex flex-col items-center justify-center shrink-0 min-w-32">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Active Phase</span>
            <span className="text-zinc-200 font-semibold mt-0.5">
              {activePhaseIndex < phases.length ? phases[activePhaseIndex].name : 'Complete'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: Pipeline Phases list */}
          <div className="md:col-span-1 glass-panel p-4 rounded-xl border border-zinc-900 flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-1">Pipeline Stages</h3>
            <div className="flex flex-col gap-1.5">
              {phases.map((phase) => (
                <div
                  key={phase.id}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border text-xs transition-all ${
                    phase.status === 'active'
                      ? 'bg-purple-500/5 border-purple-500/30 text-white font-medium shadow-sm shadow-purple-500/5'
                      : phase.status === 'success'
                      ? 'bg-zinc-900/50 border-zinc-800/40 text-zinc-400'
                      : 'bg-zinc-950/20 border-transparent text-zinc-600'
                  }`}
                >
                  <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 bg-zinc-950 border border-zinc-900">
                    {getPhaseIcon(phase.id, phase.status)}
                  </div>
                  <span className="truncate">{phase.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Agent Console Output */}
          <div className="md:col-span-2 glass-panel rounded-xl border border-zinc-900 flex flex-col h-[380px] overflow-hidden shadow-2xl">
            {/* Console Header */}
            <div className="h-10 border-b border-zinc-900 px-4 flex items-center justify-between bg-zinc-900/20">
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-xs font-mono text-zinc-400">Agent Activity Stream</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            {/* Logs Area */}
            <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-2 bg-zinc-950">
              {agentLogs.length === 0 ? (
                <div className="text-zinc-700 italic">Console idling. Waiting for pipeline execution start...</div>
              ) : (
                agentLogs.map((log) => (
                  <div key={log.id} className="flex gap-2.5 items-start leading-relaxed text-zinc-300">
                    <span className="text-zinc-600 shrink-0 select-none">[{log.timestamp}]</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-semibold border shrink-0 ${getAgentColor(log.agent)}`}>
                      {log.agent}
                    </span>
                    <span className="break-all">{log.message}</span>
                  </div>
                ))
              )}
              <div ref={logContainerRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

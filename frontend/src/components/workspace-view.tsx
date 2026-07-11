'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { WorkspaceSidebar } from './workspace-sidebar';
import { WorkspaceConsole } from './workspace-console';
import { WorkspaceRightPanel } from './workspace-right-panel';
import { VisualBuilder } from './visual-builder';
import { BackendBuilder } from './backend-builder';
import { DatabaseBuilder } from './database-builder';
import { Laptop, Tablet, Smartphone, Undo, Redo, GitBranch, Play, Plus, Sparkles, Key, Check, Folder, File, Code, X, Copy } from 'lucide-react';

export const WorkspaceView: React.FC = () => {
  const {
    activeWorkspaceTab,
    previewMode,
    setPreviewMode,
    projectBrain,
    updateBrain,
    undo,
    redo,
    undoStack,
    redoStack,
    restoreVersion,
    buildStatus,
    setBuildStatus,
    buildProgress,
    setBuildProgress,
    addAgentLog
  } = useApp();

  const [showHistory, setShowHistory] = useState(false);
  const [deployUrl, setDeployUrl] = useState<string | null>(null);
  
  // Modal File Viewer State
  const [selectedFile, setSelectedFile] = useState<{ path: string; content: string } | null>(null);

  // Trigger one-click deployment simulation
  const handleDeploy = () => {
    if (buildStatus !== 'idle') return;
    
    setBuildStatus('installing');
    setBuildProgress(10);
    addAgentLog('devops', 'Initializing production build engine...', 'running');
    
    setTimeout(() => {
      setBuildStatus('compiling');
      setBuildProgress(40);
      addAgentLog('devops', 'Bundling Next.js client modules and styles...', 'running');
    }, 1000);

    setTimeout(() => {
      setBuildStatus('testing');
      setBuildProgress(75);
      addAgentLog('qa', 'Executing automated integration suites...', 'running');
    }, 2000);

    setTimeout(() => {
      setBuildStatus('success');
      setBuildProgress(100);
      setDeployUrl(`https://ai-builder-preview-${projectBrain.projectId}.vercel.app`);
      addAgentLog('devops', 'Deployment successful! Published to Vercel hosting edge.', 'success');
      setBuildStatus('idle');
    }, 3200);
  };

  // Group generated files by directories for tree display
  const getFileGroups = () => {
    const groups: Record<string, typeof projectBrain.generatedFiles> = {
      'prisma/': [],
      'frontend/src/app/': [],
      'backend/src/flows/': []
    };

    projectBrain.generatedFiles.forEach(file => {
      if (file.path.startsWith('backend/prisma/')) {
        groups['prisma/'].push(file);
      } else if (file.path.startsWith('frontend/src/app/')) {
        groups['frontend/src/app/'].push(file);
      } else if (file.path.startsWith('backend/src/flows/')) {
        groups['backend/src/flows/'].push(file);
      } else {
        // Fallback catchall
        if (!groups['frontend/src/app/']) groups['frontend/src/app/'] = [];
        groups['frontend/src/app/'].push(file);
      }
    });

    return groups;
  };

  const fileGroups = getFileGroups();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-white font-sans selection:bg-purple-500/30">
      {/* 1. Left Navigation Sidebar */}
      <WorkspaceSidebar />

      {/* 2. Center Panel & Bottom Console */}
      <div className="flex-1 flex flex-col h-full overflow-hidden border-r border-zinc-900">
        {/* Top Control Toolbar */}
        <header className="h-14 border-b border-zinc-900 px-4 flex items-center justify-between bg-zinc-900/10 shrink-0 select-none">
          {/* Active Path & Branch Indicator */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-md text-[10px] text-zinc-400 font-mono">
              <GitBranch className="w-3.5 h-3.5 text-purple-400" />
              main
            </div>
            <span className="text-zinc-600 text-xs">/</span>
            <span className="text-xs text-zinc-300 font-semibold uppercase tracking-wider">
              {activeWorkspaceTab}
            </span>
          </div>

          {/* Size Modes (Canvas tab only) */}
          {activeWorkspaceTab === 'components' && (
            <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-900">
              <button
                onClick={() => setPreviewMode('desktop')}
                className={`p-1.5 rounded transition-all ${
                  previewMode === 'desktop' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
                title="Desktop View"
              >
                <Laptop className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewMode('tablet')}
                className={`p-1.5 rounded transition-all ${
                  previewMode === 'tablet' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
                title="Tablet View"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewMode('mobile')}
                className={`p-1.5 rounded transition-all ${
                  previewMode === 'mobile' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
                title="Mobile View"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Version Snapshots Undo/Redo & History */}
          <div className="flex items-center gap-2">
            <button
              onClick={undo}
              disabled={undoStack.length === 0}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 disabled:opacity-40 text-zinc-400 hover:text-white transition-colors"
              title="Undo edit"
            >
              <Undo className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={redo}
              disabled={redoStack.length === 0}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 disabled:opacity-40 text-zinc-400 hover:text-white transition-colors"
              title="Redo edit"
            >
              <Redo className="w-3.5 h-3.5" />
            </button>
            <div className="relative">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <GitBranch className="w-3.5 h-3.5 text-purple-400" />
                History ({projectBrain.versions.length})
              </button>
              
              {/* Snapshot History dropdown */}
              {showHistory && (
                <div className="absolute right-0 mt-2 w-72 glass-panel border border-zinc-900 rounded-xl shadow-2xl z-50 p-2 text-xs flex flex-col gap-1.5">
                  <div className="font-bold text-[10px] text-zinc-500 uppercase tracking-widest px-2 py-1.5 border-b border-zinc-900 mb-1">
                    Commit Snapshot Logs
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                    {projectBrain.versions.length === 0 ? (
                      <div className="text-zinc-500 px-2 py-4 italic text-center">No snapshot commits. Edit canvas to compile versions.</div>
                    ) : (
                      projectBrain.versions.map((ver) => (
                        <button
                          key={ver.id}
                          onClick={() => { restoreVersion(ver.id); setShowHistory(false); }}
                          className="w-full text-left p-2 hover:bg-zinc-900 rounded-lg flex flex-col gap-0.5 border border-transparent hover:border-zinc-800 transition-all"
                        >
                          <div className="flex justify-between items-center text-[10px] font-bold text-purple-400">
                            <span>{ver.author.toUpperCase()}</span>
                            <span className="text-zinc-500 font-mono font-normal">{ver.timestamp.split(', ')[1] || ver.timestamp}</span>
                          </div>
                          <span className="text-zinc-300 truncate">{ver.commitMessage}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Inner View Editor */}
        <div className="flex-1 flex overflow-hidden bg-zinc-950">
          {activeWorkspaceTab === 'pages' && (
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8 p-6 overflow-y-auto max-w-5xl mx-auto">
              {/* Left Column: File Tree Explorer */}
              <div className="space-y-4">
                <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Folder className="w-4 h-4 text-purple-400 animate-float" />
                  Codebase File Explorer
                </h2>
                <div className="glass-panel p-4 rounded-xl border border-zinc-900 space-y-3 max-h-[420px] overflow-y-auto font-mono text-xs">
                  {Object.entries(fileGroups).map(([folderName, files]) => (
                    <div key={folderName} className="space-y-1">
                      <div className="flex items-center gap-2 text-zinc-400 font-semibold select-none">
                        <Folder className="w-3.5 h-3.5 text-yellow-600/70" />
                        {folderName}
                      </div>
                      <div className="pl-4 flex flex-col gap-1 border-l border-zinc-900">
                        {files.map(file => (
                          <button
                            key={file.path}
                            onClick={() => setSelectedFile(file)}
                            className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-900/50 rounded-lg text-left text-zinc-300 hover:text-white transition-all w-full truncate"
                          >
                            <File className="w-3.5 h-3.5 text-zinc-500" />
                            {file.path.substring(file.path.lastIndexOf('/') + 1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Page Router list */}
              <div className="space-y-4">
                <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Code className="w-4 h-4 text-purple-400" />
                  Active Page Routes
                </h2>
                <div className="flex flex-col gap-2.5 max-h-[420px] overflow-y-auto">
                  {projectBrain.pages.map((p) => (
                    <div key={p.id} className="glass-panel p-4 rounded-xl border border-zinc-900 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-bold text-white font-mono">{p.name}</h4>
                        <span className="text-[10px] text-zinc-500 font-mono">{p.path}</span>
                      </div>
                      <span className="text-[9px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2.5 py-1 rounded-full font-semibold">
                        {p.layout?.length || 0} components
                      </span>
                    </div>
                  ))}
                  
                  <button
                    onClick={() => {
                      updateBrain(prev => {
                        const newPage = {
                          id: 'dashboard_' + Math.random().toString(36).substr(2, 5),
                          name: 'Dashboard Panel',
                          path: '/dashboard',
                          layout: [
                            { id: 'nav_dash', type: 'Navbar' as const, props: { brandName: 'ShopAI Dashboard', links: [], className: 'bg-zinc-900 border-b border-zinc-800 py-4 px-6 text-white w-full' }, actions: [] }
                          ]
                        };
                        return {
                          ...prev,
                          pages: [...prev.pages, newPage]
                        };
                      }, 'Created custom /dashboard page route');
                      addAgentLog('product-manager', 'Scaffolded new page route: /dashboard. AI Assistant chat auto-opened to synthesize template.', 'success');
                    }}
                    className="w-full py-4 border border-dashed border-zinc-900 hover:border-zinc-800 text-zinc-500 hover:text-zinc-300 font-medium rounded-xl text-center text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Create Custom Router Page
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeWorkspaceTab === 'components' && <VisualBuilder />}
          {activeWorkspaceTab === 'backend' && <BackendBuilder />}
          {activeWorkspaceTab === 'database' && <DatabaseBuilder />}

          {activeWorkspaceTab === 'assets' && (
            <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-2xl mx-auto">
              <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Uploaded Assets</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-panel p-4 rounded-xl border border-zinc-900 flex flex-col items-center justify-center text-center gap-2">
                  <span className="text-3xl">🖼️</span>
                  <div className="text-[11px] font-mono text-zinc-300">hero_cover.png</div>
                  <span className="text-[9px] text-zinc-500 font-mono">1.2 MB</span>
                </div>
                <div className="glass-panel p-4 rounded-xl border border-zinc-900 flex flex-col items-center justify-center text-center gap-2">
                  <span className="text-3xl">📁</span>
                  <div className="text-[11px] font-mono text-zinc-300">stripe_webhook_handler.js</div>
                  <span className="text-[9px] text-zinc-500 font-mono">4.1 KB</span>
                </div>
              </div>
            </div>
          )}

          {activeWorkspaceTab === 'deploy' && (
            <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-2xl mx-auto">
              <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Deployment Pipeline</h2>
              
              <div className="glass-panel p-6 rounded-xl border border-zinc-900 space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-white text-sm">One-Click Production Build</h3>
                    <p className="text-xs text-zinc-500 leading-normal mt-1">Triggers DevOps deployment scripts, compiles frontend layouts, runs unit/integration tests, and deploys builds to Vercel/AWS staging environments.</p>
                  </div>
                  <button
                    onClick={handleDeploy}
                    disabled={buildStatus !== 'idle'}
                    className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-purple-600/20 disabled:opacity-40 transition-all shrink-0"
                  >
                    Deploy Stack
                  </button>
                </div>

                {/* Progress loader */}
                {buildProgress > 0 && buildProgress < 100 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                      <span>DevOps Action: {buildStatus.toUpperCase()}</span>
                      <span>{buildProgress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600 transition-all duration-300" style={{ width: `${buildProgress}%` }} />
                    </div>
                  </div>
                )}

                {/* Deployment result URL */}
                {deployUrl && (
                  <div className="bg-emerald-500/5 border border-emerald-500/10 p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Live Staging Preview Link</span>
                      <a
                        href={deployUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-white hover:text-emerald-400 block font-mono mt-1 underline truncate max-w-md"
                      >
                        {deployUrl}
                      </a>
                    </div>
                    <span className="text-emerald-500 text-[10px] font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1 select-none">
                      <Check className="w-3.5 h-3.5" />
                      Active
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeWorkspaceTab === 'settings' && (
            <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-2xl mx-auto">
              <h2 className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Workspace Settings</h2>
              
              {/* Plugin integration card */}
              <div className="glass-panel p-5 rounded-xl border border-zinc-900 space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Plugin Integrations
                </h3>
                <div className="divide-y divide-zinc-900">
                  {projectBrain.plugins.map((plugin) => (
                    <div key={plugin.name} className="py-3.5 flex justify-between items-center first:pt-0 last:pb-0">
                      <div>
                        <h4 className="text-xs font-bold text-white">{plugin.name} API Hook</h4>
                        <p className="text-[10px] text-zinc-500 leading-normal mt-0.5">Integrates payment gateways or authentication databases into custom logic codes.</p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {plugin.enabled && (
                          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-[10px] text-zinc-400 font-mono">
                            <Key className="w-3.5 h-3.5 text-purple-400" />
                            KEY_LOADED
                          </div>
                        )}
                        <button
                          onClick={() => {
                            updateBrain(prev => ({
                              ...prev,
                              plugins: prev.plugins.map(pl => pl.name === plugin.name ? { ...pl, enabled: !pl.enabled } : pl)
                            }), `${plugin.enabled ? 'Disabled' : 'Enabled'} plugin ${plugin.name}`);
                          }}
                          className={`px-4 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                            plugin.enabled
                              ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                          }`}
                        >
                          {plugin.enabled ? 'Deactivate' : 'Configure'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Bottom Terminal Console */}
        <WorkspaceConsole />
      </div>

      {/* 4. Right panel details & Chat */}
      <WorkspaceRightPanel />

      {/* 5. Code Viewer Modal popup */}
      {selectedFile && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-[100] p-6">
          <div className="glass-panel w-full max-w-3xl rounded-2xl border border-zinc-900 shadow-2xl flex flex-col h-[550px] overflow-hidden">
            {/* Modal Header */}
            <div className="h-14 border-b border-zinc-900 px-6 flex items-center justify-between bg-zinc-900/40">
              <div className="flex items-center gap-2">
                <File className="w-4.5 h-4.5 text-purple-400" />
                <span className="text-xs font-mono text-zinc-300 font-semibold">{selectedFile.path}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigator.clipboard.writeText(selectedFile.content)}
                  className="p-1.5 bg-zinc-900 hover:bg-zinc-850 rounded-lg text-zinc-400 hover:text-white transition-colors flex items-center gap-1 text-[10px]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="p-1.5 hover:bg-zinc-900 rounded-lg text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-auto p-6 bg-zinc-950 font-mono text-[11px] text-zinc-300 select-text leading-relaxed tab-size-2">
              <pre className="whitespace-pre">{selectedFile.content}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

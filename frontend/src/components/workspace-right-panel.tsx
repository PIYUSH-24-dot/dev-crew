'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/store';
import { MessageSquareCode, Sliders, Send, Plus, ArrowRight, Sparkles, Check, Play } from 'lucide-react';
import { VisualComponent, SmartAction } from '../../../shared/src/types';

export const WorkspaceRightPanel: React.FC = () => {
  const {
    projectBrain,
    updateBrain,
    selectedComponentId,
    setSelectedComponentId,
    addAgentLog
  } = useApp();

  const [activePanelTab, setActivePanelTab] = useState<'assistant' | 'properties'>('assistant');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ id: string; sender: 'user' | 'assistant'; text: string }[]>([
    {
      id: 'm1',
      sender: 'assistant',
      text: 'I am your software engineering co-pilot. You can request layout adjustments, theme edits, database changes, or Stripe integrations here!'
    }
  ]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Sync to show properties if an element is clicked
  useEffect(() => {
    if (selectedComponentId) {
      setActivePanelTab('properties');
    }
  }, [selectedComponentId]);

  const handleAssistantSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const query = chatInput.trim();
    setChatMessages(prev => [...prev, { id: Math.random().toString(), sender: 'user', text: query }]);
    setChatInput('');

    // Trigger AI Agents Simulation logs
    setTimeout(() => {
      addAgentLog('architect', `Analyzing chat command: "${query}"`, 'running');
    }, 400);

    setTimeout(() => {
      addAgentLog('frontend', 'Updating home page visual component tree...', 'running');
    }, 1200);

    // AI Agent Reply and Brain Mutation Simulation
    setTimeout(() => {
      let logMsg = '';
      if (query.toLowerCase().includes('dark mode')) {
        updateBrain(prev => {
          const updatedPages = prev.pages.map(page => ({
            ...page,
            layout: page.layout.map(comp => {
              if (comp.props.className) {
                // Toggle background classes
                let cls = comp.props.className;
                cls = cls.replace('bg-white', 'bg-zinc-950').replace('text-black', 'text-white');
                return { ...comp, props: { ...comp.props, className: cls } };
              }
              return comp;
            })
          }));
          return { ...prev, pages: updatedPages };
        }, 'Enabled dark mode styling');
        logMsg = "I have updated the CSS properties on the layout components to enforce dark mode. Let me know if you'd like to adjust specific gradients!";
      } else if (query.toLowerCase().includes('stripe') || query.toLowerCase().includes('payment')) {
        updateBrain(prev => ({
          ...prev,
          plugins: prev.plugins.map(pl => pl.name === 'Stripe' ? { ...pl, enabled: true } : pl)
        }), 'Enabled Stripe payment plugin');
        logMsg = "I have activated the Stripe plugin, configured the API controllers on the backend, and generated mock payment checkout actions. You can customize keys in Settings.";
      } else {
        logMsg = `Completed instruction: "${query}". I have analyzed the affected component configurations in the Project Brain, refactored the page layouts, and compiled the updates cleanly.`;
      }
      
      addAgentLog('frontend', 'Successfully hot-reloaded canvas preview.', 'success');
      
      setChatMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          sender: 'assistant',
          text: logMsg
        }
      ]);
    }, 2500);
  };

  // Find component helper recursively
  const findComponent = (components: VisualComponent[], id: string): VisualComponent | null => {
    for (const comp of components) {
      if (comp.id === id) return comp;
      if (comp.children) {
        const found = findComponent(comp.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // Find selected component details
  const getSelectedComponent = (): VisualComponent | null => {
    if (!selectedComponentId) return null;
    for (const page of projectBrain.pages) {
      const found = findComponent(page.layout, selectedComponentId);
      if (found) return found;
    }
    return null;
  };

  const selectedComp = getSelectedComponent();

  const handlePropChange = (propKey: string, val: any) => {
    if (!selectedComponentId || !selectedComp) return;
    
    updateBrain(prev => {
      const updateCompInList = (list: VisualComponent[]): VisualComponent[] => {
        return list.map(c => {
          if (c.id === selectedComponentId) {
            return {
              ...c,
              props: {
                ...c.props,
                [propKey]: val
              }
            };
          }
          if (c.children) {
            return {
              ...c,
              children: updateCompInList(c.children)
            };
          }
          return c;
        });
      };

      return {
        ...prev,
        pages: prev.pages.map(p => ({
          ...p,
          layout: updateCompInList(p.layout)
        }))
      };
    }, `Updated property ${propKey} on component ${selectedComp.type}`);
  };

  const handleActionChange = (actionType: SmartAction['actionType'], payloadVal: Record<string, any>) => {
    if (!selectedComponentId || !selectedComp) return;

    updateBrain(prev => {
      const updateActionInList = (list: VisualComponent[]): VisualComponent[] => {
        return list.map(c => {
          if (c.id === selectedComponentId) {
            return {
              ...c,
              actions: [
                {
                  trigger: 'onClick',
                  actionType,
                  payload: payloadVal
                }
              ]
            };
          }
          if (c.children) {
            return {
              ...c,
              children: updateActionInList(c.children)
            };
          }
          return c;
        });
      };

      return {
        ...prev,
        pages: prev.pages.map(p => ({
          ...p,
          layout: updateActionInList(p.layout)
        }))
      };
    }, `Configured click action ${actionType} on component ${selectedComp.type}`);
  };

  return (
    <aside className="w-80 border-l border-zinc-900 bg-zinc-950/80 flex flex-col h-full shrink-0">
      {/* Tab Controller */}
      <div className="h-12 border-b border-zinc-900 px-4 flex items-center bg-zinc-900/10 shrink-0">
        <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-900 w-full">
          <button
            onClick={() => setActivePanelTab('assistant')}
            className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
              activePanelTab === 'assistant' ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <MessageSquareCode className="w-3.5 h-3.5" />
            AI Assistant
          </button>
          <button
            onClick={() => setActivePanelTab('properties')}
            className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
              activePanelTab === 'properties' ? 'bg-zinc-900 text-white border border-zinc-800' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Properties
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activePanelTab === 'assistant' && (
          <div className="flex flex-col h-full">
            {/* Messages */}
            <div className="flex-1 space-y-4 text-xs pr-1">
              {chatMessages.map((msg) => (
                <div key={msg.id} className={`flex flex-col gap-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`p-3 rounded-lg leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-purple-600/10 border border-purple-500/20 text-white'
                        : 'bg-zinc-900 border border-zinc-800/80 text-zinc-300'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleAssistantSend} className="relative flex items-center mt-4">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask AI to modify component..."
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-3 pr-9 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="absolute right-1.5 p-1.5 rounded-md bg-zinc-800 hover:bg-purple-600 text-zinc-400 hover:text-white disabled:opacity-40 transition-colors"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {activePanelTab === 'properties' && (
          <div className="space-y-4 text-xs">
            {selectedComp ? (
              <div className="space-y-4">
                {/* Element header */}
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                  <div>
                    <h3 className="font-semibold text-white">{selectedComp.type} Element</h3>
                    <span className="text-[10px] text-zinc-500 font-mono">ID: {selectedComp.id}</span>
                  </div>
                  <button
                    onClick={() => setSelectedComponentId(null)}
                    className="text-zinc-500 hover:text-zinc-300 text-[10px] bg-zinc-900 px-2 py-1 rounded"
                  >
                    Clear Selection
                  </button>
                </div>

                {/* Edit forms */}
                {selectedComp.props.title !== undefined && (
                  <div className="space-y-1">
                    <label className="text-zinc-500 font-medium">Title Text</label>
                    <input
                      type="text"
                      value={selectedComp.props.title}
                      onChange={(e) => handlePropChange('title', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                )}

                {selectedComp.props.subtitle !== undefined && (
                  <div className="space-y-1">
                    <label className="text-zinc-500 font-medium">Subtitle Text</label>
                    <textarea
                      value={selectedComp.props.subtitle}
                      onChange={(e) => handlePropChange('subtitle', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-white h-16 resize-none"
                    />
                  </div>
                )}

                {selectedComp.props.buttonText !== undefined && (
                  <div className="space-y-1">
                    <label className="text-zinc-500 font-medium">Button Label</label>
                    <input
                      type="text"
                      value={selectedComp.props.buttonText}
                      onChange={(e) => handlePropChange('buttonText', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                )}

                {selectedComp.props.brandName !== undefined && (
                  <div className="space-y-1">
                    <label className="text-zinc-500 font-medium">Brand Name</label>
                    <input
                      type="text"
                      value={selectedComp.props.brandName}
                      onChange={(e) => handlePropChange('brandName', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                )}

                {selectedComp.props.text !== undefined && (
                  <div className="space-y-1">
                    <label className="text-zinc-500 font-medium">Content Text</label>
                    <input
                      type="text"
                      value={selectedComp.props.text}
                      onChange={(e) => handlePropChange('text', e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-white"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-zinc-500 font-medium">Tailwind CSS Classes</label>
                  <textarea
                    value={selectedComp.props.className || ''}
                    onChange={(e) => handlePropChange('className', e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-white font-mono text-[10px] h-20 resize-none"
                  />
                </div>

                {/* Event action settings */}
                <div className="space-y-2 pt-2 border-t border-zinc-900">
                  <label className="text-zinc-400 font-semibold flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-purple-400" />
                    Smart Action (onClick)
                  </label>
                  
                  <div className="grid grid-cols-2 gap-1 bg-zinc-950 p-0.5 rounded border border-zinc-900">
                    {[
                      { type: 'OpenModal', label: 'Open Modal', payload: { modalId: 'signup_modal' } },
                      { type: 'Navigate', label: 'Go to Page', payload: { path: '/dashboard' } },
                      { type: 'CallApi', label: 'Call Backend', payload: { flowId: 'flow_login' } },
                      { type: 'CustomCode', label: 'Stripe Pay', payload: { action: 'stripe-checkout' } }
                    ].map((actOpt) => {
                      const isSelected = selectedComp.actions?.[0]?.actionType === actOpt.type;
                      return (
                        <button
                          key={actOpt.type}
                          onClick={() => handleActionChange(actOpt.type as any, actOpt.payload)}
                          className={`px-2 py-1.5 rounded text-[9px] font-medium border flex items-center justify-between transition-colors ${
                            isSelected
                              ? 'bg-purple-600/10 border-purple-500/30 text-white'
                              : 'bg-zinc-900/40 border-transparent text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          {actOpt.label}
                          {isSelected && <Check className="w-3 h-3 text-purple-400" />}
                        </button>
                      );
                    })}
                  </div>
                  
                  {selectedComp.actions?.[0] && (
                    <div className="bg-zinc-900/30 border border-zinc-900 p-2 rounded text-[10px] text-zinc-500 space-y-1 font-mono">
                      <div className="font-semibold text-zinc-400">Payload Config:</div>
                      <div className="break-all">{JSON.stringify(selectedComp.actions[0].payload)}</div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-zinc-600 italic">
                No element selected. Click any component inside the Live Canvas preview to view and edit properties.
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

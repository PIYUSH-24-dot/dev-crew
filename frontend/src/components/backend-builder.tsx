'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/lib/store';
import { Play, Plus, Trash2, Cpu, Eye, Activity, Info } from 'lucide-react';
import { FlowNode, FlowEdge } from '../../../shared/src/types';

export const BackendBuilder: React.FC = () => {
  const { projectBrain, setProjectBrain, updateBrain, addAgentLog } = useApp();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeFlowId, setActiveFlowId] = useState<string>(projectBrain.backendFlows[0]?.id || 'flow_login');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedNodeId, setSimulatedNodeId] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const activeFlow = projectBrain.backendFlows.find(f => f.id === activeFlowId) || projectBrain.backendFlows[0];

  const nodeTypes = [
    { type: 'API_Trigger', label: 'API Trigger', desc: 'HTTP POST/GET request endpoint', defaultData: { method: 'POST', path: '/api/items' } },
    { type: 'Auth_Check', label: 'Auth Check', desc: 'Validates JWT auth headers', defaultData: { role: 'User' } },
    { type: 'DB_Query', label: 'DB Query', desc: 'SQL or Prisma database action', defaultData: { sql: 'SELECT * FROM User LIMIT 10;' } },
    { type: 'Stripe_Payment', label: 'Stripe Payment', desc: 'Processes checkouts or webhooks', defaultData: { chargeType: 'subscription' } },
    { type: 'Email_Trigger', label: 'Send Email', desc: 'Dispatches custom HTML emails', defaultData: { template: 'welcome_template' } },
    { type: 'Condition', label: 'Conditional Node', desc: 'Splits execution based on boolean', defaultData: { condition: 'response.ok === true' } },
    { type: 'Webhook', label: 'Webhook Out', desc: 'Triggers external API target hooks', defaultData: { targetUrl: 'https://hooks.slack.com/...' } }
  ] as const;

  const handleAddNode = (blueprint: typeof nodeTypes[number]) => {
    updateBrain(prev => {
      const newNode: FlowNode = {
        id: 'node_' + Math.random().toString(36).substr(2, 9),
        type: blueprint.type,
        data: { ...blueprint.defaultData },
        position: { x: 100 + Math.random() * 80, y: 120 + Math.random() * 80 }
      };

      return {
        ...prev,
        backendFlows: prev.backendFlows.map(f => {
          if (f.id === activeFlow.id) {
            return {
              ...f,
              nodes: [...f.nodes, newNode]
            };
          }
          return f;
        })
      };
    }, `Added ${blueprint.type} node to backend flow`);
  };

  // Node Drag Handlers
  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    setDraggedNodeId(nodeId);
    const node = activeFlow.nodes.find(n => n.id === nodeId);
    if (node) {
      setDragOffset({
        x: e.clientX - node.position.x,
        y: e.clientY - node.position.y
      });
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!draggedNodeId || !canvasRef.current) return;
    
    // Bounds calculations
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(10, Math.min(e.clientX - dragOffset.x, canvasRect.width - 220));
    const newY = Math.max(10, Math.min(e.clientY - dragOffset.y, canvasRect.height - 180));

    setProjectBrain((prev: any) => ({
      ...prev,
      backendFlows: prev.backendFlows.map((f: any) => {
        if (f.id === activeFlow.id) {
          return {
            ...f,
            nodes: f.nodes.map((n: any) => n.id === draggedNodeId ? { ...n, position: { x: newX, y: newY } } : n)
          };
        }
        return f;
      })
    }));
  };

  const handleCanvasMouseUp = () => {
    if (draggedNodeId) {
      setDraggedNodeId(null);
      // Persist the version snap on release
      updateBrain(prev => prev, 'Moved node on logic board');
    }
  };

  const handleDeleteNode = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedNodeId === nodeId) setSelectedNodeId(null);

    updateBrain(prev => ({
      ...prev,
      backendFlows: prev.backendFlows.map(f => {
        if (f.id === activeFlow.id) {
          return {
            ...f,
            nodes: f.nodes.filter(n => n.id !== nodeId),
            edges: f.edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId)
          };
        }
        return f;
      })
    }), 'Deleted logic node');
  };

  // Connect Selected Nodes sequentially
  const handleConnectNodes = (targetId: string) => {
    if (!selectedNodeId || selectedNodeId === targetId) return;

    // Check if edge already exists
    const edgeExists = activeFlow.edges.some(e => e.source === selectedNodeId && e.target === targetId);
    if (edgeExists) return;

    updateBrain(prev => {
      const newEdge: FlowEdge = {
        id: 'edge_' + Math.random().toString(36).substr(2, 9),
        source: selectedNodeId,
        target: targetId,
        label: 'Success'
      };

      return {
        ...prev,
        backendFlows: prev.backendFlows.map(f => {
          if (f.id === activeFlow.id) {
            return { ...f, edges: [...f.edges, newEdge] };
          }
          return f;
        })
      };
    }, 'Linked logic flow nodes');

    setSelectedNodeId(targetId); // Shift selection to ease chain links
  };

  const handleUpdateNodeData = (nodeId: string, key: string, val: any) => {
    updateBrain(prev => ({
      ...prev,
      backendFlows: prev.backendFlows.map(f => {
        if (f.id === activeFlow.id) {
          return {
            ...f,
            nodes: f.nodes.map(n => n.id === nodeId ? { ...n, data: { ...n.data, [key]: val } } : n)
          };
        }
        return f;
      })
    }), 'Updated logic parameters');
  };

  // Run Visual Logic Stream Simulation
  const runFlowSimulation = () => {
    if (isSimulating || activeFlow.nodes.length === 0) return;
    
    setIsSimulating(true);
    addAgentLog('backend', `Running logic simulation: ${activeFlow.name}`, 'running');
    
    // Sort nodes crudely by horizontal positioning to simulate execution progression
    const sortedNodes = [...activeFlow.nodes].sort((a, b) => a.position.x - b.position.x);
    let index = 0;

    const runNextNode = () => {
      if (index < sortedNodes.length) {
        const node = sortedNodes[index];
        setSimulatedNodeId(node.id);
        addAgentLog('backend', `[Simulate Node] Executed ${node.type} successfully. Input parameters processed.`, 'success');
        index++;
        setTimeout(runNextNode, 1000);
      } else {
        setSimulatedNodeId(null);
        setIsSimulating(false);
        addAgentLog('backend', `Simulation complete for: ${activeFlow.name}`, 'success');
      }
    };

    runNextNode();
  };

  const getNodeColor = (type: FlowNode['type']) => {
    switch (type) {
      case 'API_Trigger': return 'border-blue-500 bg-blue-500/10 text-blue-300';
      case 'Auth_Check': return 'border-purple-500 bg-purple-500/10 text-purple-300';
      case 'DB_Query': return 'border-cyan-500 bg-cyan-500/10 text-cyan-300';
      case 'Stripe_Payment': return 'border-indigo-500 bg-indigo-500/10 text-indigo-300';
      case 'Email_Trigger': return 'border-pink-500 bg-pink-500/10 text-pink-300';
      case 'Condition': return 'border-amber-500 bg-amber-500/10 text-amber-300';
      case 'Webhook': return 'border-emerald-500 bg-emerald-500/10 text-emerald-300';
      default: return 'border-zinc-700 bg-zinc-800 text-zinc-300';
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Node Toolbox */}
      <div className="w-64 border-r border-zinc-900 bg-zinc-950 flex flex-col p-4 shrink-0 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
            Toolbox Nodes
          </h3>
          <button
            onClick={runFlowSimulation}
            disabled={isSimulating || activeFlow.nodes.length === 0}
            className="p-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-40 transition-colors flex items-center gap-1 text-[10px]"
            title="Execute dry-run flow"
          >
            <Play className="w-3 h-3" />
            Run
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {nodeTypes.map((nodeOpt) => (
            <button
              key={nodeOpt.type}
              onClick={() => handleAddNode(nodeOpt)}
              className="w-full flex flex-col p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-850 hover:border-purple-500/30 hover:bg-zinc-900/80 transition-all text-left group"
            >
              <div className="flex justify-between items-center w-full">
                <span className="text-xs font-bold text-zinc-300 group-hover:text-purple-400 transition-colors">{nodeOpt.label}</span>
                <Plus className="w-3.5 h-3.5 text-zinc-500 group-hover:text-purple-400 transition-colors" />
              </div>
              <p className="text-[10px] text-zinc-500 mt-1 leading-normal">{nodeOpt.desc}</p>
            </button>
          ))}
        </div>

        <div className="mt-auto glass-panel p-3 rounded-xl border border-zinc-900 text-[10px] text-zinc-500 flex flex-col gap-1.5">
          <div className="flex items-center gap-1 text-zinc-400 font-semibold">
            <Info className="w-3.5 h-3.5 text-purple-400" />
            Usage Tip
          </div>
          <p className="leading-relaxed">Click a node to select it, then click another node to draw a logic edge connection. Double click node headers to view settings.</p>
        </div>
      </div>

      {/* Logic Editor Board */}
      <div
        ref={canvasRef}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        className="flex-1 bg-zinc-950 overflow-hidden relative cursor-grab bg-dot-pattern"
      >
        <div className="absolute top-4 left-4 z-20 flex gap-3 text-xs items-center">
          <div className="bg-zinc-900/80 border border-zinc-855 px-3 py-1.5 rounded-lg text-zinc-400 font-mono flex items-center gap-2">
            <span>Active Workflow:</span>
            <select
              value={activeFlowId}
              onChange={(e) => setActiveFlowId(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 text-white rounded text-[10px] px-2 py-0.5 focus:outline-none"
            >
              {projectBrain.backendFlows.map((f: any) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* SVG connection layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#4B5563" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#a855f7" />
            </marker>
          </defs>
          {activeFlow.edges.map((edge) => {
            const srcNode = activeFlow.nodes.find(n => n.id === edge.source);
            const dstNode = activeFlow.nodes.find(n => n.id === edge.target);
            if (!srcNode || !dstNode) return null;

            // Draw line between center edges of nodes
            const x1 = srcNode.position.x + 100;
            const y1 = srcNode.position.y + 40;
            const x2 = dstNode.position.x + 100;
            const y2 = dstNode.position.y + 40;

            const isEdgeSimulating = isSimulating && simulatedNodeId === edge.source;

            return (
              <g key={edge.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isEdgeSimulating ? '#a855f7' : '#3F3F46'}
                  strokeWidth={isEdgeSimulating ? 2 : 1.5}
                  strokeDasharray={isEdgeSimulating ? '5,5' : 'none'}
                  markerEnd={isEdgeSimulating ? 'url(#arrow-active)' : 'url(#arrow)'}
                />
                {edge.label && (
                  <text
                    x={(x1 + x2) / 2}
                    y={(y1 + y2) / 2 - 6}
                    fill="#71717A"
                    textAnchor="middle"
                    className="text-[9px] font-mono select-none"
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Nodes layer */}
        <div className="absolute inset-0 w-full h-full z-10 pointer-events-none">
          {activeFlow.nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const isAct = simulatedNodeId === node.id;
            const colorClass = getNodeColor(node.type);

            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (selectedNodeId && selectedNodeId !== node.id) {
                    handleConnectNodes(node.id);
                  } else {
                    setSelectedNodeId(node.id);
                  }
                }}
                style={{ left: node.position.x, top: node.position.y }}
                className={`absolute w-52 glass-panel p-3.5 rounded-xl border flex flex-col gap-2 cursor-move pointer-events-auto transition-all ${colorClass} ${
                  isSelected ? 'ring-2 ring-purple-500' : ''
                } ${isAct ? 'scale-105 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]' : ''}`}
              >
                {/* Node Header */}
                <div className="flex justify-between items-center border-b border-zinc-800 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Activity className={`w-3.5 h-3.5 ${isAct ? 'animate-pulse text-purple-400' : ''}`} />
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">{node.type.replace('_', ' ')}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteNode(node.id, e)}
                    className="text-zinc-500 hover:text-red-400 p-0.5 rounded transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                {/* Node Inputs */}
                <div className="flex flex-col gap-1.5 text-[9px] font-mono">
                  {node.type === 'API_Trigger' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Method:</span>
                        <select
                          value={node.data.method}
                          onChange={(e) => handleUpdateNodeData(node.id, 'method', e.target.value)}
                          className="bg-zinc-950 border border-zinc-900 text-white rounded text-[9px] px-1 py-0.5"
                        >
                          <option value="GET">GET</option>
                          <option value="POST">POST</option>
                          <option value="PUT">PUT</option>
                          <option value="DELETE">DELETE</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-zinc-500">Endpoint Path:</span>
                        <input
                          type="text"
                          value={node.data.path}
                          onChange={(e) => handleUpdateNodeData(node.id, 'path', e.target.value)}
                          className="bg-zinc-950 border border-zinc-900 text-white rounded text-[9px] px-1 py-0.5 w-full"
                        />
                      </div>
                    </>
                  )}

                  {node.type === 'Auth_Check' && (
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500">Required Role:</span>
                      <select
                        value={node.data.role}
                        onChange={(e) => handleUpdateNodeData(node.id, 'role', e.target.value)}
                        className="bg-zinc-950 border border-zinc-900 text-white rounded text-[9px] px-1 py-0.5"
                      >
                        <option value="User">User</option>
                        <option value="Admin">Admin</option>
                        <option value="Guest">Guest</option>
                      </select>
                    </div>
                  )}

                  {node.type === 'DB_Query' && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-zinc-500">SQL/Prisma Query:</span>
                      <textarea
                        value={node.data.sql}
                        onChange={(e) => handleUpdateNodeData(node.id, 'sql', e.target.value)}
                        className="bg-zinc-950 border border-zinc-900 text-white rounded text-[9px] p-1 w-full h-12 resize-none font-mono"
                      />
                    </div>
                  )}

                  {node.type === 'Stripe_Payment' && (
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500">Charge Type:</span>
                      <select
                        value={node.data.chargeType}
                        onChange={(e) => handleUpdateNodeData(node.id, 'chargeType', e.target.value)}
                        className="bg-zinc-950 border border-zinc-900 text-white rounded text-[9px] px-1 py-0.5"
                      >
                        <option value="subscription">Subscription</option>
                        <option value="checkout">Checkout</option>
                      </select>
                    </div>
                  )}

                  {node.type === 'Condition' && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-zinc-500">JS Statement:</span>
                      <input
                        type="text"
                        value={node.data.condition}
                        onChange={(e) => handleUpdateNodeData(node.id, 'condition', e.target.value)}
                        className="bg-zinc-950 border border-zinc-900 text-white rounded text-[9px] px-1 py-0.5 w-full"
                      />
                    </div>
                  )}

                  {node.type === 'Webhook' && (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-zinc-500">Target Target URL:</span>
                      <input
                        type="text"
                        value={node.data.targetUrl}
                        onChange={(e) => handleUpdateNodeData(node.id, 'targetUrl', e.target.value)}
                        className="bg-zinc-950 border border-zinc-900 text-white rounded text-[9px] px-1 py-0.5 w-full"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Layers, Plus, Trash2, ArrowUp, ArrowDown, HelpCircle, Bot, Copy, Maximize2, FolderPlus } from 'lucide-react';
import { VisualComponent } from '../../../shared/src/types';

export const VisualBuilder: React.FC = () => {
  const {
    projectBrain,
    updateBrain,
    selectedComponentId,
    setSelectedComponentId,
    previewMode
  } = useApp();

  const [activePageId, setActivePageId] = useState<string>('home');
  const activePage = projectBrain.pages.find(p => p.id === activePageId) || projectBrain.pages[0] || { id: 'home', name: 'Home', path: '/', layout: [] };

  const componentBlueprints = [
    {
      type: 'Navbar',
      label: 'Navigation Bar',
      props: {
        brandName: 'Brand Logo',
        links: [{ label: 'Docs', href: '#' }, { label: 'About', href: '#' }],
        className: 'bg-zinc-900 border-b border-zinc-800 py-4 px-6 flex justify-between items-center text-white w-full col-span-12'
      }
    },
    {
      type: 'Hero',
      label: 'Hero Section',
      props: {
        title: 'Craft your startup application',
        subtitle: 'The modular compiler translates JSON specifications into clean Dockerized assets automatically.',
        buttonText: 'Get Started Now',
        className: 'bg-zinc-950 text-white py-16 px-8 text-center flex flex-col items-center justify-center border-b border-zinc-900 w-full col-span-12'
      }
    },
    {
      type: 'Grid',
      label: 'Layout Grid Row',
      props: {
        className: 'grid grid-cols-1 md:grid-cols-12 gap-4 p-6 bg-zinc-950/20 border border-dashed border-zinc-800 rounded-xl my-4 w-full col-span-12 min-h-24'
      },
      children: []
    },
    {
      type: 'Card',
      label: 'Product Card',
      props: {
        title: 'Fitted Denim Jacket',
        subtitle: '$89.00',
        buttonText: 'Buy Now',
        className: 'glass-panel p-5 rounded-xl border border-zinc-900 col-span-4'
      }
    },
    {
      type: 'Form',
      label: 'Input Form',
      props: {
        title: 'Request Early Access',
        buttonText: 'Submit Request',
        className: 'p-6 bg-zinc-900/50 border border-zinc-800/80 rounded-xl space-y-4 col-span-6'
      }
    },
    {
      type: 'Table',
      label: 'Data Table',
      props: {
        headers: ['User ID', 'Email', 'Tier', 'Joined Date'],
        rows: [
          ['usr_1', 'alice@company.com', 'Pro', 'Jul 04, 2026'],
          ['usr_2', 'bob@company.com', 'Starter', 'Jul 08, 2026']
        ],
        className: 'w-full border border-zinc-900 bg-zinc-900/10 rounded-xl overflow-hidden col-span-12'
      }
    },
    {
      type: 'Footer',
      label: 'Footer Bar',
      props: {
        text: '© 2026 AI Engineer SaaS App. Compiled in real-time.',
        className: 'bg-zinc-900 border-t border-zinc-800 py-6 text-center text-zinc-500 text-sm mt-auto w-full col-span-12'
      }
    }
  ] as const;

  // Recursively append child into nesting containers
  const appendChildNode = (list: VisualComponent[], targetId: string, newNode: VisualComponent): boolean => {
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === targetId) {
        list[i].children = [...(list[i].children || []), newNode];
        return true;
      }
      if (list[i].children) {
        const found = appendChildNode(list[i].children!, targetId, newNode);
        if (found) return true;
      }
    }
    return false;
  };

  const handleAddComponent = (blueprint: typeof componentBlueprints[number]) => {
    updateBrain(prev => {
      const newComp: VisualComponent = {
        id: 'comp_' + Math.random().toString(36).substr(2, 9),
        type: blueprint.type,
        props: { ...blueprint.props },
        actions: [],
        children: 'children' in blueprint ? [] : undefined
      };

      const updatedPages = prev.pages.map(page => {
        if (page.id === activePage.id) {
          // If a Grid container is selected, nest the new component inside it!
          if (selectedComponentId) {
            const tempLayout = [...page.layout];
            const didNest = appendChildNode(tempLayout, selectedComponentId, newComp);
            if (didNest) {
              return { ...page, layout: tempLayout };
            }
          }
          // Default: append to root layout
          return {
            ...page,
            layout: [...page.layout, newComp]
          };
        }
        return page;
      });

      return { ...prev, pages: updatedPages };
    }, `Added ${blueprint.type} component`);
  };

  const handleDuplicate = (id: string) => {
    updateBrain(prev => {
      const duplicateInList = (list: VisualComponent[]): VisualComponent[] => {
        const idx = list.findIndex(c => c.id === id);
        if (idx !== -1) {
          const target = list[idx];
          const copy: VisualComponent = {
            ...target,
            id: 'comp_' + Math.random().toString(36).substr(2, 9),
            props: JSON.parse(JSON.stringify(target.props)),
            actions: JSON.parse(JSON.stringify(target.actions || [])),
            children: target.children ? duplicateInList(target.children) : undefined
          };
          const newList = [...list];
          newList.splice(idx + 1, 0, copy);
          return newList;
        }
        return list.map(c => c.children ? { ...c, children: duplicateInList(c.children) } : c);
      };

      return {
        ...prev,
        pages: prev.pages.map(page => {
          if (page.id === activePage.id) {
            return { ...page, layout: duplicateInList(page.layout) };
          }
          return page;
        })
      };
    }, 'Duplicated visual component');
  };

  const handleResize = (id: string, widthFraction: 'full' | 'half' | 'third' | 'quarter') => {
    updateBrain(prev => {
      const resizeInList = (list: VisualComponent[]): VisualComponent[] => {
        return list.map(c => {
          if (c.id === id) {
            let cls = c.props.className || '';
            cls = cls.replace(/col-span-\d+/g, '').replace(/\s+/g, ' ').trim();
            
            let span = 'col-span-12';
            if (widthFraction === 'half') span = 'col-span-6';
            if (widthFraction === 'third') span = 'col-span-4';
            if (widthFraction === 'quarter') span = 'col-span-3';
            
            return {
              ...c,
              props: {
                ...c.props,
                className: `${cls} ${span}`.trim()
              }
            };
          }
          if (c.children) {
            return { ...c, children: resizeInList(c.children) };
          }
          return c;
        });
      };

      return {
        ...prev,
        pages: prev.pages.map(page => {
          if (page.id === activePage.id) {
            return { ...page, layout: resizeInList(page.layout) };
          }
          return page;
        })
      };
    }, 'Resized visual layout width');
  };

  const handleMove = (id: string, direction: 'up' | 'down') => {
    updateBrain(prev => {
      const moveInList = (list: VisualComponent[]): VisualComponent[] => {
        const idx = list.findIndex(c => c.id === id);
        if (idx !== -1) {
          const newList = [...list];
          const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
          if (targetIdx >= 0 && targetIdx < newList.length) {
            const temp = newList[idx];
            newList[idx] = newList[targetIdx];
            newList[targetIdx] = temp;
          }
          return newList;
        }
        return list.map(c => c.children ? { ...c, children: moveInList(c.children) } : c);
      };

      return {
        ...prev,
        pages: prev.pages.map(page => {
          if (page.id === activePage.id) {
            return { ...page, layout: moveInList(page.layout) };
          }
          return page;
        })
      };
    }, `Moved component ${direction}`);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedComponentId === id) setSelectedComponentId(null);

    updateBrain(prev => {
      const deleteInList = (list: VisualComponent[]): VisualComponent[] => {
        return list.filter(c => c.id !== id).map(c => c.children ? { ...c, children: deleteInList(c.children) } : c);
      };

      return {
        ...prev,
        pages: prev.pages.map(page => {
          if (page.id === activePage.id) {
            return { ...page, layout: deleteInList(page.layout) };
          }
          return page;
        })
      };
    }, 'Removed component from canvas');
  };

  // Render components recursively to support Grid/Nesting containers
  const renderLiveComponent = (comp: VisualComponent): React.ReactNode => {
    const isSelected = selectedComponentId === comp.id;
    const borderStyle = isSelected ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-zinc-950' : 'hover:ring-1 hover:ring-zinc-800';

    const baseRender = () => {
      switch (comp.type) {
        case 'Navbar':
          return (
            <div className="flex justify-between items-center w-full">
              <div className="font-bold text-sm tracking-tight">{comp.props.brandName}</div>
              <div className="flex gap-4 text-xs font-semibold text-zinc-400">
                {comp.props.links?.map((link: any, i: number) => (
                  <span key={i} className="hover:text-white transition-colors">{link.label}</span>
                ))}
              </div>
            </div>
          );
        case 'Hero':
          return (
            <div className="flex flex-col items-center text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">{comp.props.title}</h2>
              <p className="text-zinc-400 max-w-lg mb-6 text-sm leading-relaxed">{comp.props.subtitle}</p>
              <button className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 font-medium text-xs rounded-lg transition-all shadow-md shadow-purple-600/25">
                {comp.props.buttonText}
              </button>
            </div>
          );
        case 'Grid':
          return (
            <div className="w-full min-h-16 flex flex-wrap gap-4 items-center justify-center text-zinc-600 text-xs">
              {comp.children && comp.children.length > 0 ? (
                comp.children.map(c => renderLiveComponent(c))
              ) : (
                <div className="flex items-center gap-1.5 italic">
                  <FolderPlus className="w-4 h-4 text-zinc-700" />
                  Container Row: Click to select, then click toolbox item to nest children.
                </div>
              )}
            </div>
          );
        case 'Card':
          return (
            <div className="flex flex-col gap-2">
              <h4 className="text-sm font-bold text-white">{comp.props.title}</h4>
              <p className="text-zinc-400 text-xs">{comp.props.subtitle}</p>
              <button className="w-full mt-2 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded text-[10px] font-medium transition-colors">
                {comp.props.buttonText || 'Action'}
              </button>
            </div>
          );
        case 'Form':
          return (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white text-center">{comp.props.title}</h3>
              <div className="space-y-3">
                <input
                  type="email"
                  placeholder="Enter email address"
                  disabled
                  className="w-full bg-zinc-950 border border-zinc-900 rounded-lg p-2.5 text-xs text-white"
                />
                <button className="w-full py-2.5 bg-zinc-800 text-white font-medium text-xs rounded-lg border border-zinc-700">
                  {comp.props.buttonText}
                </button>
              </div>
            </div>
          );
        case 'Table':
          return (
            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider">
                  {comp.props.headers?.map((h: string, idx: number) => (
                    <th key={idx} className="p-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {comp.props.rows?.map((row: string[], idx: number) => (
                  <tr key={idx} className="hover:bg-zinc-900/20 text-zinc-300">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-3 font-mono">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        case 'Footer':
          return <span>{comp.props.text}</span>;
        default:
          return (
            <div className="p-4 bg-zinc-900 text-xs border border-zinc-800">
              Unknown Component: {comp.type}
            </div>
          );
      }
    };

    return (
      <div
        key={comp.id}
        onClick={(e) => { e.stopPropagation(); setSelectedComponentId(comp.id); }}
        className={`relative group cursor-pointer ${borderStyle} ${comp.props.className}`}
      >
        {baseRender()}
        {renderOverlayControls(comp.id)}
      </div>
    );
  };

  const renderOverlayControls = (id: string) => {
    return (
      <div className="absolute top-2 right-2 hidden group-hover:flex items-center gap-1 bg-zinc-950/90 border border-zinc-800 p-1 rounded-lg shadow-lg z-20">
        <button
          onClick={(e) => { e.stopPropagation(); handleMove(id, 'up'); }}
          className="p-1 hover:bg-zinc-900 rounded text-zinc-400 hover:text-white"
          title="Move Up"
        >
          <ArrowUp className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleMove(id, 'down'); }}
          className="p-1 hover:bg-zinc-900 rounded text-zinc-400 hover:text-white"
          title="Move Down"
        >
          <ArrowDown className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleDuplicate(id); }}
          className="p-1 hover:bg-zinc-900 rounded text-zinc-400 hover:text-white"
          title="Duplicate Element"
        >
          <Copy className="w-3 h-3" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleResize(id, 'half'); }}
          className="p-1 hover:bg-zinc-900 rounded text-[9px] font-bold text-zinc-400 hover:text-white flex items-center justify-center w-5 h-5 border border-zinc-850"
          title="Resize to 1/2 Column"
        >
          1/2
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleResize(id, 'third'); }}
          className="p-1 hover:bg-zinc-900 rounded text-[9px] font-bold text-zinc-400 hover:text-white flex items-center justify-center w-5 h-5 border border-zinc-850"
          title="Resize to 1/3 Column"
        >
          1/3
        </button>
        <button
          onClick={(e) => handleDelete(id, e)}
          className="p-1 hover:bg-red-500/20 rounded text-zinc-400 hover:text-red-400"
          title="Delete Component"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    );
  };

  const getPreviewWidth = () => {
    if (previewMode === 'mobile') return 'max-w-[360px] border-x border-zinc-800';
    if (previewMode === 'tablet') return 'max-w-[768px] border-x border-zinc-800';
    return 'w-full';
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Component Drawer */}
      <div className="w-64 border-r border-zinc-900 bg-zinc-950 flex flex-col p-4 shrink-0 overflow-y-auto">
        <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-purple-400" />
          Add Components
        </h3>
        <div className="flex flex-col gap-2">
          {componentBlueprints.map((blueprint) => (
            <button
              key={blueprint.type}
              onClick={() => handleAddComponent(blueprint)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-zinc-900/40 border border-zinc-850 text-left text-xs font-medium text-zinc-300 hover:border-purple-500/30 hover:bg-zinc-900/80 transition-all group"
            >
              <span>{blueprint.label}</span>
              <Plus className="w-4 h-4 text-zinc-500 group-hover:text-purple-400 transition-colors" />
            </button>
          ))}
        </div>

        <div className="mt-auto glass-panel p-3.5 rounded-xl border border-zinc-900 text-[10px] text-zinc-500 flex flex-col gap-1.5">
          <div className="flex items-center gap-1 text-zinc-400 font-semibold">
            <Bot className="w-3.5 h-3.5 text-purple-400" />
            Nesting Grid Help
          </div>
          <p className="leading-relaxed font-sans">First add a **Layout Grid Row**, click it to select, then click any other component (e.g. Card, Form) to nest it inside the grid.</p>
        </div>
      </div>

      {/* Live Canvas Area */}
      <div className="flex-1 bg-zinc-950 p-6 overflow-y-auto flex flex-col items-center bg-dot-pattern">
        {/* Page selector toolbar */}
        <div className="w-full max-w-4xl mb-4 flex justify-between items-center bg-zinc-900/20 border border-zinc-900 p-2.5 rounded-xl">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-500 font-medium">Active Canvas Route:</span>
            <select
              value={activePageId}
              onChange={(e) => setActivePageId(e.target.value)}
              className="bg-zinc-950 border border-zinc-850 text-white rounded-lg text-xs px-2.5 py-1 focus:ring-0 focus:outline-none"
            >
              {projectBrain.pages.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.path})</option>
              ))}
            </select>
          </div>
          <div className="text-[10px] text-purple-400 bg-purple-500/5 px-3 py-1 rounded-full border border-purple-500/10 font-bold uppercase tracking-wider">
            Live Synthesis
          </div>
        </div>

        <div
          className={`flex flex-col min-h-[500px] h-fit bg-zinc-950/80 border border-zinc-900 shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 ${getPreviewWidth()}`}
        >
          {/* Mock Canvas Browser Header */}
          <div className="h-10 bg-zinc-900/40 border-b border-zinc-900 px-4 flex items-center justify-between text-zinc-500 shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/30" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/30" />
            </div>
            <div className="bg-zinc-950 px-8 py-1 rounded-md text-[10px] border border-zinc-850 font-mono text-zinc-400 max-w-sm truncate">
              http://localhost:3000{activePage.path}
            </div>
            <div className="w-12" />
          </div>

          {/* Actual component list */}
          <div className="flex-1 flex flex-col min-h-[460px]">
            {activePage.layout.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-600 italic text-xs">
                <HelpCircle className="w-8 h-8 text-zinc-700 mb-2" />
                Canvas is empty. Select a component in the left panel to begin.
              </div>
            ) : (
              <div className="grid grid-cols-12 w-full gap-2 p-2">
                {activePage.layout.map(renderLiveComponent)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

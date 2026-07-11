'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProjectBrain, AgentLog, VisualComponent, FlowNode, FlowEdge, DbTable, DbRelation } from '../../../shared/src/types';

export type AppStep = 'landing' | 'discovery' | 'generating' | 'workspace';

export interface DiscoveryMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

interface AppContextProps {
  // Navigation & Steps
  step: AppStep;
  setStep: (step: AppStep) => void;
  
  // Project Info
  businessIdea: string;
  setBusinessIdea: (idea: string) => void;
  platformType: 'website' | 'mobile';
  setPlatformType: (type: 'website' | 'mobile') => void;
  
  // Discovery Phase
  discoveryChat: DiscoveryMessage[];
  addDiscoveryMessage: (sender: 'ai' | 'user', text: string) => void;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: (index: number) => void;
  discoveryAnswers: Record<string, string>;
  saveAnswer: (key: string, value: string) => void;
  isDiscoveryComplete: boolean;
  setIsDiscoveryComplete: (completed: boolean) => void;
  discoveryQuestions: { key: string; question: string; placeholder: string }[];
  
  // Project Brain (Single Source of Truth)
  projectBrain: ProjectBrain;
  setProjectBrain: React.Dispatch<React.SetStateAction<ProjectBrain>>;
  updateBrain: (updater: (prev: ProjectBrain) => ProjectBrain, commitMessage?: string) => void;
  
  // Undo/Redo Version Control
  undo: () => void;
  redo: () => void;
  restoreVersion: (versionId: string) => void;
  undoStack: Omit<ProjectBrain, 'versions'>[];
  redoStack: Omit<ProjectBrain, 'versions'>[];
  
  // UI States inside Workspace
  activeWorkspaceTab: 'pages' | 'components' | 'backend' | 'database' | 'assets' | 'deploy' | 'settings';
  setActiveWorkspaceTab: (tab: 'pages' | 'components' | 'backend' | 'database' | 'assets' | 'deploy' | 'settings') => void;
  selectedComponentId: string | null;
  setSelectedComponentId: (id: string | null) => void;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  setPreviewMode: (mode: 'desktop' | 'tablet' | 'mobile') => void;
  
  // Logs & Agent Simulation
  agentLogs: AgentLog[];
  addAgentLog: (agent: AgentLog['agent'], message: string, status: AgentLog['status']) => void;
  clearAgentLogs: () => void;
  buildStatus: 'idle' | 'installing' | 'compiling' | 'testing' | 'success' | 'failed';
  setBuildStatus: (status: 'idle' | 'installing' | 'compiling' | 'testing' | 'success' | 'failed') => void;
  buildProgress: number;
  setBuildProgress: (progress: number) => void;
}

// 1. Live Codebase Compiler
export const compileFilesFromBrain = (brain: Omit<ProjectBrain, 'versions'>): { path: string; content: string }[] => {
  const files: { path: string; content: string }[] = [];

  // Prisma Schema Code Compile
  let prismaCode = `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}
`;
  for (const table of brain.databaseSchema.tables) {
    prismaCode += `\nmodel ${table.name} {`;
    for (const f of table.fields) {
      prismaCode += `\n  ${f.name}  ${f.type}${f.isId ? '  @id @default(cuid())' : ''}${f.isUnique ? '  @unique' : ''}${f.isNullable ? '?' : ''}`;
    }
    prismaCode += `\n}\n`;
  }
  files.push({ path: 'backend/prisma/schema.prisma', content: prismaCode });

  // Page Routing Code Compile
  for (const page of brain.pages) {
    let pageCode = `'use client';\n\nimport React from 'react';\n\nexport default function ${page.name.replace(/\s+/g, '')}Page() {\n  return (\n    <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans">\n`;
    
    for (const comp of page.layout) {
      pageCode += `      {/* Visual Component: ${comp.type} (${comp.id}) */}\n`;
      pageCode += `      <section className="${comp.props.className || ''}">\n`;
      if (comp.props.brandName) pageCode += `        <div className="text-xl font-bold">${comp.props.brandName}</div>\n`;
      if (comp.props.title) pageCode += `        <h1 className="text-4xl font-extrabold tracking-tight">${comp.props.title}</h1>\n`;
      if (comp.props.subtitle) pageCode += `        <p className="text-zinc-400 mt-2">${comp.props.subtitle}</p>\n`;
      
      if (comp.props.cards) {
        pageCode += `        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">\n`;
        for (const card of comp.props.cards) {
          pageCode += `          <div className="border border-zinc-800 p-6 rounded-xl">\n`;
          pageCode += `            <h3 className="font-bold">${card.title}</h3>\n`;
          pageCode += `            <p className="text-zinc-500 text-xs mt-2">${card.desc}</p>\n`;
          pageCode += `          </div>\n`;
        }
        pageCode += `        </div>\n`;
      }

      if (comp.props.buttonText) {
        pageCode += `        <button className="px-5 py-2.5 mt-6 bg-purple-600 hover:bg-purple-500 rounded-lg text-white font-medium">\n`;
        pageCode += `          ${comp.props.buttonText}\n`;
        pageCode += `        </button>\n`;
      }
      
      pageCode += `      </section>\n\n`;
    }
    
    pageCode += `    </div>\n  );\n}\n`;
    files.push({ path: `frontend/src/app${page.path === '/' ? '' : page.path}/page.tsx`, content: pageCode });
  }

  // Backend Controller Flows Compile
  for (const flow of brain.backendFlows) {
    let flowCode = `import { Injectable, UseGuards } from '@nestjs/common';\nimport { PrismaService } from '../prisma.service';\n\n@Injectable()\nexport class ${flow.name.replace(/\s+/g, '')}Service {\n  constructor(private prisma: PrismaService) {}\n\n  async run(input: any) {\n    console.log('[Orchestrator] Executing logic workflow: ${flow.name}');\n`;
    
    for (const node of flow.nodes) {
      flowCode += `    // Step: ${node.type} (${node.id})\n`;
      if (node.type === 'DB_Query') {
        flowCode += `    // Database Operation: ${node.data.sql || 'SELECT * FROM Table'}\n`;
      }
      if (node.type === 'Auth_Check') {
        flowCode += `    // Validate session role matches: ${node.data.role || 'User'}\n`;
      }
      if (node.type === 'Stripe_Payment') {
        flowCode += `    // Stripe integration: Process ${node.data.chargeType || 'charge'}\n`;
      }
    }
    
    flowCode += `    return { success: true, timestamp: new Date().toISOString() };\n  }\n}\n`;
    files.push({ path: `backend/src/flows/${flow.name.toLowerCase().replace(/\s+/g, '_')}.service.ts`, content: flowCode });
  }

  return files;
};

// 2. Dynamic Spec Analyzer & Brain Synthesizer
export const generateDynamicBrain = (
  idea: string,
  answers: Record<string, string>,
  platform: 'website' | 'mobile'
): ProjectBrain => {
  const norm = (idea + ' ' + Object.values(answers).join(' ')).toLowerCase();
  
  let databaseSchema: ProjectBrain['databaseSchema'] = { tables: [], relations: [] };
  let pages: ProjectBrain['pages'] = [];
  let backendFlows: ProjectBrain['backendFlows'] = [];
  
  if (norm.includes('ecommerce') || norm.includes('shop') || norm.includes('market') || norm.includes('cart') || norm.includes('stripe')) {
    // ----------------------------------------------------
    // E-Commerce Template Spec
    // ----------------------------------------------------
    databaseSchema = {
      tables: [
        {
          name: 'User',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'email', type: 'String', isId: false, isUnique: true, isNullable: false },
            { name: 'password', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'role', type: 'String', isId: false, isUnique: false, isNullable: false, default: 'Customer' }
          ]
        },
        {
          name: 'Product',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'name', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'price', type: 'Float', isId: false, isUnique: false, isNullable: false },
            { name: 'stock', type: 'Int', isId: false, isUnique: false, isNullable: false }
          ]
        },
        {
          name: 'Order',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'userId', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'totalAmount', type: 'Float', isId: false, isUnique: false, isNullable: false },
            { name: 'status', type: 'String', isId: false, isUnique: false, isNullable: false, default: 'Pending' }
          ]
        },
        {
          name: 'OrderItem',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'orderId', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'productId', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'quantity', type: 'Int', isId: false, isUnique: false, isNullable: false }
          ]
        }
      ],
      relations: [
        { fromTable: 'User', fromField: 'id', toTable: 'Order', toField: 'userId', cardinality: '1:N' },
        { fromTable: 'Order', fromField: 'id', toTable: 'OrderItem', toField: 'orderId', cardinality: '1:N' },
        { fromTable: 'Product', fromField: 'id', toTable: 'OrderItem', toField: 'productId', cardinality: '1:N' }
      ]
    };

    pages = [
      {
        id: 'home',
        name: 'Home',
        path: '/',
        layout: [
          {
            id: 'nav_1',
            type: 'Navbar',
            props: { brandName: 'ShopAI', links: [{ label: 'Browse Products', href: '/products' }, { label: 'Cart', href: '/cart' }], className: 'bg-zinc-900 border-b border-zinc-800 py-4 px-6 flex justify-between items-center text-white' },
            actions: []
          },
          {
            id: 'hero_1',
            type: 'Hero',
            props: { title: 'Discover Handcrafted Items', subtitle: 'Intelligent shopping experience personalized by AI.', buttonText: 'Start Exploring', className: 'bg-zinc-950 text-white py-20 px-8 text-center flex flex-col items-center justify-center border-b border-zinc-900' },
            actions: [{ trigger: 'onClick', actionType: 'Navigate', payload: { path: '/products' } }]
          },
          {
            id: 'grid_1',
            type: 'Card',
            props: { cards: [{ title: 'Fitted Denim Jacket', desc: '$89.00' }, { title: 'Leather Boots', desc: '$120.00' }, { title: 'Classic Watch', desc: '$199.00' }], className: 'grid grid-cols-1 md:grid-cols-3 gap-4 p-8 bg-zinc-950 border-b border-zinc-900' },
            actions: []
          },
          {
            id: 'footer_1',
            type: 'Footer',
            props: { text: '© 2026 ShopAI Marketplace. Powered by NestJS & Next.js.', className: 'bg-zinc-900 border-t border-zinc-800 py-6 text-center text-zinc-500 text-sm mt-auto' },
            actions: []
          }
        ]
      },
      { id: 'products', name: 'Products', path: '/products', layout: [] },
      { id: 'cart', name: 'Cart', path: '/cart', layout: [] },
      { id: 'checkout', name: 'Checkout', path: '/checkout', layout: [] },
      { id: 'orders', name: 'Orders', path: '/orders', layout: [] },
      { id: 'profile', name: 'Profile', path: '/profile', layout: [] },
      { id: 'seller_dashboard', name: 'Seller Dashboard', path: '/seller-dashboard', layout: [] },
      { id: 'admin_dashboard', name: 'Admin Dashboard', path: '/admin-dashboard', layout: [] }
    ];

    backendFlows = [
      {
        id: 'flow_checkout',
        name: 'Stripe Cart Checkout',
        nodes: [
          { id: 't1', type: 'API_Trigger', data: { method: 'POST', path: '/api/checkout' }, position: { x: 50, y: 150 } },
          { id: 't2', type: 'Auth_Check', data: { role: 'User' }, position: { x: 250, y: 150 } },
          { id: 't3', type: 'Stripe_Payment', data: { chargeType: 'checkout' }, position: { x: 450, y: 150 } },
          { id: 't4', type: 'DB_Query', data: { sql: 'INSERT INTO Order (id, totalAmount, userId) VALUES ($1, $2, $3)' }, position: { x: 650, y: 150 } }
        ],
        edges: [
          { id: 'e1', source: 't1', target: 't2' },
          { id: 'e2', source: 't2', target: 't3', label: 'Authorized' },
          { id: 'e3', source: 't3', target: 't4', label: 'Payment Success' }
        ]
      }
    ];
  } else if (norm.includes('chat') || norm.includes('messenger') || norm.includes('slack') || norm.includes('whatsapp')) {
    // ----------------------------------------------------
    // Chat Application Template Spec
    // ----------------------------------------------------
    databaseSchema = {
      tables: [
        {
          name: 'User',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'username', type: 'String', isId: false, isUnique: true, isNullable: false },
            { name: 'avatarUrl', type: 'String', isId: false, isUnique: false, isNullable: true }
          ]
        },
        {
          name: 'Channel',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'name', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'isPrivate', type: 'Boolean', isId: false, isUnique: false, isNullable: false, default: 'false' }
          ]
        },
        {
          name: 'Message',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'text', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'channelId', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'userId', type: 'String', isId: false, isUnique: false, isNullable: false }
          ]
        }
      ],
      relations: [
        { fromTable: 'User', fromField: 'id', toTable: 'Message', toField: 'userId', cardinality: '1:N' },
        { fromTable: 'Channel', fromField: 'id', toTable: 'Message', toField: 'channelId', cardinality: '1:N' }
      ]
    };

    pages = [
      {
        id: 'home',
        name: 'Home',
        path: '/',
        layout: [
          {
            id: 'nav_1',
            type: 'Navbar',
            props: { brandName: 'ChatAI', links: [{ label: 'Chatroom', href: '/chat' }], className: 'bg-zinc-900 border-b border-zinc-800 py-4 px-6 flex justify-between items-center text-white' },
            actions: []
          },
          {
            id: 'hero_1',
            type: 'Hero',
            props: { title: 'Instant Messenger', subtitle: 'Connect with your teams and channels in real-time.', buttonText: 'Launch App', className: 'bg-zinc-950 text-white py-20 px-8 text-center flex flex-col items-center justify-center border-b border-zinc-900' },
            actions: [{ trigger: 'onClick', actionType: 'Navigate', payload: { path: '/chat' } }]
          }
        ]
      },
      { id: 'chat', name: 'Chat Workspace', path: '/chat', layout: [] },
      { id: 'profile', name: 'Profile Settings', path: '/profile', layout: [] }
    ];

    backendFlows = [
      {
        id: 'flow_message',
        name: 'Post Message API',
        nodes: [
          { id: 'c1', type: 'API_Trigger', data: { method: 'POST', path: '/api/messages' }, position: { x: 50, y: 150 } },
          { id: 'c2', type: 'Auth_Check', data: { role: 'User' }, position: { x: 250, y: 150 } },
          { id: 'c3', type: 'DB_Query', data: { sql: 'INSERT INTO Message (text, channelId, userId) VALUES ($1, $2, $3)' }, position: { x: 450, y: 150 } },
          { id: 'c4', type: 'Webhook', data: { targetUrl: 'https://socket-gateway/broadcast' }, position: { x: 650, y: 150 } }
        ],
        edges: [
          { id: 'e1', source: 'c1', target: 'c2' },
          { id: 'e2', source: 'c2', target: 'c3', label: 'Authorized' },
          { id: 'e3', source: 'c3', target: 'c4', label: 'DB Saved' }
        ]
      }
    ];
  } else {
    // ----------------------------------------------------
    // SaaS Application Template Spec (Fallback)
    // ----------------------------------------------------
    databaseSchema = {
      tables: [
        {
          name: 'User',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'email', type: 'String', isId: false, isUnique: true, isNullable: false },
            { name: 'password', type: 'String', isId: false, isUnique: false, isNullable: false }
          ]
        },
        {
          name: 'Project',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'name', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'ownerId', type: 'String', isId: false, isUnique: false, isNullable: false }
          ]
        },
        {
          name: 'Task',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'title', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'projectId', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'status', type: 'String', isId: false, isUnique: false, isNullable: false, default: 'Todo' }
          ]
        }
      ],
      relations: [
        { fromTable: 'User', fromField: 'id', toTable: 'Project', toField: 'ownerId', cardinality: '1:N' },
        { fromTable: 'Project', fromField: 'id', toTable: 'Task', toField: 'projectId', cardinality: '1:N' }
      ]
    };

    pages = [
      {
        id: 'home',
        name: 'Home',
        path: '/',
        layout: [
          {
            id: 'nav_1',
            type: 'Navbar',
            props: { brandName: 'SaaS Board', links: [{ label: 'App Dashboard', href: '/dashboard' }], className: 'bg-zinc-900 border-b border-zinc-800 py-4 px-6 flex justify-between items-center text-white' },
            actions: []
          },
          {
            id: 'hero_1',
            type: 'Hero',
            props: { title: 'AI-Powered Tasks Tracker', subtitle: 'Automate sprint tasks layouts in visual boards.', buttonText: 'Open Dashboard', className: 'bg-zinc-950 text-white py-20 px-8 text-center flex flex-col items-center justify-center border-b border-zinc-900' },
            actions: [{ trigger: 'onClick', actionType: 'Navigate', payload: { path: '/dashboard' } }]
          }
        ]
      },
      { id: 'dashboard', name: 'Dashboard', path: '/dashboard', layout: [] },
      { id: 'tasks', name: 'Task Board', path: '/tasks', layout: [] },
      { id: 'billing', name: 'Billing', path: '/billing', layout: [] }
    ];

    backendFlows = [
      {
        id: 'flow_task',
        name: 'Create Task API',
        nodes: [
          { id: 's1', type: 'API_Trigger', data: { method: 'POST', path: '/api/tasks' }, position: { x: 50, y: 150 } },
          { id: 's2', type: 'Auth_Check', data: { role: 'User' }, position: { x: 250, y: 150 } },
          { id: 's3', type: 'DB_Query', data: { sql: 'INSERT INTO Task (title, projectId) VALUES ($1, $2)' }, position: { x: 450, y: 150 } }
        ],
        edges: [
          { id: 'e1', source: 's1', target: 's2' },
          { id: 'e2', source: 's2', target: 's3', label: 'Authorized' }
        ]
      }
    ];
  }

  // Pre-fill missing pages layout with default visual sections to make visual edits immediate
  const filledPages = pages.map(p => {
    if (p.layout.length > 0) return p;
    
    return {
      ...p,
      layout: [
        {
          id: `nav_${p.id}`,
          type: 'Navbar' as const,
          props: { brandName: 'Workspace App', links: [{ label: 'Home', href: '/' }], className: 'bg-zinc-900 border-b border-zinc-800 py-4 px-6 flex justify-between items-center text-white' },
          actions: []
        },
        {
          id: `hero_${p.id}`,
          type: 'Hero' as const,
          props: { title: `${p.name} Section`, subtitle: `Visual layout container generated automatically for routing path: ${p.path}.`, buttonText: 'Action Trigger', className: 'bg-zinc-950 text-white py-14 px-8 text-center flex flex-col items-center justify-center border-b border-zinc-900' },
          actions: []
        },
        {
          id: `footer_${p.id}`,
          type: 'Footer' as const,
          props: { text: `© 2026 ${p.name} Route. Custom compiled codebase.`, className: 'bg-zinc-900 border-t border-zinc-800 py-6 text-center text-zinc-500 text-sm mt-auto' },
          actions: []
        }
      ]
    };
  });

  const baseBrain: Omit<ProjectBrain, 'versions'> = {
    projectId: 'project_' + Math.random().toString(36).substr(2, 9),
    metadata: {
      name: answers.appName || 'Auto synthesized Platform',
      description: idea,
      platformType: platform
    },
    specification: {
      requirements: Object.values(answers),
      userRoles: ['User', 'Admin'],
      authProviders: ['email']
    },
    databaseSchema,
    pages: filledPages,
    navigation: [],
    backendFlows,
    plugins: [
      { name: 'Stripe', enabled: norm.includes('stripe'), keys: { apiKey: '', publishableKey: '' } },
      { name: 'Firebase', enabled: false, keys: { apiKey: '', appId: '' } }
    ],
    generatedFiles: []
  };

  // Compile virtual filetree snap
  const generatedFiles = compileFilesFromBrain(baseBrain);

  return {
    ...baseBrain,
    generatedFiles,
    versions: []
  };
};

const discoveryQuestions = [
  {
    key: 'appName',
    question: 'What is the name of your startup product or application?',
    placeholder: 'e.g. ShopSphere, TaskFlow, ChatNest...'
  },
  {
    key: 'audience',
    question: 'Who are your main target users and what is their primary goal on the platform?',
    placeholder: 'e.g. Software developers tracking bugs, online shoppers buying apparel...'
  },
  {
    key: 'auth',
    question: 'How should users register and log in? Do you need social logins like Google/GitHub, or traditional Email/Password?',
    placeholder: 'e.g. Email/Password + Google Login...'
  },
  {
    key: 'payments',
    question: 'Do you need payment capabilities? (e.g. subscription billing, shopping cart checkouts via Stripe/Razorpay)',
    placeholder: 'e.g. Monthly subscription model powered by Stripe...'
  },
  {
    key: 'admin',
    question: 'Should there be an Admin Panel for administrators to manage users, monitor analytics, and configure global app settings?',
    placeholder: 'e.g. Yes, basic dashboard showing registered users and recent logs...'
  },
  {
    key: 'notifications',
    question: 'Do your users need notifications? If so, what channels? (e.g. In-app bell, email triggers, push alerts)',
    placeholder: 'e.g. In-app bell notifications and email reminders...'
  },
  {
    key: 'uploads',
    question: 'Will users need to upload assets, documents, or screenshots? (e.g. profile pictures, report PDFs)',
    placeholder: 'e.g. Profile photo uploads and product catalog images...'
  },
  {
    key: 'integrations',
    question: 'Are there any third-party services you need to connect? (e.g. Twilio for SMS, Slack hooks, OpenAI API)',
    placeholder: 'e.g. Send Slack alerts on critical errors and use OpenAI for content summary...'
  }
];

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [step, setStep] = useState<AppStep>('landing');
  const [businessIdea, setBusinessIdea] = useState<string>('');
  const [platformType, setPlatformType] = useState<'website' | 'mobile'>('website');
  
  // Discovery
  const [discoveryChat, setDiscoveryChat] = useState<DiscoveryMessage[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [discoveryAnswers, setDiscoveryAnswers] = useState<Record<string, string>>({});
  const [isDiscoveryComplete, setIsDiscoveryComplete] = useState<boolean>(false);
  
  // Brain & VC Stack
  const [projectBrain, setProjectBrain] = useState<ProjectBrain>({
    projectId: '',
    metadata: { name: '', description: '', platformType: 'website' },
    specification: { requirements: [], userRoles: [], authProviders: [] },
    databaseSchema: { tables: [], relations: [] },
    pages: [],
    navigation: [],
    backendFlows: [],
    plugins: [],
    versions: [],
    generatedFiles: []
  });
  const [undoStack, setUndoStack] = useState<Omit<ProjectBrain, 'versions'>[]>([]);
  const [redoStack, setRedoStack] = useState<Omit<ProjectBrain, 'versions'>[]>([]);
  
  // UI states
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<AppContextProps['activeWorkspaceTab']>('pages');
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  
  // Logs & Builds
  const [agentLogs, setAgentLogs] = useState<AgentLog[]>([]);
  const [buildStatus, setBuildStatus] = useState<AppContextProps['buildStatus']>('idle');
  const [buildProgress, setBuildProgress] = useState<number>(0);

  // Initialize PM Message
  useEffect(() => {
    if (step === 'discovery' && discoveryChat.length === 0) {
      setDiscoveryChat([
        {
          id: 'welcome',
          sender: 'ai',
          text: `Hi! I'm your AI Product Manager. Let's design your project step-by-step. Let's start with the first detail:\n\n${discoveryQuestions[0].question}`,
          timestamp: new Date().toLocaleTimeString(),
        }
      ]);
    }
  }, [step]);

  // Sync initial ideas into Project Brain metadata
  useEffect(() => {
    if (businessIdea) {
      setProjectBrain(prev => ({
        ...prev,
        metadata: {
          ...prev.metadata,
          description: businessIdea,
          platformType: platformType
        }
      }));
    }
  }, [businessIdea, platformType]);

  // Intercept generating step to synthesize full custom Project Brain
  useEffect(() => {
    if (step === 'generating') {
      const generated = generateDynamicBrain(businessIdea, discoveryAnswers, platformType);
      setProjectBrain(generated);
    }
  }, [step]);

  const addDiscoveryMessage = (sender: 'ai' | 'user', text: string) => {
    setDiscoveryChat(prev => [
      ...prev,
      {
        id: 'msg_' + Math.random().toString(36).substr(2, 9),
        sender,
        text,
        timestamp: new Date().toLocaleTimeString(),
      }
    ]);
  };

  const saveAnswer = (key: string, value: string) => {
    setDiscoveryAnswers(prev => ({ ...prev, [key]: value }));
  };

  // Helper to commit edits to Project Brain & automatically recompile codebase virtual file tree
  const updateBrain = (updater: (prev: ProjectBrain) => ProjectBrain, commitMessage = 'UI Update') => {
    setProjectBrain(prev => {
      // Create snapshot before update
      const { versions, ...snapshot } = prev;
      setUndoStack(u => [...u, snapshot]);
      setRedoStack([]); // Clear redo stack on new action
      
      const updated = updater(prev);
      
      // Live Codebase recompilation on updates
      const recompiledFiles = compileFilesFromBrain(updated);
      
      const newVersion = {
        id: 'v_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleString(),
        commitMessage,
        author: 'User' as const,
        brainSnapshot: snapshot,
      };
      
      return {
        ...updated,
        generatedFiles: recompiledFiles,
        versions: [newVersion, ...(prev.versions || [])],
      };
    });
  };

  const undo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(u => u.slice(0, -1));
    
    // Save current as redo
    const { versions, ...currentSnapshot } = projectBrain;
    setRedoStack(r => [...r, currentSnapshot]);
    
    setProjectBrain(prev => {
      const rolledBack = {
        ...prev,
        ...previous,
        versions: prev.versions,
      };
      // Recompile file tree matching rollback
      rolledBack.generatedFiles = compileFilesFromBrain(rolledBack);
      return rolledBack;
    });
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack(r => r.slice(0, -1));
    
    const { versions, ...currentSnapshot } = projectBrain;
    setUndoStack(u => [...u, currentSnapshot]);
    
    setProjectBrain(prev => {
      const rolledForward = {
        ...prev,
        ...next,
        versions: prev.versions,
      };
      // Recompile file tree matching rollforward
      rolledForward.generatedFiles = compileFilesFromBrain(rolledForward);
      return rolledForward;
    });
  };

  const restoreVersion = (versionId: string) => {
    const version = projectBrain.versions.find(v => v.id === versionId);
    if (!version) return;
    
    updateBrain(prev => ({
      ...prev,
      ...version.brainSnapshot,
    }), `Restored version: ${version.commitMessage}`);
  };

  const addAgentLog = (agent: AgentLog['agent'], message: string, status: AgentLog['status']) => {
    setAgentLogs(prev => [
      ...prev,
      {
        id: 'log_' + Math.random().toString(36).substr(2, 9),
        agent,
        message,
        status,
        timestamp: new Date().toLocaleTimeString(),
      }
    ]);
  };

  const clearAgentLogs = () => setAgentLogs([]);

  return (
    <AppContext.Provider
      value={{
        step,
        setStep,
        businessIdea,
        setBusinessIdea,
        platformType,
        setPlatformType,
        discoveryChat,
        addDiscoveryMessage,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        discoveryAnswers,
        saveAnswer,
        isDiscoveryComplete,
        setIsDiscoveryComplete,
        discoveryQuestions,
        projectBrain,
        setProjectBrain,
        updateBrain,
        undo,
        redo,
        restoreVersion,
        undoStack,
        redoStack,
        activeWorkspaceTab,
        setActiveWorkspaceTab,
        selectedComponentId,
        setSelectedComponentId,
        previewMode,
        setPreviewMode,
        agentLogs,
        addAgentLog,
        clearAgentLogs,
        buildStatus,
        setBuildStatus,
        buildProgress,
        setBuildProgress
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};

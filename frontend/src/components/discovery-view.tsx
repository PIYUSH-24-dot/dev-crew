'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/lib/store';
import { Bot, User, Send, ArrowRight, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';

export const DiscoveryView: React.FC = () => {
  const {
    businessIdea,
    platformType,
    discoveryChat,
    addDiscoveryMessage,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    discoveryAnswers,
    saveAnswer,
    isDiscoveryComplete,
    setIsDiscoveryComplete,
    discoveryQuestions,
    setStep
  } = useApp();

  const [inputVal, setInputVal] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [discoveryChat]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const answer = inputVal.trim();
    const currentQuestion = discoveryQuestions[currentQuestionIndex];
    
    // 1. Save answer in store
    saveAnswer(currentQuestion.key, answer);
    
    // 2. Add user reply to chat
    addDiscoveryMessage('user', answer);
    setInputVal('');

    // 3. Queue next question or complete discovery
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < discoveryQuestions.length) {
      setCurrentQuestionIndex(nextIndex);
      
      // AI typing indicator delay
      setTimeout(() => {
        addDiscoveryMessage(
          'ai',
          `Got it. Next question:\n\n${discoveryQuestions[nextIndex].question}`
        );
      }, 700);
    } else {
      setIsDiscoveryComplete(true);
      setTimeout(() => {
        addDiscoveryMessage(
          'ai',
          `Thank you! I have gathered all necessary information. I have compiled the complete Product Specification. Please review it in the right-side panel and click "Confirm & Generate" when you are ready.`
        );
      }, 700);
    }
  };

  // Compile Live Markdown Specification based on current answers
  const compileSpec = () => {
    return `# Product Specification: ${platformType === 'website' ? 'Web Platform' : 'Mobile Application'}

## 1. Executive Summary
- **Original Idea:** ${businessIdea}
- **Platform Type:** ${platformType === 'website' ? 'Web Responsive SaaS' : 'React Native iOS/Android App'}

## 2. User & Target Audience
${discoveryAnswers.audience ? `- **Audience details:** ${discoveryAnswers.audience}` : '_Waiting for answer..._'}

## 3. Core Features & Architecture
- **Authentication:** ${
      discoveryAnswers.auth 
        ? discoveryAnswers.auth 
        : '_Waiting for answer..._'
    }
- **Payments:** ${
      discoveryAnswers.payments 
        ? discoveryAnswers.payments 
        : '_Waiting for answer..._'
    }
- **Admin Dashboard:** ${
      discoveryAnswers.admin 
        ? discoveryAnswers.admin 
        : '_Waiting for answer..._'
    }

## 4. Workflows & Channels
- **Notification Stack:** ${
      discoveryAnswers.notifications 
        ? discoveryAnswers.notifications 
        : '_Waiting for answer..._'
    }
- **Asset Uploads:** ${
      discoveryAnswers.uploads 
        ? discoveryAnswers.uploads 
        : '_Waiting for answer..._'
    }
- **Integrations:** ${
      discoveryAnswers.integrations 
        ? discoveryAnswers.integrations 
        : '_Waiting for answer..._'
    }

## 5. Security & Verification
- Strict Session Validation
- SSL/TLS encryption & HTTPS enforcement
- Automatic DB indexing on query keys
`;
  };

  const handleConfirmBuild = () => {
    setStep('generating');
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
      {/* Left Chat Area */}
      <div className="flex-1 flex flex-col h-full border-r border-zinc-900">
        {/* Header */}
        <div className="h-16 border-b border-zinc-900 px-6 flex items-center justify-between bg-zinc-900/20 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-600/10 border border-purple-500/20 flex items-center justify-center">
              <Bot className="w-4.5 h-4.5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">AI Product Manager</h2>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Discovery Phase</p>
            </div>
          </div>
          <div className="text-xs bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full text-zinc-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
            Step {currentQuestionIndex + 1} of {discoveryQuestions.length}
          </div>
        </div>

        {/* Message Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-dot-pattern">
          {discoveryChat.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-4 max-w-2xl ${
                msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-zinc-800 border border-zinc-700'
                    : 'bg-purple-600/20 border border-purple-500/30'
                }`}
              >
                {msg.sender === 'user' ? (
                  <User className="w-4 h-4 text-zinc-300" />
                ) : (
                  <Bot className="w-4 h-4 text-purple-400" />
                )}
              </div>
              <div className="space-y-1.5">
                <div
                  className={`p-4 rounded-xl text-sm leading-relaxed border ${
                    msg.sender === 'user'
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-200'
                      : 'bg-zinc-950/80 border-zinc-900/50 text-zinc-300'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
                <p className="text-[10px] text-zinc-600 px-1">{msg.timestamp}</p>
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Message Input Box */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-900/10">
          {!isDiscoveryComplete ? (
            <form onSubmit={handleSend} className="relative flex items-center">
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={discoveryQuestions[currentQuestionIndex].placeholder}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3.5 pl-4 pr-12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500/50 transition-colors"
              />
              <button
                type="submit"
                disabled={!inputVal.trim()}
                className="absolute right-2 p-2.5 rounded-lg bg-zinc-800 hover:bg-purple-600 text-zinc-400 hover:text-white disabled:opacity-40 disabled:hover:bg-zinc-800 disabled:hover:text-zinc-400 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="flex justify-center py-2">
              <button
                type="button"
                onClick={handleConfirmBuild}
                className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-purple-600/25 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirm & Start Build
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Specification Panel */}
      <div className="w-96 flex flex-col h-full bg-zinc-950 border-l border-zinc-900">
        <div className="h-16 border-b border-zinc-900 px-6 flex items-center justify-between bg-zinc-900/10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-semibold">Live Product Spec</h3>
          </div>
          <span className="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md font-mono">
            SPEC_V1.0
          </span>
        </div>

        {/* Spec Content Render */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 font-sans text-sm text-zinc-400 leading-relaxed select-text">
          <div className="glass-panel p-4 rounded-xl border border-zinc-900 prose prose-invert max-w-none text-xs">
            {compileSpec().split('\n').map((line, idx) => {
              if (line.startsWith('# ')) {
                return <h1 key={idx} className="text-base font-bold text-white mb-4 mt-2">{line.replace('# ', '')}</h1>;
              }
              if (line.startsWith('## ')) {
                return <h2 key={idx} className="text-xs font-semibold text-purple-400 border-b border-zinc-900 pb-1 mb-2 mt-4">{line.replace('## ', '')}</h2>;
              }
              if (line.startsWith('- ')) {
                const parts = line.replace('- ', '').split(':');
                if (parts.length > 1) {
                  return (
                    <div key={idx} className="mb-2 pl-2 border-l border-zinc-800">
                      <span className="text-white font-medium">{parts[0]}:</span>
                      <span className="text-zinc-400">{parts.slice(1).join(':')}</span>
                    </div>
                  );
                }
                return <p key={idx} className="text-zinc-300 ml-2 mb-1">▪ {line.replace('- ', '')}</p>;
              }
              if (line.trim() === '') return <div key={idx} className="h-2" />;
              return <p key={idx} className="text-zinc-400">{line}</p>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/lib/store';
import { Sparkles, Upload, Image as ImageIcon, Mic, ArrowRight, Laptop, Smartphone, FileUp } from 'lucide-react';

export const LandingView: React.FC = () => {
  const { setStep, businessIdea, setBusinessIdea, platformType, setPlatformType } = useApp();
  const [isRecording, setIsRecording] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessIdea.trim()) return;
    setStep('discovery');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'file' | 'image') => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const name = files[0].name;
      setAttachments(prev => [...prev, `${type === 'image' ? '🖼️' : '📁'} ${name}`]);
    }
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setTimeout(() => {
        setBusinessIdea(businessIdea + (businessIdea ? ' ' : '') + '[Audio transcript: Add user authentication and Stripe payment integration]');
        setIsRecording(false);
      }, 3000);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center px-4 overflow-hidden bg-zinc-950 bg-grid-pattern">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse-glow" />
      
      <div className="w-full max-w-2xl z-10 flex flex-col items-center">
        {/* Logo / Title */}
        <div className="flex items-center gap-2 mb-8 animate-float">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            AI Software Engineer
          </span>
        </div>

        {/* Core Input box */}
        <form onSubmit={handleSubmit} className="w-full glass-panel rounded-2xl p-4 shadow-2xl shadow-black/80 border border-zinc-800/80">
          <div className="relative">
            <textarea
              value={businessIdea}
              onChange={(e) => setBusinessIdea(e.target.value)}
              placeholder="What do you want to build?"
              className="w-full h-32 bg-transparent text-white placeholder-zinc-500 text-lg border-0 focus:ring-0 focus:outline-none resize-none pr-12 pt-2 px-2"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            {businessIdea.trim() && (
              <button
                type="submit"
                className="absolute bottom-2 right-2 p-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-all shadow-md shadow-purple-600/30 flex items-center justify-center"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Attachments view */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-2 py-3 border-t border-zinc-900">
              {attachments.map((item, idx) => (
                <div key={idx} className="bg-zinc-900 border border-zinc-800 text-xs px-2.5 py-1 rounded-md text-zinc-300 flex items-center gap-1.5">
                  {item}
                </div>
              ))}
            </div>
          )}

          {/* Bottom control bar */}
          <div className="flex items-center justify-between pt-3 border-t border-zinc-900">
            {/* Input selectors */}
            <div className="flex gap-1">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'file')}
              />
              <input
                type="file"
                accept="image/*"
                ref={imageInputRef}
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'image')}
              />
              
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors flex items-center gap-1.5 text-xs font-medium"
                title="Upload files"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Upload Files</span>
              </button>

              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="p-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors flex items-center gap-1.5 text-xs font-medium"
                title="Upload images"
              >
                <ImageIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Upload Images</span>
              </button>

              <button
                type="button"
                onClick={toggleRecording}
                className={`p-2.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium ${
                  isRecording 
                    ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
                title="Voice input"
              >
                <Mic className={`w-4 h-4 ${isRecording ? 'animate-pulse' : ''}`} />
                <span className="hidden sm:inline">{isRecording ? 'Listening...' : 'Voice'}</span>
              </button>
            </div>

            {/* Platform type selector */}
            <div className="flex items-center bg-zinc-950 p-1 rounded-lg border border-zinc-900">
              <button
                type="button"
                onClick={() => setPlatformType('website')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                  platformType === 'website'
                    ? 'bg-zinc-900 text-white border border-zinc-800'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" />
                Website
              </button>
              <button
                type="button"
                onClick={() => setPlatformType('mobile')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all ${
                  platformType === 'mobile'
                    ? 'bg-zinc-900 text-white border border-zinc-800'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Mobile App
              </button>
            </div>
          </div>
        </form>

        {/* Prompt suggestions / templates */}
        <div className="mt-8 flex flex-col items-center gap-2.5 w-full">
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-semibold">Or start with a blueprint</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              'SaaS CRM with lead kanban and pipeline tracking',
              'E-commerce marketplace with cart and Stripe checkout',
              'Real-time chat client with channel threads and files',
              'Fitness scheduler with user roles and daily logging'
            ].map((blueprint, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setBusinessIdea(blueprint)}
                className="text-xs bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-white px-3.5 py-2 rounded-full transition-all"
              >
                {blueprint}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

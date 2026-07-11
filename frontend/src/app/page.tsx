'use client';

import React from 'react';
import { useApp } from '@/lib/store';
import { LandingView } from '@/components/landing-view';
import { DiscoveryView } from '@/components/discovery-view';
import { GenerationView } from '@/components/generation-view';
import { WorkspaceView } from '@/components/workspace-view';

export default function Home() {
  const { step } = useApp();

  switch (step) {
    case 'landing':
      return <LandingView />;
    case 'discovery':
      return <DiscoveryView />;
    case 'generating':
      return <GenerationView />;
    case 'workspace':
      return <WorkspaceView />;
    default:
      return <LandingView />;
  }
}

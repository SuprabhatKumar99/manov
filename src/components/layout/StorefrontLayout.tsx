import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { LuxuryHeader } from './LuxuryHeader';
import { LuxuryFooter } from './LuxuryFooter';
import { PresentationMode } from './PresentationMode';

export const StorefrontLayout: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal overflow-x-hidden">
      <LuxuryHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <LuxuryFooter />
      <PresentationMode />
    </div>
  );
};

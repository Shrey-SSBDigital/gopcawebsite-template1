import React from 'react';
import { useNavigate } from '@tanstack/react-router';

export const PageShell = ({ section = 'GOPCA Directorate', label, children }) => {
  const navigate = useNavigate();

  return (
    <div className="py-12 sm:py-16 bg-[#FAF8F5] gopca-page-enter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs text-[#8C6D37] uppercase tracking-widest font-semibold mb-4">
          <button
            onClick={() => {
              navigate({ to: '/' });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:underline"
          >
            Home
          </button>
          <span>/</span>
          <span>{section}</span>
          <span>/</span>
          <span className="text-[#18231C] capitalize">{label}</span>
        </div>
        {children}
      </div>
    </div>
  );
};

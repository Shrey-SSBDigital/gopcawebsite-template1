import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ message = 'Loading...', fullScreen = false }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-[#1B3826] ${
        fullScreen ? 'min-h-[60vh] py-20' : 'py-14'
      }`}
    >
      <Loader2 className="w-7 h-7 animate-spin text-[#8C6D37]" />
      <p className="text-xs font-medium tracking-wide text-[#526055]">{message}</p>
    </div>
  );
};

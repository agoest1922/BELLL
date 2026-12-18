import React, { useState } from 'react';
import { Bell } from 'lucide-react';

interface SchoolCrestProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SchoolCrest: React.FC<SchoolCrestProps> = ({ size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm'
      ? 'h-10 w-10'
      : size === 'lg'
        ? 'h-20 w-20 sm:h-24 sm:w-24'
        : 'h-12 w-12';

  if (imgError) {
    return (
      <div
        className={`${dims} ${className} flex shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-[#1E40AF] text-amber-300`}
        aria-label="Logo SD Negeri 1 Ngantru"
      >
        <Bell className="h-1/2 w-1/2" />
      </div>
    );
  }

  return (
    <img
      src="/src/assets/images/sdn1_ngantru_crest_1797599002807.jpg"
      alt="Logo SD Negeri 1 Ngantru"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${dims} ${className} shrink-0 rounded-xl border border-amber-400/40 bg-[#0A192F] object-cover`}
    />
  );
};

import React, { useState } from 'react';
import { Shield } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-deep-system-gradient border border-[#29384A] text-[#8291A5] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shield className="w-7 h-7 text-[#37B7FF]/70 mb-1.5" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#B7C3D2] px-2 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

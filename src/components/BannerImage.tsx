import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface BannerImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  scrimClassName?: string;
  priority?: boolean;
}

export function BannerImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'GetTogether Celebration',
  scrimClassName,
  priority = false,
}: BannerImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#2b0910]">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className={className}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#6d1220] via-[#4a0c16] to-[#2b0910] text-[#f8efdb] p-6 text-center">
          <Sparkles className="w-7 h-7 text-[#dcba6d]" aria-hidden="true" />
          <span className="font-serif text-lg font-semibold tracking-tight">
            {fallbackTitle}
          </span>
        </div>
      )}
      {scrimClassName ? <div className={scrimClassName} aria-hidden="true" /> : null}
    </div>
  );
}

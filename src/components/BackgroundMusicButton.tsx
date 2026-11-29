import { Volume2, VolumeX } from 'lucide-react';

interface BackgroundMusicButtonProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export function BackgroundMusicButton({
  isPlaying,
  onToggle,
}: BackgroundMusicButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? 'Turn background music off' : 'Turn background music on'}
      className={`fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border shadow-lg transition-all cursor-pointer whitespace-nowrap ${
        isPlaying
          ? 'bg-[#4a0c16] text-white border-[#dcba6d]'
          : 'bg-white text-[#211a1c] border-[#e9e1e2] hover:border-[#6d1220]'
      }`}
    >
      {isPlaying ? (
        <Volume2 className="w-4 h-4 text-[#dcba6d] shrink-0" aria-hidden="true" />
      ) : (
        <VolumeX className="w-4 h-4 text-[#6d1220] shrink-0" aria-hidden="true" />
      )}
      <span className="text-xs font-semibold">
        {isPlaying ? 'Music On' : 'Music Off'}
      </span>
    </button>
  );
}

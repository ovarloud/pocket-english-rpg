import { useEffect, useState } from 'react';
import { isSpeechSupported, speakEnglish, stopSpeech } from '../services/tts';
import { TurtleIcon, VolumeIcon } from './Icons';

export function AudioButton({
  text,
  enabled = true,
  defaultSlow = false,
  compact = false,
}: {
  text: string;
  enabled?: boolean;
  defaultSlow?: boolean;
  compact?: boolean;
}) {
  const [playingMode, setPlayingMode] = useState<'normal' | 'slow' | null>(null);
  const supported = isSpeechSupported() && enabled;

  useEffect(() => {
    return () => {
      if (playingMode) stopSpeech();
    };
  }, [playingMode]);

  if (!supported) return null;

  const play = (slow: boolean) => {
    const mode = slow ? 'slow' : 'normal';
    if (playingMode === mode) {
      stopSpeech();
      setPlayingMode(null);
      return;
    }
    setPlayingMode(mode);
    speakEnglish(text, {
      slow,
      onStart: () => setPlayingMode(mode),
      onEnd: () => setPlayingMode(null),
    });
  };

  return (
    <>
      <button
        type="button"
        className={`micro-btn ${playingMode === (defaultSlow ? 'slow' : 'normal') ? 'playing' : ''}`}
        onClick={() => play(defaultSlow)}
        aria-label="Écouter en anglais"
      >
        <VolumeIcon size={14} />
        <span>{compact ? (defaultSlow ? '0.8x' : 'Écouter') : 'Écouter'}</span>
      </button>
      <button
        type="button"
        className={`micro-btn ${playingMode === (defaultSlow ? 'normal' : 'slow') ? 'playing' : ''}`}
        onClick={() => play(!defaultSlow)}
        aria-label={defaultSlow ? 'Écouter vitesse normale' : 'Écouter plus lentement'}
      >
        <TurtleIcon size={13} />
        <span>{defaultSlow ? '1.0x' : '0.8x'}</span>
      </button>
    </>
  );
}

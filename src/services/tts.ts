/**
 * Service local de synthèse vocale (Web Speech API) — 100 % côté appareil, zéro réseau.
 * Sélectionne en priorité une voix anglaise britannique (en-GB), puis en-US, puis en.
 * Gère les spécificités iOS Safari (getVoices() asynchrone, déclenchement par geste utilisateur).
 */

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getPreferredEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;

  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const normalized = voices.map((v) => ({
      voice: v,
      lang: (v.lang || '').toLowerCase().replace('_', '-'),
      name: (v.name || '').toLowerCase(),
    }));

    // Prefer natural-sounding UK voices if available on iOS/Android
    const exactGb =
      normalized.find((v) => v.lang === 'en-gb' && (v.name.includes('serena') || v.name.includes('kate') || v.name.includes('daniel') || v.name.includes('martha') || v.name.includes('google'))) ??
      normalized.find((v) => v.lang === 'en-gb') ??
      normalized.find((v) => v.lang.startsWith('en-gb'));

    if (exactGb) return exactGb.voice;

    const us =
      normalized.find((v) => v.lang === 'en-us') ??
      normalized.find((v) => v.lang.startsWith('en-us'));

    if (us) return us.voice;

    const anyEn = normalized.find((v) => v.lang.startsWith('en'));
    return anyEn?.voice ?? null;
  } catch {
    return null;
  }
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors on restricted browsers
  }
}

export function speakEnglish(
  text: string,
  options: { slow?: boolean; onStart?: () => void; onEnd?: () => void } = {},
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    options.onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();

    const utterance = new window.SpeechSynthesisUtterance(text.trim());
    const voice = getPreferredEnglishVoice();
    utterance.lang = voice?.lang || 'en-GB';
    if (voice) {
      utterance.voice = voice;
    }
    utterance.rate = options.slow ? 0.8 : 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options.onEnd?.();
    return false;
  }
}

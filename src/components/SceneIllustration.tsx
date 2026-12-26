import type { SceneId } from '../types/game';

export function SceneIllustration({
  scene,
  variant = 'thumb',
}: {
  scene: SceneId;
  variant?: 'thumb' | 'banner';
}) {
  const isBanner = variant === 'banner';
  const viewBox = isBanner ? '0 0 320 200' : '0 0 120 120';

  if (scene === 'coffee') {
    return (
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100%" height="100%" fill="#F6EAE0" />
        {isBanner ? (
          <>
            <rect x="0" y="140" width="320" height="60" fill="#E4CEBC" />
            <rect x="40" y="28" width="240" height="118" rx="18" fill="#0F766E" opacity="0.12" />
            <path d="M90 120h100v12a26 26 0 0 1-26 26h-48a26 26 0 0 1-26-26v-12z" fill="#FAF8F4" stroke="#7C4A26" strokeWidth="5" />
            <rect x="90" y="88" width="100" height="44" rx="10" fill="#FFFFFF" stroke="#7C4A26" strokeWidth="5" />
            <path d="M190 98h14a14 14 0 0 1 0 28h-14" fill="none" stroke="#7C4A26" strokeWidth="5" />
            <path d="M122 72c0-10 8-10 8-20M148 72c0-10 8-10 8-20" fill="none" stroke="#C23B5A" strokeWidth="4" strokeLinecap="round" />
            <circle cx="232" cy="134" r="24" fill="#D97706" />
            <path d="M210 130c6-18 38-18 44 0" fill="#7C4A26" />
            <circle cx="226" cy="118" r="3" fill="#2C4A7A" />
            <circle cx="239" cy="121" r="3" fill="#2C4A7A" />
            <circle cx="233" cy="113" r="3" fill="#2C4A7A" />
          </>
        ) : (
          <>
            <rect x="0" y="82" width="120" height="38" fill="#E4CEBC" />
            <rect x="28" y="42" width="54" height="46" rx="10" fill="#FFFFFF" stroke="#7C4A26" strokeWidth="4" />
            <path d="M82 52h9a10 10 0 0 1 0 20h-9" fill="none" stroke="#7C4A26" strokeWidth="4" />
            <rect x="33" y="48" width="44" height="10" rx="5" fill="#C48F65" />
            <path d="M46 31c0-6 6-6 6-12M62 31c0-6 6-6 6-12" fill="none" stroke="#C23B5A" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="88" cy="88" r="14" fill="#D97706" opacity="0.9" />
            <circle cx="88" cy="82" r="4" fill="#2C4A7A" />
          </>
        )}
      </svg>
    );
  }

  if (scene === 'airport') {
    return (
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100%" height="100%" fill="#E7EFF8" />
        {isBanner ? (
          <>
            <rect x="0" y="148" width="320" height="52" fill="#D1DFEE" />
            <path d="M40 60l110-18 14-20 12 2-6 24 44-4 10 12-46 10-8 24-12-1 2-20-90 12z" fill="#2C4A7A" />
            <rect x="128" y="88" width="76" height="72" rx="12" fill="#1E3559" />
            <rect x="148" y="70" width="36" height="18" rx="6" fill="none" stroke="#1E3559" strokeWidth="5" />
            <rect x="142" y="102" width="12" height="44" rx="4" fill="#2C4A7A" />
            <rect x="178" y="102" width="12" height="44" rx="4" fill="#2C4A7A" />
            <path d="M198 90c14 2 22 10 26 24l-14 6c-4-10-8-18-16-24z" fill="#C23B5A" />
            <circle cx="144" cy="162" r="7" fill="#181E2C" />
            <circle cx="188" cy="162" r="7" fill="#181E2C" />
          </>
        ) : (
          <>
            <rect x="0" y="88" width="120" height="32" fill="#CFDDEE" />
            <rect x="34" y="42" width="52" height="52" rx="10" fill="#2C4A7A" />
            <rect x="48" y="28" width="24" height="14" rx="4" fill="none" stroke="#1E3559" strokeWidth="4" />
            <rect x="44" y="54" width="8" height="30" rx="3" fill="#476A9E" />
            <rect x="68" y="54" width="8" height="30" rx="3" fill="#476A9E" />
            <path d="M68 28c14 0 22 8 24 18l-10 4c-2-8-6-13-14-16z" fill="#C23B5A" />
            <circle cx="46" cy="96" r="5" fill="#181E2C" />
            <circle cx="74" cy="96" r="5" fill="#181E2C" />
          </>
        )}
      </svg>
    );
  }

  if (scene === 'market') {
    return (
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100%" height="100%" fill="#FCECF0" />
        {isBanner ? (
          <>
            <rect x="0" y="148" width="320" height="52" fill="#F2D4DD" />
            <path d="M40 34h240l-14 34H54L40 34z" fill="#C23B5A" />
            <path d="M88 34h48l-6 34H82l6-34zM184 34h48l-6 34h-48l6-34z" fill="#FAF8F4" />
            <rect x="92" y="90" width="66" height="68" rx="10" fill="#FAF8F4" stroke="#181E2C" strokeWidth="4" />
            <path d="M110 90a15 15 0 0 1 30 0" fill="none" stroke="#181E2C" strokeWidth="4" />
            <circle cx="125" cy="126" r="14" fill="#0F766E" opacity="0.85" />
            <rect x="174" y="98" width="58" height="60" rx="10" fill="#D97706" stroke="#181E2C" strokeWidth="4" />
            <path d="M190 98a13 13 0 0 1 26 0" fill="none" stroke="#181E2C" strokeWidth="4" />
            <circle cx="203" cy="130" r="10" fill="#FAF8F4" />
          </>
        ) : (
          <>
            <path d="M10 18h100l-8 24H18L10 18z" fill="#C23B5A" />
            <path d="M36 18h20l-2 24H34l2-24zM72 18h20l-4 24H68l4-24z" fill="#FAF8F4" />
            <rect x="34" y="54" width="52" height="50" rx="8" fill="#FAF8F4" stroke="#181E2C" strokeWidth="3.5" />
            <path d="M47 54a13 13 0 0 1 26 0" fill="none" stroke="#181E2C" strokeWidth="3.5" />
            <circle cx="60" cy="79" r="12" fill="#0F766E" />
            <path d="M60 72l2.5 5 5 .8-3.6 3.5.9 5L60 84l-4.8 2.3.9-5-3.6-3.5 5-.8L60 72z" fill="#FAF8F4" />
          </>
        )}
      </svg>
    );
  }

  if (scene === 'message') {
    return (
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100%" height="100%" fill="#E6F4F1" />
        {isBanner ? (
          <>
            <rect x="52" y="34" width="148" height="72" rx="20" fill="#FFFFFF" stroke="#0F766E" strokeWidth="4" />
            <rect x="72" y="56" width="90" height="10" rx="5" fill="#B6DDD6" />
            <rect x="72" y="76" width="60" height="10" rx="5" fill="#B6DDD6" />
            <rect x="122" y="114" width="148" height="60" rx="20" fill="#0F766E" />
            <rect x="142" y="132" width="102" height="9" rx="4.5" fill="#FFFFFF" opacity="0.9" />
            <rect x="142" y="149" width="64" height="9" rx="4.5" fill="#FFFFFF" opacity="0.7" />
            <circle cx="242" cy="56" r="20" fill="#C23B5A" />
            <path d="M234 56l6 6 11-12" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <rect x="16" y="24" width="64" height="36" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="3.5" />
            <rect x="28" y="38" width="38" height="6" rx="3" fill="#B6DDD6" />
            <rect x="38" y="64" width="66" height="36" rx="12" fill="#0F766E" />
            <rect x="50" y="78" width="42" height="6" rx="3" fill="#FFFFFF" />
            <circle cx="90" cy="30" r="12" fill="#C23B5A" />
            <path d="M85 30l4 4 7-8" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
    );
  }

  if (scene === 'tube') {
    return (
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100%" height="100%" fill="#E9EEF6" />
        {isBanner ? (
          <>
            <circle cx="160" cy="100" r="56" fill="none" stroke="#C23B5A" strokeWidth="22" />
            <rect x="66" y="83" width="188" height="34" rx="10" fill="#1E3A8A" />
            <rect x="102" y="96" width="116" height="8" rx="4" fill="#FAF8F4" />
          </>
        ) : (
          <>
            <circle cx="60" cy="60" r="34" fill="none" stroke="#C23B5A" strokeWidth="14" />
            <rect x="14" y="49" width="92" height="22" rx="6" fill="#1E3A8A" />
            <rect x="30" y="57" width="60" height="6" rx="3" fill="#FAF8F4" />
          </>
        )}
      </svg>
    );
  }

  if (scene === 'penpal') {
    return (
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100%" height="100%" fill="#EEF4EC" />
        {isBanner ? (
          <>
            <path d="M96 118a64 64 0 0 1 128 0" fill="none" stroke="#3F6A4A" strokeWidth="14" strokeLinecap="round" />
            <rect x="78" y="106" width="34" height="54" rx="14" fill="#3F6A4A" />
            <rect x="208" y="106" width="34" height="54" rx="14" fill="#3F6A4A" />
            <circle cx="160" cy="96" r="24" fill="#D97706" opacity="0.22" />
            <path d="M160 80l4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9z" fill="#C23B5A" />
          </>
        ) : (
          <>
            <path d="M30 68a30 30 0 0 1 60 0" fill="none" stroke="#3F6A4A" strokeWidth="9" strokeLinecap="round" />
            <rect x="20" y="60" width="18" height="30" rx="8" fill="#3F6A4A" />
            <rect x="82" y="60" width="18" height="30" rx="8" fill="#3F6A4A" />
            <path d="M60 48l3.5 8 8 3.5-8 3.5L60 71l-3.5-8-8-3.5 8-3.5L60 48z" fill="#C23B5A" />
          </>
        )}
      </svg>
    );
  }

  if (scene === 'restaurant') {
    return (
      <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="100%" height="100%" fill="#FDF3E3" />
        {isBanner ? (
          <>
            <circle cx="160" cy="106" r="66" fill="#FFFFFF" stroke="#D97706" strokeWidth="5" />
            <circle cx="160" cy="106" r="48" fill="#FAF8F4" stroke="#E8DFCE" strokeWidth="3" />
            <path d="M126 112c0-20 15-34 34-34s34 14 34 34H126z" fill="#D97706" />
            <rect x="122" y="114" width="76" height="9" rx="4" fill="#3F6A4A" />
            <rect x="124" y="125" width="72" height="10" rx="5" fill="#7C4A26" />
            <rect x="126" y="137" width="68" height="10" rx="5" fill="#D97706" />
          </>
        ) : (
          <>
            <circle cx="60" cy="60" r="42" fill="#FFFFFF" stroke="#D97706" strokeWidth="4" />
            <path d="M36 62c0-14 11-24 24-24s24 10 24 24H36z" fill="#D97706" />
            <rect x="33" y="64" width="54" height="7" rx="3.5" fill="#3F6A4A" />
            <rect x="34" y="73" width="52" height="8" rx="4" fill="#7C4A26" />
          </>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox={viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="100%" height="100%" fill="#F2ECF6" />
      {isBanner ? (
        <>
          <rect x="64" y="42" width="192" height="118" rx="16" fill="#2C4A7A" />
          <rect x="78" y="56" width="164" height="90" rx="10" fill="#FAF8F4" />
          <polygon points="146,80 146,122 186,101" fill="#C23B5A" />
          <circle cx="88" cy="172" r="10" fill="#D97706" />
          <circle cx="232" cy="172" r="10" fill="#D97706" />
        </>
      ) : (
        <>
          <rect x="20" y="26" width="80" height="68" rx="12" fill="#2C4A7A" />
          <rect x="29" y="36" width="62" height="48" rx="7" fill="#FAF8F4" />
          <polygon points="52,47 52,73 74,60" fill="#C23B5A" />
        </>
      )}
    </svg>
  );
}

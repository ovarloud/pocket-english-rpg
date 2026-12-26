import { getAvatarById } from '../data/avatars';

export function AvatarBadge({
  avatarId,
  size = 48,
}: {
  avatarId: string;
  size?: number;
}) {
  const av = getAvatarById(avatarId);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.34),
        background: av.bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: 'inset 0 0 0 1px rgba(24,30,44,0.06)',
      }}
      aria-label={av.label}
    >
      <svg
        width={Math.round(size * 0.56)}
        height={Math.round(size * 0.56)}
        viewBox="0 0 24 24"
        fill="none"
        stroke={av.fg}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {av.motif === 'compass' && (
          <>
            <circle cx="12" cy="12" r="9.5" />
            <polygon points="16 8 13.8 13.8 8 16 10.2 10.2 16 8" fill={av.accent} stroke={av.accent} strokeWidth="1" />
          </>
        )}
        {av.motif === 'camera' && (
          <>
            <path d="M4 8h3l2-2h6l2 2h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" />
            <circle cx="12" cy="14" r="3.5" stroke={av.accent} />
          </>
        )}
        {av.motif === 'headphones' && (
          <>
            <path d="M4 13a8 8 0 0 1 16 0" />
            <rect x="3" y="13" width="4" height="6" rx="1.5" fill={av.accent} stroke={av.fg} />
            <rect x="17" y="13" width="4" height="6" rx="1.5" fill={av.accent} stroke={av.fg} />
          </>
        )}
        {av.motif === 'tea' && (
          <>
            <path d="M17 9h1a3 3 0 0 1 0 6h-1" />
            <path d="M4 9h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9z" />
            <path d="M8 4v2M12 4v2" stroke={av.accent} />
          </>
        )}
        {av.motif === 'sparkles' && (
          <>
            <path d="M12 3l2.2 6L20 11l-5.8 2L12 19l-2.2-6L4 11l5.8-2L12 3z" fill={av.accent} stroke={av.accent} strokeWidth="1" />
            <circle cx="19" cy="5" r="1.5" fill={av.fg} stroke="none" />
          </>
        )}
        {av.motif === 'vinyl' && (
          <>
            <circle cx="12" cy="12" r="9.5" />
            <circle cx="12" cy="12" r="3.5" fill={av.accent} stroke={av.accent} />
          </>
        )}
        {av.motif === 'glasses' && (
          <>
            <circle cx="7" cy="13" r="3.5" />
            <circle cx="17" cy="13" r="3.5" />
            <path d="M10.5 13h3M3.5 13L2 10M20.5 13L22 10" stroke={av.accent} />
          </>
        )}
        {av.motif === 'passport' && (
          <>
            <rect x="5" y="3" width="14" height="18" rx="2.5" />
            <circle cx="12" cy="11" r="3.5" stroke={av.accent} />
            <path d="M9 17h6" />
          </>
        )}
      </svg>
    </div>
  );
}

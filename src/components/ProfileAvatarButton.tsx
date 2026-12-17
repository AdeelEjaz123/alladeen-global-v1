import type { User } from '@supabase/supabase-js';

type ProfileAvatarButtonProps = {
  user: User;
  onClick: () => void;
};

export default function ProfileAvatarButton({ user, onClick }: ProfileAvatarButtonProps) {
  const avatarUrl =
    typeof user.user_metadata?.avatar_url === 'string'
      ? user.user_metadata.avatar_url
      : typeof user.user_metadata?.picture === 'string'
        ? user.user_metadata.picture
        : null;

  const displayName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name.trim()) ||
    user.email?.split('@')[0] ||
    'User';

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'U';

  return (
    <div className="relative group">
      <button
        type="button"
        onClick={onClick}
        aria-label={`Open profile for ${displayName}`}
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-[#DCE5DA] bg-[#EFF8EC] text-sm font-bold text-[#108A00] transition-all hover:border-[#108A00] hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#108A00]"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </button>

      {/* Hover Card: Profile Pic + Name */}
      <div
        role="tooltip"
        className="pointer-events-none invisible absolute right-0 top-full z-50 mt-2 w-56 translate-y-1 rounded-2xl border border-[#DCE5DA] bg-white p-3 opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DCE5DA] bg-[#EFF8EC] text-sm font-bold text-[#108A00]">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#17211B]">{displayName}</p>
            <p className="truncate text-[11px] font-medium text-[#108A00]">Click to open profile</p>
          </div>
        </div>
      </div>
    </div>
  );
}

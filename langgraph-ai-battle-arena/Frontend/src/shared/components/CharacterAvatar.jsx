/**
 * Custom tactile geometric character avatars for the two fighters and the judge.
 */
export default function CharacterAvatar({ character, size = 'md' }) {
  const dims = size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-9 h-9' : 'w-12 h-12'

  if (character === 'atlas') {
    return (
      <div
        className={`${dims} rounded-2xl bg-atlas-soft border-2 border-atlas flex items-center justify-center shrink-0`}
        aria-label="Atlas Avatar"
      >
        <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" fill="none">
          <rect x="10" y="10" width="28" height="28" rx="10" fill="#D96B52" />
          <path d="M15 21C15 18.7909 16.7909 17 19 17H29C31.2091 17 33 18.7909 33 21V24C33 25.1046 32.1046 26 31 26H17C15.8954 26 15 25.1046 15 24V21Z" fill="#F4EFEA" />
          <circle cx="20.5" cy="21.5" r="2" fill="#141210" />
          <circle cx="27.5" cy="21.5" r="2" fill="#141210" />
          <path d="M20 31H28" stroke="#F4EFEA" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 6V11" stroke="#D96B52" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
    )
  }

  if (character === 'nova') {
    return (
      <div
        className={`${dims} rounded-2xl bg-nova-soft border-2 border-nova flex items-center justify-center shrink-0`}
        aria-label="Nova Avatar"
      >
        <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" fill="none">
          <circle cx="24" cy="24" r="15" fill="#4E9491" />
          <path d="M14 23C14 17.4772 18.4772 13 24 13C29.5228 13 34 17.4772 34 23V25C34 29.4183 30.4183 33 26 33H22C17.5817 33 14 29.4183 14 25V23Z" fill="#F4EFEA" />
          <circle cx="20" cy="23" r="2" fill="#141210" />
          <circle cx="28" cy="23" r="2" fill="#141210" />
          <path d="M21 28C22 29.2 26 29.2 27 28" stroke="#4E9491" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 6L26.5 11H21.5L24 6Z" fill="#E0A43B" />
        </svg>
      </div>
    )
  }

  return (
    <div
      className={`${dims} rounded-2xl bg-judge-soft border-2 border-judge flex items-center justify-center shrink-0`}
      aria-label="The Arbiter Avatar"
    >
      <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" fill="none">
        <rect x="9" y="11" width="30" height="27" rx="9" fill="#E0A43B" />
        <path d="M15 20H33" stroke="#141210" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 15V32" stroke="#141210" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M19 32H29" stroke="#141210" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M15 20L12.5 26H17.5L15 20Z" fill="#141210" />
        <path d="M33 20L30.5 26H35.5L33 20Z" fill="#141210" />
      </svg>
    </div>
  )
}

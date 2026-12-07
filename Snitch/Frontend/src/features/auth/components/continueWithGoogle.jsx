/**
 * Continue with Google button following Google's Sign-In Branding Guidelines (Dark Theme).
 * Uses #131314 fill, 1px #8E918F border, #E3E3E3 Roboto-style medium 14px text,
 * 4px radius, and the unaltered 4-color Google "G" mark.
 */
const ContinueWithGoogle = () => {
  const BACKEND_URL = import.meta.env.VITE_API_URL || "";
  return (
    <a
      href={`${BACKEND_URL}/api/auth/google`}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-[4px] border border-[#8E918F] bg-[#131314] px-3 text-[14px] font-medium leading-5 tracking-[0.25px] text-[#E3E3E3] transition-colors hover:bg-[#1F2022] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EAF20]"
      style={{ fontFamily: "'Roboto', system-ui, -apple-system, sans-serif" }}
    >
      <svg
        className="h-[18px] w-[18px] shrink-0"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
        />
      </svg>
      <span>Continue with Google</span>
    </a>
  );
};

export default ContinueWithGoogle;

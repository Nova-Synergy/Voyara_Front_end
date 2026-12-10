export function Logo({ className = 'size-9', framed = false }: { className?: string; framed?: boolean }) {
  if (framed) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="9.25" fill="#094A4C" stroke="#E5B95C" strokeWidth="1.5" />
        <path d="M9 10.5C13.5 6.5 26.5 6.5 31 10.5" stroke="#E5B95C" strokeWidth="2" strokeLinecap="round" />
        <path d="M10.5 16C13.5 12 17 10.5 20 10.5C23 10.5 26.5 12 29.5 16C26.5 19.5 23 21 20 21C17 21 13.5 19.5 10.5 16Z" stroke="#FAF6EF" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="20" cy="15.75" r="2.5" fill="#E5B95C" />
        <path d="M29.5 16L32 19" stroke="#FAF6EF" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M20 22.8C21.6 22.8 22.7 23.9 22.7 25.3C22.7 26.7 21.4 27.9 20 28.8C18.6 27.9 17.3 26.7 17.3 25.3C17.3 23.9 18.4 22.8 20 22.8Z" stroke="#E5B95C" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M15.8 29.2H24.2" stroke="#E5B95C" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 28.8V35.2" stroke="#E5B95C" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#0E696B" />
      <path d="M9 10.5C13.5 6.5 26.5 6.5 31 10.5" stroke="#E5B95C" strokeWidth="2" strokeLinecap="round" />
      <path d="M10.5 16C13.5 12 17 10.5 20 10.5C23 10.5 26.5 12 29.5 16C26.5 19.5 23 21 20 21C17 21 13.5 19.5 10.5 16Z" stroke="#FAF6EF" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="20" cy="15.75" r="2.5" fill="#E5B95C" />
      <path d="M29.5 16L32 19" stroke="#FAF6EF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 22.8C21.6 22.8 22.7 23.9 22.7 25.3C22.7 26.7 21.4 27.9 20 28.8C18.6 27.9 17.3 26.7 17.3 25.3C17.3 23.9 18.4 22.8 20 22.8Z" stroke="#E5B95C" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M15.8 29.2H24.2" stroke="#E5B95C" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 28.8V35.2" stroke="#E5B95C" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

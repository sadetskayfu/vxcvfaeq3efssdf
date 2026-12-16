export function Corner({
	corner,
}: {
	corner: 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left';
}) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{corner === 'top-left' && <path d="M3 21V3h18" />}
			{corner === 'top-right' && <path d="M21 21V3H3" />}
			{corner === 'bottom-right' && <path d="M21 3v18H3" />}
			{corner === 'bottom-left' && <path d="M3 3v18h18" />}
		</svg>
	);
}

export function Rectangle({ ratio }: { ratio: number }) {
	const size = 24

	let width: number, height: number;
    
	if (ratio >= 1) {
		width = size;
		height = size / ratio;
	} else {
		height = size;
		width = size * ratio;
	}

	const x = width / 2;
	const y = height / 2;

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
		>
			<rect x={x} y={y} width={width} height={height} rx={2} />
		</svg>
	);
}

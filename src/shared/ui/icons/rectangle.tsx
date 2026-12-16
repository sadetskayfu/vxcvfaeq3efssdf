export function Rectangle({
	size = 24,
	width = 24,
	height = 24,
}: {
	size?: number;
	width?: number;
	height?: number;
}) {
	const maxSide = Math.max(width, height) || 1;
	const scale = size / maxSide;

	const iconWidth = +(width * scale).toFixed(2);
	const iconHeight = +(height * scale).toFixed(2);

	return (
		<span
			className="inline-flex shrink-0 items-center justify-center"
			style={{ width: size, height: size }}
			aria-hidden="true"
		>
			<span
				className="rounded-xs border border-current"
				style={{ width: iconWidth, height: iconHeight }}
			/>
		</span>
	);
}

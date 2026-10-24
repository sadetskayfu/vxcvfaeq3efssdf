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
			className="inline-flex justify-center items-center shrink-0"
			style={{ width: size, height: size }}
			aria-hidden="true"
		>
			<span
				className="border border-current rounded-xs"
				style={{ width: iconWidth, height: iconHeight }}
			/>
		</span>
	);
}

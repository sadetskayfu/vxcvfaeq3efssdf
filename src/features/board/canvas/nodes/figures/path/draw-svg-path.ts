import type { OutlinePathSink } from './path-sink';

const TOKEN_PATTERN = /([MmLlHhVvCcZz])|([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/g;

function tokenize(pathData: string) {
	const tokens: (string | number)[] = [];
	let match: RegExpExecArray | null;

	while ((match = TOKEN_PATTERN.exec(pathData))) {
		tokens.push(match[1] ?? Number(match[2]));
	}

	return tokens;
}

function isNumber(value: string | number | undefined): value is number {
	return typeof value === 'number';
}

/**
 * Replays an SVG path on a canvas-like sink.
 *
 * The figure SVGs used by the project only contain `M`, `L`, `H`, `V`, `C` and
 * `Z` commands, which is exactly what this small parser handles. It is used for
 * the SVG export instead of passing a `Path2D` to the context: `svgcanvas` has
 * no `Path2D` support and only draws its own current path.
 */
export function drawSvgPath(
	sink: OutlinePathSink,
	pathData: string,
	scaleX: number,
	scaleY: number,
	translateX: number,
	translateY: number
) {
	const tokens = tokenize(pathData);

	let index = 0;
	let command = '';
	let currentX = 0;
	let currentY = 0;
	let startX = 0;
	let startY = 0;

	const readNumber = () => tokens[index++] as number;
	const transformX = (x: number) => x * scaleX + translateX;
	const transformY = (y: number) => y * scaleY + translateY;

	while (index < tokens.length) {
		const token = tokens[index];

		if (typeof token === 'string') {
			command = token;
			index += 1;
		}

		if (!command) {
			// A stray number without a command: skip it instead of looping.
			index += 1;

			continue;
		}

		const upperCommand = command.toUpperCase();
		const isRelative = command !== upperCommand;

		if (upperCommand === 'Z') {
			sink.closePath();
			currentX = startX;
			currentY = startY;
			command = '';

			continue;
		}

		if (upperCommand === 'M' || upperCommand === 'L') {
			if (!isNumber(tokens[index]) || !isNumber(tokens[index + 1])) {
				command = '';

				continue;
			}

			let x = readNumber();
			let y = readNumber();

			if (isRelative) {
				x += currentX;
				y += currentY;
			}

			const transformedX = transformX(x);
			const transformedY = transformY(y);

			if (upperCommand === 'M') {
				sink.moveTo(transformedX, transformedY);
				startX = x;
				startY = y;
				command = isRelative ? 'l' : 'L';
			} else {
				sink.lineTo(transformedX, transformedY);
			}

			currentX = x;
			currentY = y;

			continue;
		}

		if (upperCommand === 'H') {
			if (!isNumber(tokens[index])) {
				command = '';

				continue;
			}

			let x = readNumber();

			if (isRelative) {
				x += currentX;
			}

			sink.lineTo(transformX(x), transformY(currentY));
			currentX = x;

			continue;
		}

		if (upperCommand === 'V') {
			if (!isNumber(tokens[index])) {
				command = '';

				continue;
			}

			let y = readNumber();

			if (isRelative) {
				y += currentY;
			}

			sink.lineTo(transformX(currentX), transformY(y));
			currentY = y;

			continue;
		}

		if (upperCommand === 'C') {
			if (
				!isNumber(tokens[index]) ||
				!isNumber(tokens[index + 1]) ||
				!isNumber(tokens[index + 2]) ||
				!isNumber(tokens[index + 3]) ||
				!isNumber(tokens[index + 4]) ||
				!isNumber(tokens[index + 5])
			) {
				command = '';

				continue;
			}

			let cp1x = readNumber();
			let cp1y = readNumber();
			let cp2x = readNumber();
			let cp2y = readNumber();
			let x = readNumber();
			let y = readNumber();

			if (isRelative) {
				cp1x += currentX;
				cp1y += currentY;
				cp2x += currentX;
				cp2y += currentY;
				x += currentX;
				y += currentY;
			}

			sink.bezierCurveTo(
				transformX(cp1x),
				transformY(cp1y),
				transformX(cp2x),
				transformY(cp2y),
				transformX(x),
				transformY(y)
			);

			currentX = x;
			currentY = y;

			continue;
		}

		// Unsupported command: skip its numeric arguments.
		index += 1;

		while (isNumber(tokens[index])) {
			index += 1;
		}

		command = '';
	}
}

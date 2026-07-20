const MIN_LENGTH = 5;

export function checkMinLineLength(points: number[]) {
	const startPoint = { x: points[0], y: points[1] };
	const endPoint = { x: points[points.length - 2], y: points[points.length - 1] };

	const diffX = startPoint.x - endPoint.x;
	const diffY = startPoint.y - endPoint.y;

	const distance = Math.round(Math.sqrt(diffX * diffX + diffY * diffY));

	if (distance < MIN_LENGTH) {
		if (distance === 0) {
			endPoint.x = startPoint.x + MIN_LENGTH;
			endPoint.y = startPoint.y;
		} else {
			const ratio = MIN_LENGTH / distance;
			endPoint.x = startPoint.x + diffX * ratio;
			endPoint.y = startPoint.y + diffY * ratio;
		}
	}

	return points.map((point, index) => {
		if (index === 0) {
			return startPoint.x;
		}
		if (index === 1) {
			return startPoint.y;
		}
		if (index === points.length - 2) {
			return endPoint.x;
		}
		if (index === points.length - 1) {
			return endPoint.y;
		}

		return point;
	});
}

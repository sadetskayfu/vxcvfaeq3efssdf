export function getGridOpacities(zoom: number) {
	const k = 1.2;

	const centers = [2 / (k * 64), 2 / (k * 16), 2 / (k * 4), 2 / k, (2 / k) * 4];

	const opacities = [0, 0, 0, 0, 0, 0];

	if (zoom <= centers[0] / 2) {
		opacities[0] = 1;
	} else if (zoom >= centers[centers.length - 1] * 2) {
		opacities[5] = 1;
	} else {
		for (let i = 0; i < centers.length; i++) {
			const low = centers[i] / 2;
			const high = centers[i] * 2;

			if (zoom >= low && zoom <= high) {
				const t = (zoom - low) / (high - low);

				opacities[i] = 1 - t;
				opacities[i + 1] = t;
				break;
			}
		}
	}

	return [opacities[0], opacities[1], opacities[2], opacities[3], opacities[4], opacities[5]];
}

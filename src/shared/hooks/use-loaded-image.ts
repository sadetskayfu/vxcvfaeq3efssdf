import * as React from 'react';
import { loadImage } from '../helpers/load-image';

/**
 * Loads a bitmap for a URL or data URL and keeps it across re-renders. Returns
 * `null` until it is decoded and whenever loading fails.
 */
export function useLoadedImage(src: string) {
	const [image, setImage] = React.useState<HTMLImageElement | null>(null);

	React.useEffect(() => {
		if (!src) {
			setImage(null);

			return;
		}

		let isActive = true;

		loadImage(src)
			.then(loadedImage => {
				if (isActive) {
					setImage(loadedImage);
				}
			})
			.catch(() => {
				if (isActive) {
					setImage(null);
				}
			});

		return () => {
			isActive = false;
		};
	}, [src]);

	return image;
}

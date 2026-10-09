/**
 * Loads an image element from a URL or data URL.
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const image = new window.Image();

		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error(`Failed to load the image: ${src.slice(0, 64)}`));
		image.src = src;
	});
}

export function readFileAsDataUrl(source: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();

		reader.onload = () => {
			if (typeof reader.result === 'string') {
				resolve(reader.result);
			} else {
				reject(new Error('The blob could not be read as a data URL'));
			}
		};

		reader.onerror = () => reject(reader.error ?? new Error('The blob could not be read'));

		reader.readAsDataURL(source);
	});
}

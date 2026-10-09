export async function getClipboardImageBlob(): Promise<Blob | null> {
	if (typeof navigator.clipboard?.read !== 'function') {
		return null;
	}

	const items = await navigator.clipboard.read();

	const item = items.find(clipboardItem =>
		clipboardItem.types.some(type => type.startsWith('image/'))
	);
	const type = item?.types.find(clipboardType => clipboardType.startsWith('image/'));

	if (!item || !type) {
		return null;
	}

	return item.getType(type);
}

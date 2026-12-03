export function isMetaKey(event: { ctrlKey: boolean; metaKey: boolean }) {
	return event.ctrlKey || event.metaKey;
}

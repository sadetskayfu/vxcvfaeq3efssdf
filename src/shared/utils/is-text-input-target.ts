export function isTextInputTarget(target: EventTarget | null) {
	return (
		target instanceof HTMLElement &&
		(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
	);
}

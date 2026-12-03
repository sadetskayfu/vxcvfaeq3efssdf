export function isInsideElement(
	target: EventTarget | null,
	elementRef: React.RefObject<Element | null>
): boolean {
	const element = elementRef.current;

	if (!(target instanceof Node) || !element) {
		return false;
	}

	return element.contains(target);
}

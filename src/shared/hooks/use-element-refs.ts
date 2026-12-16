import * as React from 'react';

export function useElementRefs<E>() {
	const elementRefs = React.useRef<Map<string, E>>(new Map());

	const setElementRef = React.useCallback((id: string, element: E | null) => {
		if (element) {
			elementRefs.current.set(id, element);
		} else {
			elementRefs.current.delete(id);
		}
	}, []);

	React.useEffect(() => {
		const map = elementRefs.current;

		return () => map.clear();
	}, []);

	return { elementRefs, setElementRef };
}

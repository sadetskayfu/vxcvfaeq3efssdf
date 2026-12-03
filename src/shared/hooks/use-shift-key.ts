import * as React from 'react';

export function useShiftKey() {
	const [pressed, setPressed] = React.useState(false);

	React.useEffect(() => {
		const update = (e: KeyboardEvent) => setPressed(e.shiftKey);
		const reset = () => setPressed(false);

		window.addEventListener('keydown', update);
		window.addEventListener('keyup', update);
		window.addEventListener('blur', reset);
        
		return () => {
			window.removeEventListener('keydown', update);
			window.removeEventListener('keyup', update);
			window.removeEventListener('blur', reset);
		};
	}, []);

	return pressed;
}

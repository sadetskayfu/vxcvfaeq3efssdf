import * as React from 'react';
import { ModiferKeysContext, type ModiferKeys } from './modifer-keys-context';
import { isEqual } from 'lodash';

const DEFAULT_MODIFER_KEYS: ModiferKeys = {
	shiftKey: false,
	ctrlKey: false,
	altKey: false,
	metaKey: false,
};

export function ModiferKeysProvider({ children }: { children: React.ReactNode }) {
	const [modiferKeys, setModiferKeys] = React.useState<ModiferKeys>(DEFAULT_MODIFER_KEYS);

	React.useEffect(() => {
		const update = (event: KeyboardEvent) =>
			setModiferKeys(prev => {
				const newKeys: ModiferKeys = {
					shiftKey: event.shiftKey,
					ctrlKey: event.ctrlKey,
					altKey: event.altKey,
					metaKey: event.metaKey,
				};

				if (isEqual(newKeys, prev)) {
					return prev;
				}

				return newKeys;
			});
		const reset = () => setModiferKeys(DEFAULT_MODIFER_KEYS);

		window.addEventListener('keydown', update);
		window.addEventListener('keyup', update);
		window.addEventListener('blur', reset);

		return () => {
			window.removeEventListener('keydown', update);
			window.removeEventListener('keyup', update);
			window.removeEventListener('blur', reset);
		};
	}, []);

	const contextValue: ModiferKeysContext = React.useMemo(() => ({ modiferKeys }), [modiferKeys]);

	return <ModiferKeysContext.Provider value={contextValue}>{children}</ModiferKeysContext.Provider>;
}

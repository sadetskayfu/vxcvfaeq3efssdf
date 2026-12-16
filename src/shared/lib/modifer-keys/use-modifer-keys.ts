import { useContext } from '@/shared/hooks/use-context';
import { ModiferKeysContext } from './modifer-keys-context';

export function useModiferKeys() {
	return useContext(
		ModiferKeysContext,
		'ModiferKeysContext is missing, useModiferKeys must be used within ModiferKeysProvider'
	);
}

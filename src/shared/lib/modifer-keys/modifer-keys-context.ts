import * as React from 'react';

export type ModiferKeys = {
	shiftKey: boolean;
	ctrlKey: boolean;
	altKey: boolean;
	metaKey: boolean;
};

export type ModiferKeysContext = {
	modiferKeys: ModiferKeys;
};

export const ModiferKeysContext = React.createContext<ModiferKeysContext | undefined>(undefined);

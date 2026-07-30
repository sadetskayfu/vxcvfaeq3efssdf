import * as React from 'react';

export type WindowSizeContext = {
	width: number;
	height: number;
};

export const WindowSizeContext = React.createContext<WindowSizeContext | undefined>(undefined);

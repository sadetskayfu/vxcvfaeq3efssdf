import * as React from 'react';

export type WindowSizeContext = {
	windowWidth: number;
	windowHeight: number;
};

export const WindowSizeContext = React.createContext<WindowSizeContext | undefined>(undefined);

import * as React from 'react';

export type Position = { x: number; y: number };

export type CursorPositionContext = {
	cursorPosition: Position;
	isVisibleCursor: boolean;
};

export const CursorPositionContext = React.createContext<CursorPositionContext | undefined>(
	undefined
);

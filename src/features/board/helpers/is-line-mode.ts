import type { Mode } from '../model';

export function isLineMode(mode: Mode): mode is 'line' | 'arrow' {
    return mode === 'line' || mode === 'arrow';
}
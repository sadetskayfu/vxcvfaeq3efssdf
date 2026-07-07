import type { Mode } from "../model/board/types";

export function isShapeCreation(mode: Mode): mode is 'rectangle-creation' | 'ellipse-creation' {
    if (mode === 'rectangle-creation' || mode === 'ellipse-creation') {
        return true
    }

    return false
}
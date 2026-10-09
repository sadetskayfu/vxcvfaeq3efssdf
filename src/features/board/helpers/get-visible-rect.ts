import type { Position, Rect } from '@/features/board/types';

export function getVisibleRect({
    stagePosition,
    stageZoom,
    windowHeight,
    windowWidth,
}: {
    stagePosition: Position;
    stageZoom: number;
    windowWidth: number;
    windowHeight: number;
}): Rect {
    const left = -stagePosition.x / stageZoom;
    const top = -stagePosition.y / stageZoom;
    const right = left + windowWidth / stageZoom;
    const bottom = top + windowHeight / stageZoom;

    return {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
    };
}

export function getSnapThreshold(zoom: number) {
    if (zoom > 4) {
        return 1
    }

    if (zoom <= 4 && zoom > 2) {
        return 5
    }

    if (zoom <= 2 && zoom > 0.5) {
        return 10
    }

    if (zoom <= 0.5 && zoom > 0.25) {
        return 20
    }

    if (zoom <= 0.25 && zoom > 0.125) {
        return 40
    }

    if (zoom <= 0.125 && zoom > 0.0625) {
        return 80
    }

    if (zoom <= 0.0625 && zoom > 0.03125) {
        return 160
    }

    if (zoom <= 0.03125 && zoom > 0.015625) {
        return 320
    }

    return 640
}
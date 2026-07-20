export function getSnapThreshold(zoom: number) {
    if (zoom >= 4) {
        return 1
    }

    if (zoom >= 2 && zoom < 4) {
        return 5
    }

    if (zoom < 1 && zoom > 0.6) {
        return 20
    }

    if (zoom <= 0.6) {
        return 40
    }

    return 10
}
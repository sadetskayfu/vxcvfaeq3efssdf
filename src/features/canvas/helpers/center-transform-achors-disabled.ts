import type { Node } from "../nodes";
import { isNodeSupportsRotation } from "./is-node-supports-rotation";
import { isRotationValid } from "./is-rotation-valid";

export function centerTransformAnchorsDisabled(selectedNodes: Node[]) {
    if (selectedNodes.length > 1) {
        for (let i = 0; i < selectedNodes.length; i++) {
            const node = selectedNodes[i]

            if (isNodeSupportsRotation(node) && !isRotationValid(node.rotation)) {
                return true
            }
        }
    }

    return false
}
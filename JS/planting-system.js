
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — FLOWER PLANTING SYSTEM
========================================== */

import * as THREE from "three";
import { CONFIG } from "./config.js";

export function createPlantingSystem(
    scene,
    camera,
    container,
    flowerManager
) {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const ground = scene?.userData?.ground;

    // Accept either the canvas itself or its parent container.
    const canvas = container?.isCanvas
        ? container
        : container?.querySelector?.("canvas");

    if (!canvas) {
        throw new Error("Garden canvas not found.");
    }

    if (!ground) {
        throw new Error("Planting ground not found.");
    }

    if (!flowerManager) {
        throw new Error("Flower manager not found.");
    }

    let selectedFlower = "daisy";
    let isEnabled = true;
    let pointerStart = null;
    let disposed = false;

    let onPlant = null;
    let onError = null;

    function getAvailableTypes() {
        return Object.keys(CONFIG.flowers.types);
    }

    function isUIElement(target) {
        return target instanceof Element &&
            Boolean(target.closest(
                "button, input, select, textarea, " +
                "a, [role='button'], [data-flower], " +
                "[data-planting-toggle], [data-clear-garden], " +
                "[data-save-garden], [data-load-garden]"
            ));
    }

    function updatePointer(event) {
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) {
            return false;
        }

        pointer.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        pointer.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

        return true;
    }

    function getGroundPosition(event) {
        if (!updatePointer(event)) return null;

        raycaster.setFromCamera(pointer, camera);

        const intersections = raycaster.intersectObject(
            ground,
            false
        );

        if (!intersections.length) {
            return null;
        }

        const point = intersections[0].point;

        const width = ground.geometry.parameters.width;
        const depth = ground.geometry.parameters.height;

        if (
            Math.abs(point.x) > width / 2 ||
            Math.abs(point.z) > depth / 2
        ) {
            return null;
        }

        return {
            x: point.x,
            y: point.y,
            z: point.z
        };
    }

    async function plantAt(clientX, clientY) {
        if (!isEnabled || disposed) return null;

        try {
            const position = getGroundPosition({
                clientX,
                clientY
            });

            if (!position) {
                console.log("No plantable ground at this position.");
                return null;
            }

            const flower = await flowerManager.addFlower(
                selectedFlower,
                {
                    x: position.x,
                    z: position.z
                },
                {
                    grow: true
                }
            );

            if (disposed) {
                if (flower?.id) {
                    flowerManager.removeFlower(flower.id);
                }
                return null;
            }

            if (onPlant) {
                onPlant(flower, position);
            }

            console.log(
                "Flower planted:",
                flower.type,
                position
            );

            return flower;
        } catch (error) {
            console.error("Flower planting failed:", error);

            if (onError) {
                onError(error);
            }

            return null;
        }
    }

    function handlePointerDown(event) {
        if (!isEnabled || disposed) return;
        if (event.button !== 0) return;
        if (isUIElement(event.target)) return;

        pointerStart = {
            x: event.clientX,
            y: event.clientY,
            pointerId: event.pointerId
        };

        // Keep receiving pointer events if the pointer moves slightly.
        try {
            canvas.setPointerCapture(event.pointerId);
        } catch (_) {
            // Pointer capture may not be available in every browser.
        }
    }

    function handlePointerUp(event) {
        if (!pointerStart) return;

        if (event.pointerId !== pointerStart.pointerId) {
            return;
        }

        const distance = Math.hypot(
            event.clientX - pointerStart.x,
            event.clientY - pointerStart.y
        );

        pointerStart = null;

        // Ignore clicks that were actually camera-drag gestures.
        if (distance > 8) return;
        if (!isEnabled || disposed) return;
        if (isUIElement(event.target)) return;

        plantAt(event.clientX, event.clientY);
    }

    function handlePointerCancel() {
        pointerStart = null;
    }

    function setSelectedFlower(type) {
        if (!getAvailableTypes().includes(type)) {
            console.warn("Unknown flower type:", type);
            return false;
        }

        selectedFlower = type;
        console.log("Selected flower:", type);

        return true;
    }

    function setEnabled(value) {
        isEnabled = Boolean(value);
        pointerStart = null;
    }

    function setCallbacks(callbacks = {}) {
        onPlant = callbacks.onPlant ?? null;
        onError = callbacks.onError ?? null;
    }

    // Listen directly on the actual Three.js canvas.
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerCancel);

    function dispose() {
        if (disposed) return;

        disposed = true;

        canvas.removeEventListener("pointerdown", handlePointerDown);
        canvas.removeEventListener("pointerup", handlePointerUp);
        canvas.removeEventListener("pointercancel", handlePointerCancel);

        pointerStart = null;
        onPlant = null;
        onError = null;
    }

    console.log("🌱 Flower planting system ready.");

    return {
        plantAt,
        setSelectedFlower,
        setEnabled,
        setCallbacks,
        getSelectedFlower: () => selectedFlower,
        getAvailableTypes,
        isEnabled: () => isEnabled,
        dispose
    };
}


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

    const canvas =
        container?.tagName === "CANVAS"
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
        if (!(target instanceof Element)) return false;

        return Boolean(
            target.closest(
                "button, input, select, textarea, a, " +
                "[role='button'], [data-flower], " +
                "[data-planting-toggle], [data-clear-garden], " +
                "[data-save-garden], [data-load-garden]"
            )
        );
    }

    function getGroundPosition(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();

        if (!rect.width || !rect.height) return null;

        pointer.x =
            ((clientX - rect.left) / rect.width) * 2 - 1;

        pointer.y =
            -((clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);

        const intersections = raycaster.intersectObject(
            ground,
            false
        );

        if (!intersections.length) return null;

        // The raycast point is in WORLD coordinates.
        const worldPoint = intersections[0].point;

        // Use local coordinates only to check ground boundaries.
        const localPoint = ground.worldToLocal(
            worldPoint.clone()
        );

        const width = ground.geometry.parameters.width;
        const depth = ground.geometry.parameters.height;

        if (
            Math.abs(localPoint.x) > width / 2 ||
            Math.abs(localPoint.y) > depth / 2
        ) {
            return null;
        }

        // IMPORTANT:
        // FlowerManager expects WORLD x/z coordinates.
        return {
            x: worldPoint.x,
            z: worldPoint.z
        };
    }

    async function plantAt(clientX, clientY) {
        if (!isEnabled || disposed) return null;

        try {
            const position = getGroundPosition(
                clientX,
                clientY
            );

            if (!position) {
                console.info("Click did not hit the garden ground.");
                return null;
            }

            console.log("Flower world position:", position);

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

            return flower;

        } catch (error) {
            console.error("Flower planting failed:", error);

            if (onError) onError(error);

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
    }

    function handlePointerUp(event) {
        if (!pointerStart) return;

        const start = pointerStart;
        pointerStart = null;

        if (event.pointerId !== start.pointerId) return;

        const distance = Math.hypot(
            event.clientX - start.x,
            event.clientY - start.y
        );

        // Ignore camera dragging.
        if (distance > 8) return;

        if (!isEnabled || disposed) return;
        if (isUIElement(event.target)) return;

        plantAt(event.clientX, event.clientY);
    }

    function handlePointerCancel() {
        pointerStart = null;
    }

    function setSelectedFlower(type) {
        if (!CONFIG.flowers.types[type]) {
            console.warn("Unknown flower type:", type);
            return false;
        }

        selectedFlower = type;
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

    console.log("Moonlit Bloom: Planting system initialized.");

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

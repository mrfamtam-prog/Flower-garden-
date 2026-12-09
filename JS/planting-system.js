
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — ADVANCED FLOWER PLANTING
   Tulip • Lily • Sunflower • Daisy
========================================== */

import * as THREE from "three";

import { CONFIG } from "./config.js";


// ==========================================
// CREATE PLANTING SYSTEM
// ==========================================

export function createPlantingSystem(
    scene,
    camera,
    container,
    flowerManager
) {

    const raycaster = new THREE.Raycaster();

    const pointer = new THREE.Vector2();

    const ground = scene.userData.ground;

    const canvas = container.querySelector("canvas") || container;


    // ======================================
    // SYSTEM STATE
    // ======================================

    let selectedFlower = "daisy";

    let isEnabled = true;

    let pointerStart = null;

    let disposed = false;


    // ======================================
    // CALLBACKS
    // ======================================

    let onPlant = null;

    let onError = null;


    // ======================================
    // VALIDATE GROUND
    // ======================================

    if (!ground) {

        throw new Error(
            "Planting ground not found."
        );

    }


    // ======================================
    // AVAILABLE FLOWER TYPES
    // ======================================

    function getAvailableTypes() {

        return Object.keys(CONFIG.flowers.types);

    }


    // ======================================
    // CHECK INTERACTIVE UI TARGET
    // ======================================

    function isUIElement(target) {

        if (!(target instanceof Element)) {
            return false;
        }

        return Boolean(
            target.closest(
                "button, input, select, textarea, " +
                "[data-flower], [data-planting-toggle], " +
                "[data-clear-garden], [data-save-garden], " +
                "[data-load-garden], a, [role='button']"
            )
        );

    }


    // ======================================
    // CHECK CANVAS TARGET
    // ======================================

    function isCanvasTarget(target) {

        return target === canvas ||
            (canvas !== container && canvas.contains(target));

    }


    // ======================================
    // UPDATE POINTER POSITION
    // ======================================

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


    // ======================================
    // FIND GROUND POSITION
    // ======================================

    function getGroundPosition(event) {

        if (!updatePointer(event)) {
            return null;
        }

        raycaster.setFromCamera(
            pointer,
            camera
        );


        const intersections = raycaster.intersectObject(
            ground,
            false
        );

        if (intersections.length === 0) {
            return null;
        }


        const point = intersections[0].point;


        // Garden boundaries

        const halfWidth =
            ground.geometry.parameters.width / 2;

        const halfDepth =
            ground.geometry.parameters.height / 2;


        if (
            Math.abs(point.x) > halfWidth ||
            Math.abs(point.z) > halfDepth
        ) {

            return null;

        }


        return {

            x: point.x,

            y: point.y,

            z: point.z

        };

    }


    // ======================================
    // PLANT FLOWER
    // ======================================

    async function plantAt(clientX, clientY) {

        if (!isEnabled || disposed) {
            return null;
        }


        try {

            const position = getGroundPosition({

                clientX,

                clientY

            });


            if (!position) {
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
                flowerManager.removeFlower(flower.id);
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

        }

        catch (error) {

            console.error(
                "Flower planting failed:",
                error
            );


            if (onError) {
                onError(error);
            }


            return null;

        }

    }


    // ======================================
    // POINTER DOWN
    // ======================================

    function handlePointerDown(event) {

        if (!isEnabled || disposed) return;

        if (!isCanvasTarget(event.target)) return;

        if (isUIElement(event.target)) return;


        if (
            event.pointerType === "mouse" &&
            event.button !== 0
        ) {
            return;
        }


        pointerStart = {

            x: event.clientX,

            y: event.clientY,

            pointerId: event.pointerId

        };

    }


    // ======================================
    // POINTER UP
    // ======================================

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


        // Ignore camera movement

        if (distance > 8) return;

        if (!isEnabled || disposed) return;

        if (!isCanvasTarget(event.target)) return;

        if (isUIElement(event.target)) return;


        plantAt(
            event.clientX,
            event.clientY
        );

    }


    // ======================================
    // POINTER CANCEL
    // ======================================

    function handlePointerCancel() {

        pointerStart = null;

    }


    // ======================================
    // FLOWER SELECTION
    // ======================================

    function setSelectedFlower(type) {

        if (!getAvailableTypes().includes(type)) {

            console.warn(
                "Unknown flower type:",
                type
            );

            return false;

        }


        selectedFlower = type;


        console.log(
            "Selected flower:",
            type
        );


        return true;

    }


    // ======================================
    // ENABLE / DISABLE PLANTING
    // ======================================

    function setEnabled(value) {

        isEnabled = Boolean(value);

        pointerStart = null;

    }


    // ======================================
    // REGISTER CALLBACKS
    // ======================================

    function setCallbacks(callbacks = {}) {

        onPlant = callbacks.onPlant ?? null;

        onError = callbacks.onError ?? null;

    }


    // ======================================
    // EVENT LISTENERS
    // ======================================

    container.addEventListener(
        "pointerdown",
        handlePointerDown
    );

    container.addEventListener(
        "pointerup",
        handlePointerUp
    );

    container.addEventListener(
        "pointercancel",
        handlePointerCancel
    );


    // ======================================
    // DISPOSE SYSTEM
    // ======================================

    function dispose() {

        if (disposed) return;

        disposed = true;

        container.removeEventListener(
            "pointerdown",
            handlePointerDown
        );

        container.removeEventListener(
            "pointerup",
            handlePointerUp
        );

        container.removeEventListener(
            "pointercancel",
            handlePointerCancel
        );


        pointerStart = null;

        onPlant = null;

        onError = null;

    }


    // ======================================
    // PUBLIC API
    // ======================================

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


/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — FLOWER PLANTING SYSTEM
========================================== */

import * as THREE from "three";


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


    // ======================================
    // SYSTEM STATE
    // ======================================

    let selectedFlower = "rose";

    let isEnabled = true;

    let pointerStart = null;


    // ======================================
    // PLANTING CALLBACKS
    // ======================================

    let onPlant = null;

    let onError = null;


    // ======================================
    // CHECK GROUND
    // ======================================

    if (!ground) {

        throw new Error(
            "Planting ground not found."
        );

    }


    // ======================================
    // UPDATE POINTER POSITION
    // ======================================

    function updatePointer(event) {

        const rect = container.getBoundingClientRect();

        pointer.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        pointer.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

    }


    // ======================================
    // FIND GROUND POSITION
    // ======================================

    function getGroundPosition(event) {

        updatePointer(event);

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


        // Keep planting inside garden boundaries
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

    async function plantAt(x, y) {

        if (!isEnabled) return null;

        try {

            const position = getGroundPosition({
                clientX: x,
                clientY: y
            });

            if (!position) return null;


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


            if (onPlant) {

                onPlant(flower, position);

            }


            console.log(
                "🌸 Flower planted:",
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

        if (!isEnabled) return;

        if (event.pointerType === "mouse" &&
            event.button !== 0) return;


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


        // Ignore camera dragging
        if (distance > 8) return;


        if (!isEnabled) return;


        // Plant only on a valid ground click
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

        const availableTypes =
            Object.keys(
                flowerManagerTypes()
            );


        if (!availableTypes.includes(type)) {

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


    function flowerManagerTypes() {

        // Available types are defined centrally
        return scene.userData.flowerTypes || {

            rose: true,

            tulip: true,

            lily: true,

            sunflower: true

        };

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

        isEnabled: () => isEnabled,

        dispose

    };

}


/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — ADVANCED INTERACTION SYSTEM
========================================== */

import * as THREE from "three";


// ==========================================
// CREATE INTERACTION SYSTEM
// ==========================================

export function createInteractionSystem({

    scene,

    camera,

    renderer,

    flowerManager,

    onHover = null,

    onSelect = null,

    onDeselect = null

}) {

    const raycaster = new THREE.Raycaster();

    const pointer = new THREE.Vector2();

    const canvas = renderer.domElement;

    const flowerGroup = scene.userData.gardenObjects;


    // ======================================
    // INTERACTION STATE
    // ======================================

    let hoveredFlower = null;

    let selectedFlower = null;

    let enabled = true;

    let pointerInside = false;


    // ======================================
    // HIGHLIGHT SETTINGS
    // ======================================

    const highlightColor = new THREE.Color(
        0xffdca0
    );

    const originalMaterials = new WeakMap();


    // ======================================
    // FIND FLOWER ROOT
    // ======================================

    function findFlowerRoot(object) {

        let current = object;

        while (
            current &&
            current !== flowerGroup
        ) {

            if (current.userData?.isFlower) {

                return current;

            }

            current = current.parent;

        }

        return null;

    }


    // ======================================
    // FIND FLOWER DATA
    // ======================================

    function findFlowerData(root) {

        if (!root) return null;

        const id = root.userData?.id;

        if (!id) return null;

        return flowerManager.getFlower(id) ?? null;

    }


    // ======================================
    // CHECK FLOWER EXISTS
    // ======================================

    function isFlowerActive(root) {

        return Boolean(
            root &&
            findFlowerData(root)
        );

    }


    // ======================================
    // UPDATE POINTER
    // ======================================

    function updatePointer(event) {

        const rect =
            canvas.getBoundingClientRect();

        if (
            rect.width <= 0 ||
            rect.height <= 0
        ) {

            pointerInside = false;

            return;

        }

        pointer.x =

            ((event.clientX - rect.left) /
                rect.width) * 2 - 1;


        pointer.y =

            -((event.clientY - rect.top) /
                rect.height) * 2 + 1;


        pointerInside = true;

    }


    // ======================================
    // RAYCAST FLOWERS
    // ======================================

    function getIntersectedFlower() {

        if (!flowerGroup) return null;

        raycaster.setFromCamera(
            pointer,
            camera
        );

        const intersections =
            raycaster.intersectObject(

                flowerGroup,

                true

            );


        for (const intersection of intersections) {

            const root = findFlowerRoot(
                intersection.object
            );

            if (root && isFlowerActive(root)) {

                return root;

            }

        }

        return null;

    }


    // ======================================
    // STORE ORIGINAL MATERIAL VALUES
    // ======================================

    function rememberMaterial(material) {

        if (!material || !material.emissive) {
            return;
        }

        if (originalMaterials.has(material)) {
            return;
        }

        originalMaterials.set(material, {

            emissive: material.emissive.clone(),

            emissiveIntensity:
                material.emissiveIntensity

        });

    }


    // ======================================
    // APPLY HIGHLIGHT
    // ======================================

    function setHighlight(root, active) {

        if (!root) return;

        root.traverse(object => {

            if (!object.isMesh) return;

            const materials = Array.isArray(
                object.material
            )

                ? object.material

                : [object.material];


            materials.forEach(material => {

                if (
                    !material ||
                    !material.emissive
                ) {

                    return;

                }

                rememberMaterial(material);

                const original =
                    originalMaterials.get(material);


                if (active) {

                    material.emissive.copy(
                        highlightColor
                    );

                    material.emissiveIntensity =
                        Math.max(
                            original.emissiveIntensity,
                            0.16
                        );

                }

                else {

                    material.emissive.copy(
                        original.emissive
                    );

                    material.emissiveIntensity =
                        original.emissiveIntensity;

                }

            });

        });

    }


    // ======================================
    // REFRESH FLOWER HIGHLIGHT
    // ======================================

    function refreshHighlight(root) {

        if (!root) return;

        const shouldHighlight =

            root === hoveredFlower ||

            root === selectedFlower;


        setHighlight(
            root,
            shouldHighlight
        );

    }


    // ======================================
    // CHANGE HOVERED FLOWER
    // ======================================

    function updateHover(root) {

        if (root === hoveredFlower) return;

        const previousFlower = hoveredFlower;

        hoveredFlower = root;


        // Restore previous flower only
        // if it is not currently selected.

        if (previousFlower) {

            refreshHighlight(previousFlower);

        }


        // Apply new hover highlight.

        if (hoveredFlower) {

            refreshHighlight(hoveredFlower);

            canvas.style.cursor = "pointer";

        }

        else {

            canvas.style.cursor = "grab";

        }


        if (onHover) {

            onHover(

                hoveredFlower

                    ? findFlowerData(hoveredFlower)

                    : null

            );

        }

    }


    // ======================================
    // SELECT FLOWER
    // ======================================

    function selectFlower(root) {

        if (!root || !isFlowerActive(root)) {
            return false;
        }

        if (selectedFlower === root) {
            return true;
        }


        const previousFlower = selectedFlower;


        // Update selection first.

        selectedFlower = root;


        // Restore old flower if it is
        // not still being hovered.

        if (previousFlower) {

            refreshHighlight(previousFlower);

        }


        // Highlight selected flower.

        refreshHighlight(selectedFlower);


        const flowerData =
            findFlowerData(selectedFlower);


        if (onSelect) {

            onSelect(flowerData);

        }

        return true;

    }


    // ======================================
    // DESELECT FLOWER
    // ======================================

    function deselectFlower() {

        if (!selectedFlower) return;

        const previousRoot = selectedFlower;

        const previousFlower =
            findFlowerData(previousRoot);


        selectedFlower = null;


        // Keep hover highlight if pointer
        // is still over the flower.

        refreshHighlight(previousRoot);


        if (onDeselect) {

            onDeselect(previousFlower);

        }

    }


    // ======================================
    // POINTER MOVE
    // ======================================

    function handlePointerMove(event) {

        if (!enabled) return;

        updatePointer(event);

        if (!pointerInside) return;

        const root =
            getIntersectedFlower();

        updateHover(root);

    }


    // ======================================
    // POINTER LEAVE
    // ======================================

    function handlePointerLeave() {

        pointerInside = false;

        updateHover(null);

    }


    // ======================================
    // POINTER DOWN
    // ======================================

    function handlePointerDown(event) {

        if (!enabled) return;

        if (event.button !== 0) return;

        updatePointer(event);

        if (!pointerInside) return;

        const root =
            getIntersectedFlower();


        if (root) {

            selectFlower(root);


            // Prevent planting system from
            // treating flower selection as planting.

            event.stopImmediatePropagation();

        }

    }


    // ======================================
    // ENABLE / DISABLE
    // ======================================

    function setEnabled(value) {

        enabled = Boolean(value);

        if (!enabled) {

            pointerInside = false;

            updateHover(null);

            deselectFlower();

        }

    }


    // ======================================
    // GET SELECTED FLOWER
    // ======================================

    function getSelectedFlower() {

        if (!selectedFlower) return null;

        if (!isFlowerActive(selectedFlower)) {

            selectedFlower = null;

            return null;

        }

        return findFlowerData(selectedFlower);

    }


    // ======================================
    // CHECK POINTER
    // ======================================

    function isPointerInside() {

        return pointerInside;

    }


    // ======================================
    // EVENT LISTENERS
    // ======================================

    canvas.addEventListener(

        "pointermove",

        handlePointerMove

    );

    canvas.addEventListener(

        "pointerleave",

        handlePointerLeave

    );

    canvas.addEventListener(

        "pointerdown",

        handlePointerDown

    );


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        canvas.removeEventListener(

            "pointermove",

            handlePointerMove

        );

        canvas.removeEventListener(

            "pointerleave",

            handlePointerLeave

        );

        canvas.removeEventListener(

            "pointerdown",

            handlePointerDown

        );


        updateHover(null);

        deselectFlower();

        canvas.style.cursor = "";

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        setEnabled,

        selectFlower,

        deselectFlower,

        getSelectedFlower,

        isPointerInside,

        dispose

    };

}

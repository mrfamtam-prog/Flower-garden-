
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — INTERACTION SYSTEM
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

    const originalColors = new WeakMap();


    // ======================================
    // FIND FLOWER ROOT
    // ======================================

    function findFlowerRoot(object) {

        let current = object;


        while (current && current !== flowerGroup) {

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


        return flowerManager.getFlower(
            root.userData.id
        );

    }


    // ======================================
    // UPDATE POINTER
    // ======================================

    function updatePointer(event) {

        const rect = canvas.getBoundingClientRect();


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

        raycaster.setFromCamera(
            pointer,
            camera
        );


        const intersections = raycaster.intersectObject(

            flowerGroup,

            true

        );


        for (const intersection of intersections) {

            const root = findFlowerRoot(
                intersection.object
            );


            if (root) {

                return root;

            }

        }


        return null;

    }


    // ======================================
    // HIGHLIGHT FLOWER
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

                if (!material || !material.emissive) {
                    return;
                }


                if (!originalColors.has(material)) {

                    originalColors.set(

                        material,

                        material.emissive.clone()

                    );

                }


                if (active) {

                    material.emissive.copy(
                        highlightColor
                    );

                    material.emissiveIntensity = 0.16;

                }

                else {

                    material.emissive.copy(

                        originalColors.get(material)

                    );

                    material.emissiveIntensity = 1;

                }

            });

        });

    }


    // ======================================
    // CHANGE HOVERED FLOWER
    // ======================================

    function updateHover(root) {

        if (root === hoveredFlower) return;


        if (hoveredFlower) {

            setHighlight(
                hoveredFlower,
                false
            );

        }


        hoveredFlower = root;


        if (hoveredFlower) {

            setHighlight(
                hoveredFlower,
                true
            );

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

        if (!root) return false;


        if (selectedFlower === root) {

            return true;

        }


        if (selectedFlower) {

            setHighlight(
                selectedFlower,
                false
            );

        }


        selectedFlower = root;

        setHighlight(
            selectedFlower,
            true
        );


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


        const previousFlower =
            findFlowerData(selectedFlower);


        setHighlight(
            selectedFlower,
            false
        );


        selectedFlower = null;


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


        const root =
            getIntersectedFlower();


        if (root) {

            selectFlower(root);

            // Prevent the planting system from
            // treating a flower click as ground planting.
            event.stopImmediatePropagation();

        }

    }


    // ======================================
    // ENABLE / DISABLE
    // ======================================

    function setEnabled(value) {

        enabled = Boolean(value);


        if (!enabled) {

            updateHover(null);

        }

    }


    // ======================================
    // GET SELECTED FLOWER
    // ======================================

    function getSelectedFlower() {

        if (!selectedFlower) return null;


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

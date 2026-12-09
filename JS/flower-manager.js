
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — ADVANCED FLOWER MANAGER
   Tulip • Lily • Sunflower • Daisy
========================================== */

import * as THREE from "three";

import { GLTFLoader } from
    "three/addons/loaders/GLTFLoader.js";

import { CONFIG } from "./config.js";

import {
    generateID,
    easeOutCubic
} from "./utils.js";

import { getTerrainHeight } from "./environment.js";


// ==========================================
// FLOWER MANAGER
// ==========================================

export function createFlowerManager(scene) {

    const loader = new GLTFLoader();

    const flowerGroup = new THREE.Group();

    flowerGroup.name = "FlowerCollection";

    scene.userData.gardenObjects.add(flowerGroup);


    // ======================================
    // MODEL STORAGE
    // ======================================

    const modelCache = new Map();

    const modelPromises = new Map();

    const flowers = new Map();

    let pendingFlowers = 0;

    let disposed = false;


    // ======================================
    // LOAD AND CACHE MODEL
    // ======================================

    async function loadModel(type) {

        if (disposed) {
            throw new Error("Flower manager has been disposed.");
        }

        if (modelCache.has(type)) {
            return modelCache.get(type);
        }

        if (modelPromises.has(type)) {
            return modelPromises.get(type);
        }


        const settings = CONFIG.flowers.types[type];

        if (!settings) {
            throw new Error(`Unknown flower type: ${type}`);
        }


        const modelPath =
            `./ASSETS/MODELS/${settings.model}`;


        const loadingPromise = loader.loadAsync(modelPath)
            .then((gltf) => {

                const model = gltf.scene;

                model.traverse((object) => {

                    if (!object.isMesh) return;

                    object.castShadow = true;

                    object.receiveShadow = true;

                    if (object.material) {

                        const materials = Array.isArray(object.material)
                            ? object.material
                            : [object.material];

                        materials.forEach((material) => {

                            material.side = THREE.FrontSide;

                        });

                    }

                });


                modelCache.set(type, model);

                return model;

            })
            .catch((error) => {

                console.error(
                    `Failed to load ${type} model:`,
                    error
                );

                throw new Error(
                    `Unable to load ${settings.model}. Check ASSETS/MODELS/.`
                );

            })
            .finally(() => {

                modelPromises.delete(type);

            });


        modelPromises.set(type, loadingPromise);

        return loadingPromise;

    }


    // ======================================
    // CREATE INDEPENDENT MODEL INSTANCE
    // ======================================

    function createModelInstance(originalModel) {

        const model = originalModel.clone(true);

        model.traverse((object) => {

            if (!object.isMesh) return;

            // Geometry remains shared with the cache.
            // Materials are cloned to isolate each flower.

            if (Array.isArray(object.material)) {

                object.material = object.material.map(
                    (material) => material.clone()
                );

            } else if (object.material) {

                object.material = object.material.clone();

            }

        });

        return model;

    }


    // ======================================
    // ADD FLOWER TO GARDEN
    // ======================================

    async function addFlower(
        type,
        position = {},
        options = {}
    ) {

        if (disposed) {
            throw new Error("Flower manager has been disposed.");
        }


        const settings = CONFIG.flowers.types[type];

        if (!settings) {
            throw new Error(`Invalid flower type: ${type}`);
        }


        if (
            flowers.size + pendingFlowers >=
            CONFIG.flowers.maxFlowers
        ) {

            throw new Error(
                "Maximum flower limit reached."
            );

        }


        pendingFlowers++;


        try {

            const originalModel = await loadModel(type);

            if (disposed) {
                throw new Error("Flower manager has been disposed.");
            }


            // Independent model and materials
            const model = createModelInstance(originalModel);


            // ==================================
            // ROOT GROUP
            // ==================================

            const root = new THREE.Group();

            root.name = `Flower_${type}`;

            root.add(model);


            // ==================================
            // POSITION
            // ==================================

            const x = Number(position.x) || 0;

            const z = Number(position.z) || 0;

            const y = getTerrainHeight(x, z);

            root.position.set(x, y, z);


            // ==================================
            // ROTATION
            // ==================================

            root.rotation.y =
                options.rotation ?? Math.random() * Math.PI * 2;


            // ==================================
            // SCALE
            // ==================================

            const baseScale =
                settings.scale * (options.scale ?? 1);


            const targetScale = new THREE.Vector3(
                baseScale,
                baseScale,
                baseScale
            );


            // ==================================
            // GROWTH ANIMATION
            // ==================================

            const growthEnabled =
                options.grow !== false;

            if (growthEnabled) {

                root.scale.setScalar(0.001);

            } else {

                root.scale.copy(targetScale);

            }


            // ==================================
            // UNIQUE IDENTIFICATION
            // ==================================

            const id = generateID();

            root.userData = {

                id,

                type,

                plantedAt: Date.now(),

                isFlower: true,

                targetScale: baseScale

            };


            // ==================================
            // ADD TO GARDEN
            // ==================================

            flowerGroup.add(root);


            const flowerData = {

                id,

                type,

                object: root,

                targetScale,

                currentScale: growthEnabled
                    ? 0.001
                    : baseScale,

                growthTime: 0,

                growthDuration:
                    options.growthDuration ??
                    CONFIG.flowers.growthDuration,

                isGrowing: growthEnabled

            };


            flowers.set(id, flowerData);


            console.log(
                `Flower planted successfully: ${type}`,
                id
            );


            return flowerData;

        } finally {

            pendingFlowers--;

        }

    }


    // ======================================
    // UPDATE FLOWER GROWTH
    // ======================================

    function update(delta) {

        if (disposed) return;


        flowers.forEach((flower) => {

            if (!flower.isGrowing) return;


            flower.growthTime += delta;


            const progress = Math.min(

                flower.growthTime /
                flower.growthDuration,

                1

            );


            const easedProgress =
                easeOutCubic(progress);


            const scale = THREE.MathUtils.lerp(

                0.001,

                flower.targetScale.x,

                easedProgress

            );


            flower.object.scale.setScalar(scale);


            if (progress >= 1) {

                flower.object.scale.copy(
                    flower.targetScale
                );

                flower.isGrowing = false;

            }

        });

    }


    // ======================================
    // DISPOSE FLOWER INSTANCE
    // ======================================

    function disposeFlowerMaterials(root) {

        root.traverse((object) => {

            if (!object.isMesh || !object.material) {
                return;
            }

            const materials = Array.isArray(object.material)
                ? object.material
                : [object.material];

            materials.forEach((material) => {

                material.dispose();

            });

        });

    }


    // ======================================
    // REMOVE FLOWER
    // ======================================

    function removeFlower(id) {

        const flower = flowers.get(id);

        if (!flower) return false;


        flowerGroup.remove(flower.object);


        // Dispose only cloned materials.
        // Cached geometry must remain available
        // for other flowers of the same type.

        disposeFlowerMaterials(flower.object);


        flowers.delete(id);


        console.log("Flower removed:", id);

        return true;

    }


    // ======================================
    // CLEAR GARDEN
    // ======================================

    function clearGarden() {

        const ids = Array.from(flowers.keys());

        ids.forEach((id) => {

            removeFlower(id);

        });


        console.log("Garden flowers cleared.");

    }


    // ======================================
    // GET FLOWER
    // ======================================

    function getFlower(id) {

        return flowers.get(id) ?? null;

    }


    // ======================================
    // GET ALL FLOWERS
    // ======================================

    function getAllFlowers() {

        return Array.from(flowers.values());

    }


    // ======================================
    // GET FLOWER COUNT
    // ======================================

    function getFlowerCount() {

        return flowers.size;

    }


    // ======================================
    // DISPOSE MANAGER
    // ======================================

    function dispose() {

        if (disposed) return;

        clearGarden();

        disposed = true;


        // Cached geometry/materials are disposed
        // only after all flower instances are removed.

        modelCache.forEach((model) => {

            model.traverse((object) => {

                if (!object.isMesh) return;

                object.geometry?.dispose();

                if (Array.isArray(object.material)) {

                    object.material.forEach((material) => {
                        material.dispose();
                    });

                } else {

                    object.material?.dispose();

                }

            });

        });


        modelCache.clear();

        modelPromises.clear();

        scene.userData.gardenObjects.remove(flowerGroup);

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        addFlower,

        removeFlower,

        clearGarden,

        update,

        getFlower,

        getAllFlowers,

        getFlowerCount,

        flowerGroup,

        dispose

    };

}


/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — FLOWER MANAGER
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


    // Loaded model cache
    const modelCache = new Map();

    // Active flower collection
    const flowers = new Map();


    // ======================================
    // LOAD AND CACHE FLOWER MODEL
    // ======================================

    async function loadModel(type) {

        if (modelCache.has(type)) {

            return modelCache.get(type);

        }


        const settings = CONFIG.flowers.types[type];

        if (!settings) {

            throw new Error(
                `Unknown flower type: ${type}`
            );

        }


        const modelPath =
            `./ASSETS/MODELS/${settings.model}`;


        const gltf = await loader.loadAsync(
            modelPath
        );


        const model = gltf.scene;

        model.traverse((object) => {

            if (!object.isMesh) return;

            object.castShadow = true;

            object.receiveShadow = true;

            if (object.material) {

                object.material.side =
                    THREE.FrontSide;

            }

        });


        modelCache.set(type, model);

        return model;

    }


    // ======================================
    // ADD FLOWER TO GARDEN
    // ======================================

    async function addFlower(
        type,
        position,
        options = {}
    ) {

        if (flowers.size >= CONFIG.flowers.maxFlowers) {

            throw new Error(
                "Maximum flower limit reached."
            );

        }


        const settings = CONFIG.flowers.types[type];

        if (!settings) {

            throw new Error(
                `Invalid flower type: ${type}`
            );

        }


        const originalModel = await loadModel(type);


        // Create independent model instance
        const model = originalModel.clone(true);


        // Create flower root
        const root = new THREE.Group();

        root.name = "Flower_" + type;


        // Add model
        root.add(model);


        // ==================================
        // POSITION
        // ==================================

        const x = position.x ?? 0;

        const z = position.z ?? 0;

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
        // GROWTH INITIALIZATION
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

            isFlower: true

        };


        // ==================================
        // ADD TO SCENE
        // ==================================

        flowerGroup.add(root);


        const flowerData = {

            id,

            type,

            object: root,

            targetScale,

            currentScale: growthEnabled ? 0.001 : baseScale,

            growthTime: 0,

            growthDuration:
                options.growthDuration ??
                CONFIG.flowers.growthDuration,

            isGrowing: growthEnabled

        };


        flowers.set(id, flowerData);


        console.log(
            `🌸 ${type} planted successfully:`,
            id
        );


        return flowerData;

    }


    // ======================================
    // UPDATE FLOWER GROWTH
    // ======================================

    function update(delta) {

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


            // Growth completed
            if (progress >= 1) {

                flower.object.scale.copy(
                    flower.targetScale
                );

                flower.isGrowing = false;

            }

        });

    }


    // ======================================
    // REMOVE FLOWER
    // ======================================

    function removeFlower(id) {

        const flower = flowers.get(id);

        if (!flower) return false;


        flowerGroup.remove(flower.object);


        // Dispose independent geometry
        flower.object.traverse((object) => {

            if (!object.isMesh) return;

            object.geometry.dispose();

        });


        flowers.delete(id);


        console.log(
            "Flower removed:",
            id
        );


        return true;

    }


    // ======================================
    // REMOVE ALL FLOWERS
    // ======================================

    function clearGarden() {

        const ids = Array.from(
            flowers.keys()
        );


        ids.forEach((id) => {

            removeFlower(id);

        });


        console.log(
            "Garden flowers cleared."
        );

    }


    // ======================================
    // GET FLOWER BY ID
    // ======================================

    function getFlower(id) {

        return flowers.get(id) ?? null;

    }


    // ======================================
    // GET ALL FLOWERS
    // ======================================

    function getAllFlowers() {

        return Array.from(
            flowers.values()
        );

    }


    // ======================================
    // GET FLOWER COUNT
    // ======================================

    function getFlowerCount() {

        return flowers.size;

    }


    // ======================================
    // RETURN PUBLIC API
    // ======================================

    return {

        addFlower,

        removeFlower,

        clearGarden,

        update,

        getFlower,

        getAllFlowers,

        getFlowerCount,

        flowerGroup

    };

}

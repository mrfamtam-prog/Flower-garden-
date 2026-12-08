
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — NATURAL WIND SYSTEM
========================================== */

import * as THREE from "three";
import { CONFIG } from "./config.js";


// ==========================================
// CREATE WIND SYSTEM
// ==========================================

export function createWindSystem(flowerManager) {

    const flowers = new Map();

    const windDirection = new THREE.Vector2(
        1,
        0.35
    ).normalize();


    // ======================================
    // WIND SETTINGS
    // ======================================

    let windStrength =
        CONFIG.flowers.windStrength;

    let windSpeed =
        CONFIG.flowers.swaySpeed;

    let elapsedTime = 0;

    let enabled = true;


    // ======================================
    // REGISTER FLOWERS
    // ======================================

    function registerFlower(flower) {

        if (!flower || !flower.root) return;


        if (flowers.has(flower.id)) return;


        flowers.set(flower.id, {

            root: flower.root,

            phase: Math.random() * Math.PI * 2,

            frequency:
                0.7 + Math.random() * 0.8,

            amplitude:
                0.65 + Math.random() * 0.7,

            secondaryPhase:
                Math.random() * Math.PI * 2,

            baseRotationX: flower.root.rotation.x,

            baseRotationZ: flower.root.rotation.z

        });

    }


    // ======================================
    // UNREGISTER FLOWER
    // ======================================

    function unregisterFlower(id) {

        flowers.delete(id);

    }


    // ======================================
    // SYNC FLOWERS
    // ======================================

    function syncFlowers() {

        const currentFlowers =
            flowerManager.getAllFlowers();


        const activeIds = new Set();


        currentFlowers.forEach(flower => {

            activeIds.add(flower.id);

            registerFlower(flower);

        });


        for (const id of flowers.keys()) {

            if (!activeIds.has(id)) {

                flowers.delete(id);

            }

        }

    }


    // ======================================
    // UPDATE WIND
    // ======================================

    function update(delta) {

        if (!enabled) return;


        const safeDelta = Math.min(delta, 0.05);

        elapsedTime += safeDelta;


        syncFlowers();


        // Slowly changing wind intensity
        const windVariation =

            0.72 +

            Math.sin(elapsedTime * 0.28) * 0.16 +

            Math.sin(elapsedTime * 0.11) * 0.12;


        const currentWind =

            windStrength *
            Math.max(0.25, windVariation);


        // ==================================
        // FLOWER SWAY
        // ==================================

        for (const data of flowers.values()) {

            const root = data.root;


            if (!root) continue;


            const time =

                elapsedTime *
                windSpeed *
                data.frequency;


            const primaryWave =

                Math.sin(time + data.phase);


            const secondaryWave =

                Math.sin(
                    time * 0.55 +
                    data.secondaryPhase
                );


            const gust =

                Math.sin(
                    elapsedTime * 0.19 +
                    data.phase
                );


            const sway =

                currentWind *
                data.amplitude;


            // Gentle organic movement
            const targetRotationX =

                data.baseRotationX +

                windDirection.y *
                primaryWave *
                sway;


            const targetRotationZ =

                data.baseRotationZ +

                windDirection.x *
                (
                    primaryWave * 0.7 +
                    secondaryWave * 0.3
                ) *
                sway;


            const smoothness =

                1 - Math.exp(-safeDelta * 5);


            root.rotation.x = THREE.MathUtils.lerp(

                root.rotation.x,

                targetRotationX,

                smoothness

            );


            root.rotation.z = THREE.MathUtils.lerp(

                root.rotation.z,

                targetRotationZ,

                smoothness

            );


            // Very subtle wind gust response
            root.rotation.y +=

                gust *
                currentWind *
                safeDelta *
                0.08;

        }

    }


    // ======================================
    // CHANGE WIND STRENGTH
    // ======================================

    function setStrength(value) {

        windStrength = THREE.MathUtils.clamp(

            Number(value),

            0,

            0.25

        );

    }


    // ======================================
    // CHANGE WIND SPEED
    // ======================================

    function setSpeed(value) {

        windSpeed = THREE.MathUtils.clamp(

            Number(value),

            0,

            5

        );

    }


    // ======================================
    // CHANGE WIND DIRECTION
    // ======================================

    function setDirection(x, z) {

        windDirection.set(x, z);


        if (windDirection.lengthSq() > 0) {

            windDirection.normalize();

        }

    }


    // ======================================
    // ENABLE / DISABLE
    // ======================================

    function setEnabled(value) {

        enabled = Boolean(value);


        if (!enabled) {

            flowers.forEach(data => {

                if (!data.root) return;

                data.root.rotation.x =
                    data.baseRotationX;

                data.root.rotation.z =
                    data.baseRotationZ;

            });

        }

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        flowers.forEach(data => {

            if (!data.root) return;

            data.root.rotation.x =
                data.baseRotationX;

            data.root.rotation.z =
                data.baseRotationZ;

        });


        flowers.clear();

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        update,

        registerFlower,

        unregisterFlower,

        syncFlowers,

        setStrength,

        setSpeed,

        setDirection,

        setEnabled,

        dispose,

        getStrength: () => windStrength,

        isEnabled: () => enabled

    };

}

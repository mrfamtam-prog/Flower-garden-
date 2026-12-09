
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — ADVANCED NATURAL WIND SYSTEM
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

        const root = flower.root;

        flowers.set(flower.id, {

            root,

            phase: Math.random() * Math.PI * 2,

            frequency:
                0.7 + Math.random() * 0.8,

            amplitude:
                0.65 + Math.random() * 0.7,

            secondaryPhase:
                Math.random() * Math.PI * 2,

            gustPhase:
                Math.random() * Math.PI * 2,

            baseRotationX: root.rotation.x,

            baseRotationY: root.rotation.y,

            baseRotationZ: root.rotation.z,

            currentSwayX: 0,

            currentSwayZ: 0

        });

    }


    // ======================================
    // UNREGISTER FLOWER
    // ======================================

    function unregisterFlower(id) {

        const data = flowers.get(id);

        if (!data) return;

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

        const safeDelta = Math.min(
            Math.max(delta, 0),
            0.05
        );

        elapsedTime += safeDelta;

        syncFlowers();


        // ==================================
        // NATURAL WIND VARIATION
        // ==================================

        const windVariation =

            0.75 +

            Math.sin(elapsedTime * 0.28) * 0.15 +

            Math.sin(elapsedTime * 0.11) * 0.10;

        const currentWind =

            windStrength *
            Math.max(0.3, windVariation);


        // ==================================
        // FLOWER SWAY ANIMATION
        // ==================================

        for (const data of flowers.values()) {

            const root = data.root;

            if (!root) continue;

            const time =

                elapsedTime *
                windSpeed *
                data.frequency;


            // Primary movement

            const primaryWave = Math.sin(
                time + data.phase
            );


            // Secondary movement

            const secondaryWave = Math.sin(

                time * 0.55 +
                data.secondaryPhase

            );


            // Slow wind gusts

            const gustWave = Math.max(

                0,

                Math.sin(
                    elapsedTime * 0.35 +
                    data.gustPhase
                )

            );


            const sway =

                currentWind *
                data.amplitude;


            const gustStrength =

                1 + gustWave * 0.35;


            // ==================================
            // TARGET ROTATIONS
            // ==================================

            const targetSwayX =

                windDirection.y *

                primaryWave *

                sway *

                gustStrength;


            const targetSwayZ =

                windDirection.x *

                (
                    primaryWave * 0.7 +
                    secondaryWave * 0.3
                ) *

                sway *

                gustStrength;


            // ==================================
            // SMOOTH MOVEMENT
            // ==================================

            const smoothness =

                1 - Math.exp(-safeDelta * 4.5);


            data.currentSwayX =
                THREE.MathUtils.lerp(

                    data.currentSwayX,

                    targetSwayX,

                    smoothness

                );


            data.currentSwayZ =
                THREE.MathUtils.lerp(

                    data.currentSwayZ,

                    targetSwayZ,

                    smoothness

                );


            // ==================================
            // APPLY ROTATION
            // ==================================

            root.rotation.x =

                data.baseRotationX +
                data.currentSwayX;


            root.rotation.y =

                data.baseRotationY +

                Math.sin(
                    time * 0.35 +
                    data.phase
                ) *

                sway *
                0.035;


            root.rotation.z =

                data.baseRotationZ +
                data.currentSwayZ;

        }

    }


    // ======================================
    // CHANGE WIND STRENGTH
    // ======================================

    function setStrength(value) {

        const number = Number(value);

        if (!Number.isFinite(number)) return;

        windStrength = THREE.MathUtils.clamp(

            number,

            0,

            0.25

        );

    }


    // ======================================
    // CHANGE WIND SPEED
    // ======================================

    function setSpeed(value) {

        const number = Number(value);

        if (!Number.isFinite(number)) return;

        windSpeed = THREE.MathUtils.clamp(

            number,

            0,

            5

        );

    }


    // ======================================
    // CHANGE WIND DIRECTION
    // ======================================

    function setDirection(x, z) {

        if (
            !Number.isFinite(x) ||
            !Number.isFinite(z)
        ) return;

        windDirection.set(x, z);

        if (windDirection.lengthSq() > 0) {

            windDirection.normalize();

        }

    }


    // ======================================
    // RESET FLOWER ROTATIONS
    // ======================================

    function resetFlowers() {

        flowers.forEach(data => {

            if (!data.root) return;

            data.currentSwayX = 0;

            data.currentSwayZ = 0;

            data.root.rotation.set(

                data.baseRotationX,

                data.baseRotationY,

                data.baseRotationZ

            );

        });

    }


    // ======================================
    // ENABLE / DISABLE
    // ======================================

    function setEnabled(value) {

        enabled = Boolean(value);

        if (!enabled) {

            resetFlowers();

        }

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        resetFlowers();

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


/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — PARTICLE EFFECTS SYSTEM
========================================== */

import * as THREE from "three";
import { CONFIG } from "./config.js";
import { random } from "./utils.js";


// ==========================================
// CREATE PARTICLE EFFECTS
// ==========================================

export function createParticleEffects(scene) {

    const particleGroup =
        scene.userData.atmosphericEffects;


    // ======================================
    // PARTICLE CONFIGURATION
    // ======================================

    const fireflyCount =
        CONFIG.particles.fireflies;

    const pollenCount =
        CONFIG.particles.pollen;


    const gardenWidth =
        CONFIG.garden.width;

    const gardenDepth =
        CONFIG.garden.depth;


    // ======================================
    // FIRELY DATA
    // ======================================

    const fireflyPositions =
        new Float32Array(fireflyCount * 3);

    const fireflyColors =
        new Float32Array(fireflyCount * 3);

    const fireflies = [];


    for (let i = 0; i < fireflyCount; i++) {

        const x = random(
            -gardenWidth / 2,
            gardenWidth / 2
        );

        const y = random(0.5, 5);

        const z = random(
            -gardenDepth / 2,
            gardenDepth / 2
        );


        fireflies.push({

            x,

            y,

            z,

            originX: x,

            originY: y,

            originZ: z,

            phase: random(0, Math.PI * 2),

            speed: random(0.4, 1.2),

            radius: random(0.3, 1.2),

            pulseSpeed: random(1.5, 3.5)

        });


        const index = i * 3;


        fireflyPositions[index] = x;

        fireflyPositions[index + 1] = y;

        fireflyPositions[index + 2] = z;


        fireflyColors[index] = 1;

        fireflyColors[index + 1] =
            random(0.65, 0.9);

        fireflyColors[index + 2] =
            random(0.2, 0.55);

    }


    // ======================================
    // FIREFLY GEOMETRY
    // ======================================

    const fireflyGeometry =
        new THREE.BufferGeometry();


    fireflyGeometry.setAttribute(

        "position",

        new THREE.BufferAttribute(
            fireflyPositions,
            3
        )

    );


    fireflyGeometry.setAttribute(

        "color",

        new THREE.BufferAttribute(
            fireflyColors,
            3
        )

    );


    // ======================================
    // FIREFLY MATERIAL
    // ======================================

    const fireflyMaterial =
        new THREE.PointsMaterial({

            size: 0.16,

            vertexColors: true,

            transparent: true,

            opacity: 0.9,

            blending: THREE.AdditiveBlending,

            depthWrite: false,

            sizeAttenuation: true

        });


    const fireflyPoints =
        new THREE.Points(
            fireflyGeometry,
            fireflyMaterial
        );


    particleGroup.add(fireflyPoints);


    // ======================================
    // POLLEN PARTICLE DATA
    // ======================================

    const pollenPositions =
        new Float32Array(pollenCount * 3);

    const pollen = [];


    for (let i = 0; i < pollenCount; i++) {

        const x = random(
            -gardenWidth / 2,
            gardenWidth / 2
        );

        const y = random(0.2, 4);

        const z = random(
            -gardenDepth / 2,
            gardenDepth / 2
        );


        pollen.push({

            x,

            y,

            z,

            phase: random(0, Math.PI * 2),

            speed: random(0.15, 0.6),

            drift: random(0.1, 0.4),

            radius: random(0.2, 0.8)

        });


        const index = i * 3;

        pollenPositions[index] = x;

        pollenPositions[index + 1] = y;

        pollenPositions[index + 2] = z;

    }


    // ======================================
    // POLLEN GEOMETRY
    // ======================================

    const pollenGeometry =
        new THREE.BufferGeometry();


    pollenGeometry.setAttribute(

        "position",

        new THREE.BufferAttribute(
            pollenPositions,
            3
        )

    );


    // ======================================
    // POLLEN MATERIAL
    // ======================================

    const pollenMaterial =
        new THREE.PointsMaterial({

            color: 0xffdca0,

            size: 0.055,

            transparent: true,

            opacity: 0.65,

            blending: THREE.AdditiveBlending,

            depthWrite: false,

            sizeAttenuation: true

        });


    const pollenPoints =
        new THREE.Points(
            pollenGeometry,
            pollenMaterial
        );


    particleGroup.add(pollenPoints);


    // ======================================
    // ANIMATION UPDATE
    // ======================================

    function update(delta, elapsedTime) {

        const safeDelta = Math.min(delta, 0.05);


        // ==================================
        // UPDATE FIREFLIES
        // ==================================

        for (let i = 0; i < fireflies.length; i++) {

            const particle = fireflies[i];

            const index = i * 3;


            const time =
                elapsedTime * particle.speed +
                particle.phase;


            const x =
                particle.originX +
                Math.sin(time) * particle.radius;

            const y =
                particle.originY +
                Math.sin(time * 1.4) * 0.45;

            const z =
                particle.originZ +
                Math.cos(time * 0.8) * particle.radius;


            fireflyPositions[index] = x;

            fireflyPositions[index + 1] = y;

            fireflyPositions[index + 2] = z;


            // Natural glowing pulse
            const glow =
                0.55 +
                Math.sin(
                    elapsedTime * particle.pulseSpeed +
                    particle.phase
                ) * 0.35;


            fireflyColors[index] =
                glow;

            fireflyColors[index + 1] =
                glow * 0.8;

            fireflyColors[index + 2] =
                glow * 0.35;

        }


        fireflyGeometry.attributes.position
            .needsUpdate = true;

        fireflyGeometry.attributes.color
            .needsUpdate = true;


        // ==================================
        // UPDATE POLLEN
        // ==================================

        for (let i = 0; i < pollen.length; i++) {

            const particle = pollen[i];

            const index = i * 3;


            particle.y +=
                particle.speed * safeDelta;


            const time =
                elapsedTime + particle.phase;


            const x =
                particle.x +
                Math.sin(time) * particle.drift;

            const z =
                particle.z +
                Math.cos(time * 0.7) * particle.drift;


            if (particle.y > 5) {

                particle.y = 0.2;

                particle.x = random(
                    -gardenWidth / 2,
                    gardenWidth / 2
                );

                particle.z = random(
                    -gardenDepth / 2,
                    gardenDepth / 2
                );

            }


            pollenPositions[index] = x;

            pollenPositions[index + 1] =
                particle.y;

            pollenPositions[index + 2] = z;

        }


        pollenGeometry.attributes.position
            .needsUpdate = true;

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        particleGroup.remove(fireflyPoints);

        particleGroup.remove(pollenPoints);


        fireflyGeometry.dispose();

        fireflyMaterial.dispose();

        pollenGeometry.dispose();

        pollenMaterial.dispose();

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        update,

        dispose,

        fireflyPoints,

        pollenPoints

    };

}

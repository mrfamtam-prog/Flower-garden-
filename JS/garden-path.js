
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — NATURAL STONE PATHWAY
========================================== */

import * as THREE from "three";

import { random } from "./utils.js";

import { getTerrainHeight } from "./environment.js";


// ==========================================
// CREATE GARDEN PATH
// ==========================================

export function createGardenPath(scene, options = {}) {

    const settings = {

        length: options.length ?? 20,

        width: options.width ?? 2.8,

        stoneCount: options.stoneCount ?? 17,

        startZ: options.startZ ?? 17,

        endZ: options.endZ ?? -3

    };


    const group = new THREE.Group();

    group.name = "NaturalGardenPath";


    scene.userData.environment?.add(group)
        || scene.add(group);


    // ======================================
    // STONE MATERIALS
    // ======================================

    const stoneMaterials = [

        new THREE.MeshStandardMaterial({

            color: "#77766e",

            roughness: 0.94,

            metalness: 0

        }),

        new THREE.MeshStandardMaterial({

            color: "#65675f",

            roughness: 0.96,

            metalness: 0

        }),

        new THREE.MeshStandardMaterial({

            color: "#89877c",

            roughness: 0.91,

            metalness: 0

        })

    ];


    // ======================================
    // STONE GEOMETRY
    // ======================================

    const stoneGeometry = new THREE.DodecahedronGeometry(
        1,
        1
    );


    const stones = [];


    // ======================================
    // CREATE INDIVIDUAL STONES
    // ======================================

    for (
        let i = 0;
        i < settings.stoneCount;
        i++
    ) {

        const progress =

            i / Math.max(1, settings.stoneCount - 1);


        const z =

            settings.startZ +
            (settings.endZ - settings.startZ) *
            progress;


        const curve =

            Math.sin(progress * Math.PI * 1.5) * 0.8;


        const x =

            curve +
            random(-0.35, 0.35);


        const stone = new THREE.Mesh(

            stoneGeometry,

            stoneMaterials[
                Math.floor(
                    random(0, stoneMaterials.length)
                )
            ]

        );


        const stoneWidth = random(0.85, 1.3);

        const stoneDepth = random(0.8, 1.25);

        const stoneHeight = random(0.12, 0.22);


        stone.scale.set(

            stoneWidth,

            stoneHeight,

            stoneDepth

        );


        stone.position.set(

            x,

            getTerrainHeight(x, z) + stoneHeight * 0.55,

            z

        );


        stone.rotation.set(

            random(-0.06, 0.06),

            random(-0.35, 0.35),

            random(-0.05, 0.05)

        );


        stone.castShadow = true;

        stone.receiveShadow = true;

        stone.name = `PathStone-${i + 1}`;


        group.add(stone);

        stones.push(stone);

    }


    // ======================================
    // PATHSIDE LANTERNS
    // ======================================

    const lanterns = [];

    const lanternCount = 4;


    const lanternBaseMaterial =
        new THREE.MeshStandardMaterial({

            color: "#34312b",

            roughness: 0.7,

            metalness: 0.35

        });


    const lanternGlowMaterial =
        new THREE.MeshStandardMaterial({

            color: "#ffd99a",

            emissive: "#ffb95c",

            emissiveIntensity: 2.2,

            roughness: 0.35

        });


    const baseGeometry =
        new THREE.CylinderGeometry(
            0.16,
            0.22,
            0.12,
            8
        );


    const poleGeometry =
        new THREE.CylinderGeometry(
            0.045,
            0.065,
            0.65,
            8
        );


    const lightGeometry =
        new THREE.SphereGeometry(
            0.14,
            12,
            12
        );


    for (let i = 0; i < lanternCount; i++) {

        const progress =

            (i + 0.5) / lanternCount;


        const z =

            settings.startZ +
            (settings.endZ - settings.startZ) *
            progress;


        const centerX =

            Math.sin(progress * Math.PI * 1.5) * 0.8;


        const side = i % 2 === 0 ? -1 : 1;


        const x =

            centerX +
            side * (settings.width * 0.85);


        const y = getTerrainHeight(x, z);


        const lantern = new THREE.Group();

        lantern.position.set(x, y, z);


        const base = new THREE.Mesh(

            baseGeometry,

            lanternBaseMaterial

        );

        base.position.y = 0.06;


        const pole = new THREE.Mesh(

            poleGeometry,

            lanternBaseMaterial

        );

        pole.position.y = 0.43;


        const glow = new THREE.Mesh(

            lightGeometry,

            lanternGlowMaterial

        );

        glow.position.y = 0.83;


        lantern.add(base, pole, glow);


        // Only a few real lights to keep
        // rendering performance reasonable.

        const light = new THREE.PointLight(

            0xffc982,

            1.8,

            7,

            2

        );

        light.position.y = 0.9;

        light.castShadow = false;


        lantern.add(light);

        group.add(lantern);


        lanterns.push({

            group: lantern,

            glow,

            light,

            phase: random(0, Math.PI * 2)

        });

    }


    // ======================================
    // SUBTLE LANTERN ANIMATION
    // ======================================

    let elapsed = 0;


    function update(delta) {

        elapsed += delta;


        for (const item of lanterns) {

            const flicker =

                1 +
                Math.sin(
                    elapsed * 2.1 + item.phase
                ) * 0.07;


            item.light.intensity = 1.8 * flicker;


            item.glow.scale.setScalar(

                1 +
                Math.sin(
                    elapsed * 1.5 + item.phase
                ) * 0.025

            );

        }

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        group.parent?.remove(group);


        stoneGeometry.dispose();


        for (const material of stoneMaterials) {

            material.dispose();

        }


        baseGeometry.dispose();

        poleGeometry.dispose();

        lightGeometry.dispose();


        lanternBaseMaterial.dispose();

        lanternGlowMaterial.dispose();


        stones.length = 0;

        lanterns.length = 0;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        group,

        stones,

        lanterns,

        update,

        dispose

    };

}

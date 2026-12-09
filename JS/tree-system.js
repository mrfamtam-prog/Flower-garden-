
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — PROCEDURAL TREE SYSTEM
========================================== */

import * as THREE from "three";

import { random } from "./utils.js";

import { getTerrainHeight } from "./environment.js";


// ==========================================
// CREATE TREE SYSTEM
// ==========================================

export function createTreeSystem(scene, options = {}) {

    const settings = {

        count: options.count ?? 18,

        area: options.area ?? 34,

        minHeight: options.minHeight ?? 4,

        maxHeight: options.maxHeight ?? 8

    };


    const group = new THREE.Group();

    group.name = "GardenTrees";

    if (scene.userData.environment) {
        scene.userData.environment.add(group);
    } else {
        scene.add(group);
    }


    // ======================================
    // SHARED GEOMETRIES
    // ======================================

    const trunkGeometry =
        new THREE.CylinderGeometry(
            0.12,
            0.24,
            1,
            8
        );


    const branchGeometry =
        new THREE.CylinderGeometry(
            0.045,
            0.09,
            1,
            6
        );


    const foliageGeometry =
        new THREE.IcosahedronGeometry(
            1,
            2
        );


    // ======================================
    // MATERIALS
    // ======================================

    const trunkMaterial =
        new THREE.MeshStandardMaterial({

            color: "#49352b",

            roughness: 1

        });


    const foliageMaterials = [

        new THREE.MeshStandardMaterial({

            color: "#203d2a",

            roughness: 1

        }),

        new THREE.MeshStandardMaterial({

            color: "#2c4931",

            roughness: 1

        }),

        new THREE.MeshStandardMaterial({

            color: "#38553a",

            roughness: 1

        }),

        new THREE.MeshStandardMaterial({

            color: "#294235",

            roughness: 1

        })

    ];


    // ======================================
    // TREE COLLECTION
    // ======================================

    const trees = [];


    // ======================================
    // CREATE TREE
    // ======================================

    function createTree(x, z, height) {

        const tree = new THREE.Group();

        tree.name = "ProceduralTree";


        const trunk = new THREE.Mesh(

            trunkGeometry,

            trunkMaterial

        );


        trunk.scale.set(

            1,

            height * 0.48,

            1

        );


        trunk.position.y = height * 0.24;

        trunk.castShadow = true;

        trunk.receiveShadow = true;

        tree.add(trunk);


        // ==================================
        // BRANCHES
        // ==================================

        const branchCount = 3;

        for (let i = 0; i < branchCount; i++) {

            const branch = new THREE.Mesh(

                branchGeometry,

                trunkMaterial

            );


            const branchHeight = height * 0.2;

            const angle =
                (i / branchCount) * Math.PI * 2;


            branch.scale.set(

                1,

                branchHeight,

                1

            );


            branch.position.set(

                Math.cos(angle) * height * 0.13,

                height * (0.48 + i * 0.07),

                Math.sin(angle) * height * 0.13

            );


            branch.rotation.z =

                Math.cos(angle) * -0.7;


            branch.rotation.x =

                Math.sin(angle) * 0.7;


            branch.rotation.y = angle;


            branch.castShadow = true;

            tree.add(branch);

        }


        // ==================================
        // LAYERED FOLIAGE
        // ==================================

        const foliageLayers = 4;


        for (
            let i = 0;
            i < foliageLayers;
            i++
        ) {

            const foliage = new THREE.Mesh(

                foliageGeometry,

                foliageMaterials[
                    Math.floor(
                        random(0, foliageMaterials.length)
                    )
                ]

            );


            const layerProgress =
                i / (foliageLayers - 1);


            const foliageScale =

                height *
                (0.17 + (1 - layerProgress) * 0.07);


            foliage.scale.set(

                foliageScale * random(0.9, 1.15),

                foliageScale * random(0.85, 1.1),

                foliageScale * random(0.9, 1.15)

            );


            foliage.position.set(

                random(-0.12, 0.12) * height,

                height * (0.55 + layerProgress * 0.12),

                random(-0.12, 0.12) * height

            );


            foliage.rotation.set(

                random(-0.2, 0.2),

                random(0, Math.PI * 2),

                random(-0.2, 0.2)

            );


            foliage.castShadow = true;

            foliage.receiveShadow = true;


            tree.add(foliage);

        }


        // ==================================
        // FINAL POSITION
        // ==================================

        tree.position.set(

            x,

            getTerrainHeight(x, z),

            z

        );


        tree.rotation.y = random(

            0,

            Math.PI * 2

        );


        group.add(tree);

        trees.push(tree);

    }


    // ======================================
    // NATURAL TREE PLACEMENT
    // ======================================

    let attempts = 0;

    const maxAttempts = settings.count * 12;


    while (

        trees.length < settings.count &&

        attempts < maxAttempts

    ) {

        attempts++;


        const x = random(

            -settings.area / 2,

            settings.area / 2

        );


        const z = random(

            -settings.area / 2,

            settings.area / 2

        );


        // Keep the main garden area open.

        if (

            Math.abs(x) < 9 &&

            z > -8 &&

            z < 18

        ) {

            continue;

        }


        const height = random(

            settings.minHeight,

            settings.maxHeight

        );


        createTree(x, z, height);

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        group.parent?.remove(group);


        trunkGeometry.dispose();

        branchGeometry.dispose();

        foliageGeometry.dispose();

        trunkMaterial.dispose();


        for (const material of foliageMaterials) {

            material.dispose();

        }


        trees.length = 0;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        group,

        trees,

        dispose

    };

}

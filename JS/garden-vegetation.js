
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — PROCEDURAL VEGETATION
========================================== */

import * as THREE from "three";

import { random } from "./utils.js";

import { getTerrainHeight } from "./environment.js";


// ==========================================
// CREATE GARDEN VEGETATION
// ==========================================

export function createGardenVegetation(scene, options = {}) {

    const settings = {

        bushCount: options.bushCount ?? 32,

        grassClusterCount:
            options.grassClusterCount ?? 75,

        flowerClusterCount:
            options.flowerClusterCount ?? 24,

        area: options.area ?? 32

    };


    const group = new THREE.Group();

    group.name = "GardenVegetation";

    if (scene.userData.environment) {
        scene.userData.environment.add(group);
    } else {
        scene.add(group);
    }


    // ======================================
    // MATERIALS
    // ======================================

    const bushMaterials = [

        new THREE.MeshStandardMaterial({

            color: "#243f2b",

            roughness: 1

        }),

        new THREE.MeshStandardMaterial({

            color: "#315238",

            roughness: 1

        }),

        new THREE.MeshStandardMaterial({

            color: "#405c39",

            roughness: 1

        })

    ];


    const grassMaterial =
        new THREE.MeshStandardMaterial({

            color: "#607d48",

            roughness: 1,

            side: THREE.DoubleSide

        });


    const flowerMaterials = [

        new THREE.MeshStandardMaterial({

            color: "#dca8bf",

            roughness: 0.8,

            emissive: "#4d2039",

            emissiveIntensity: 0.15

        }),

        new THREE.MeshStandardMaterial({

            color: "#e6c88d",

            roughness: 0.8,

            emissive: "#49351c",

            emissiveIntensity: 0.15

        }),

        new THREE.MeshStandardMaterial({

            color: "#aebbdc",

            roughness: 0.8,

            emissive: "#252f52",

            emissiveIntensity: 0.15

        })

    ];


    // ======================================
    // BUSH GEOMETRY
    // ======================================

    const bushGeometry =
        new THREE.IcosahedronGeometry(1, 1);


    const bushParts = [];


    // ======================================
    // CREATE BUSHES
    // ======================================

    for (
        let i = 0;
        i < settings.bushCount;
        i++
    ) {

        const bush = new THREE.Group();

        const x = random(
            -settings.area / 2,
            settings.area / 2
        );

        const z = random(
            -settings.area / 2,
            settings.area / 2
        );


        // Keep the central path relatively clear.

        if (Math.abs(x) < 2.8 && z > -4 && z < 18) {

            continue;

        }


        const groundY = getTerrainHeight(x, z);


        const clusterSize = random(0.55, 1.05);


        for (let j = 0; j < 4; j++) {

            const material = bushMaterials[
                Math.floor(
                    random(0, bushMaterials.length)
                )
            ];


            const leaf = new THREE.Mesh(

                bushGeometry,

                material

            );


            const size = random(0.35, 0.65)
                * clusterSize;


            leaf.scale.set(

                size * random(0.85, 1.2),

                size * random(0.8, 1.25),

                size * random(0.85, 1.2)

            );


            leaf.position.set(

                random(-0.35, 0.35),

                random(0.2, 0.65),

                random(-0.35, 0.35)

            );


            leaf.castShadow = true;

            leaf.receiveShadow = true;


            bush.add(leaf);

        }


        bush.position.set(x, groundY, z);

        bush.rotation.y = random(0, Math.PI * 2);


        group.add(bush);

        bushParts.push(bush);

    }


    // ======================================
    // GRASS CLUSTERS
    // ======================================

    const grassGeometry =
        new THREE.BufferGeometry();


    const grassPositions = [];

    const grassIndices = [];


    const bladesPerCluster = 5;

    const bladeHeight = 0.42;

    const bladeWidth = 0.055;


    for (
        let i = 0;
        i < settings.grassClusterCount;
        i++
    ) {

        const x = random(
            -settings.area / 2,
            settings.area / 2
        );

        const z = random(
            -settings.area / 2,
            settings.area / 2
        );


        if (Math.abs(x) < 1.8 && z > -4 && z < 18) {

            continue;

        }


        const baseX = x;

        const baseZ = z;

        const baseY = getTerrainHeight(x, z);


        for (let j = 0; j < bladesPerCluster; j++) {

            const angle = random(0, Math.PI * 2);

            const offsetX = Math.cos(angle) * 0.12;

            const offsetZ = Math.sin(angle) * 0.12;

            const height = bladeHeight * random(0.65, 1.2);

            const width = bladeWidth * random(0.7, 1.2);


            const start = grassPositions.length / 3;


            grassPositions.push(

                baseX + offsetX - width,
                baseY,
                baseZ + offsetZ,

                baseX + offsetX + width,
                baseY,
                baseZ + offsetZ,

                baseX + offsetX + random(-0.1, 0.1),
                baseY + height,
                baseZ + offsetZ + random(-0.1, 0.1)

            );


            grassIndices.push(

                start,
                start + 1,
                start + 2

            );

        }

    }


    grassGeometry.setAttribute(

        "position",

        new THREE.Float32BufferAttribute(
            grassPositions,
            3
        )

    );


    grassGeometry.setIndex(grassIndices);

    grassGeometry.computeVertexNormals();


    const grass = new THREE.Mesh(

        grassGeometry,

        grassMaterial

    );


    grass.name = "DecorativeGrass";

    grass.frustumCulled = true;

    group.add(grass);


    // ======================================
    // SMALL DECORATIVE FLOWERS
    // ======================================

    const flowerGroup = new THREE.Group();

    flowerGroup.name = "WildflowerClusters";


    const stemGeometry =
        new THREE.CylinderGeometry(
            0.018,
            0.025,
            0.28,
            5
        );


    const petalGeometry =
        new THREE.SphereGeometry(
            0.09,
            8,
            6
        );


    const stemMaterial =
        new THREE.MeshStandardMaterial({

            color: "#496a40",

            roughness: 1

        });


    for (
        let i = 0;
        i < settings.flowerClusterCount;
        i++
    ) {

        const x = random(
            -settings.area / 2,
            settings.area / 2
        );

        const z = random(
            -settings.area / 2,
            settings.area / 2
        );


        if (Math.abs(x) < 2.5 && z > -4 && z < 18) {

            continue;

        }


        const flower = new THREE.Group();

        const groundY = getTerrainHeight(x, z);


        const stem = new THREE.Mesh(

            stemGeometry,

            stemMaterial

        );

        stem.position.y = 0.14;

        flower.add(stem);


        const petal = new THREE.Mesh(

            petalGeometry,

            flowerMaterials[
                Math.floor(
                    random(0, flowerMaterials.length)
                )
            ]

        );


        petal.scale.set(1, 0.7, 1);

        petal.position.y = 0.3;

        flower.add(petal);


        flower.position.set(x, groundY, z);

        flower.rotation.y = random(0, Math.PI * 2);


        flowerGroup.add(flower);

    }


    group.add(flowerGroup);


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        group.parent?.remove(group);


        bushGeometry.dispose();

        grassGeometry.dispose();

        grassMaterial.dispose();

        stemGeometry.dispose();

        petalGeometry.dispose();

        stemMaterial.dispose();


        for (const material of bushMaterials) {

            material.dispose();

        }


        for (const material of flowerMaterials) {

            material.dispose();

        }


        bushParts.length = 0;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        group,

        bushes: bushParts,

        grass,

        flowerGroup,

        dispose

    };

}

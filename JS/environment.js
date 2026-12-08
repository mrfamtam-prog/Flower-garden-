
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — NATURAL ENVIRONMENT
========================================== */

import * as THREE from "three";

import { CONFIG } from "./config.js";

import { random } from "./utils.js";


// ==========================================
// TERRAIN HEIGHT
// ==========================================

export function getTerrainHeight(x, z) {

    return (
        Math.sin(x * 0.22) * 0.10 +
        Math.cos(z * 0.19) * 0.08 +
        Math.sin((x + z) * 0.12) * 0.06
    );

}


// ==========================================
// CREATE GARDEN ENVIRONMENT
// ==========================================

export function createEnvironment(scene) {

    const environment = scene.userData.environment;

    if (!environment) {
        throw new Error("Environment group not found.");
    }


    // ======================================
    // 1. NATURAL SOIL TERRAIN
    // ======================================

    const width = CONFIG.garden.width;
    const depth = CONFIG.garden.depth;

    const terrainGeometry = new THREE.PlaneGeometry(
        width,
        depth,
        80,
        80
    );

    const positions = terrainGeometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {

        const x = positions.getX(i);
        const z = -positions.getY(i);

        positions.setZ(
            i,
            getTerrainHeight(x, z)
        );

    }

    terrainGeometry.rotateX(-Math.PI / 2);

    terrainGeometry.computeVertexNormals();


    const soilMaterial = new THREE.MeshStandardMaterial({

        color: CONFIG.garden.soilColor,

        roughness: 0.96,

        metalness: 0.0,

        side: THREE.DoubleSide

    });


    const ground = new THREE.Mesh(
        terrainGeometry,
        soilMaterial
    );

    ground.name = "NaturalGardenGround";

    ground.receiveShadow = true;

    ground.userData.isPlantable = true;

    environment.add(ground);


    // ======================================
    // 2. GRASS BLADE GEOMETRY
    // ======================================

    const grassGeometry = new THREE.BufferGeometry();

    grassGeometry.setAttribute(

        "position",

        new THREE.Float32BufferAttribute([

            -0.045, 0, 0,

             0.045, 0, 0,

             0.025, 0.35, 0,

             0.025, 0.35, 0,

            -0.025, 0.35, 0,

            -0.045, 0, 0

        ], 3)

    );

    grassGeometry.computeVertexNormals();


    const grassMaterial = new THREE.MeshStandardMaterial({

        color: 0x527447,

        roughness: 0.92,

        side: THREE.DoubleSide,

        vertexColors: false

    });


    // ======================================
    // 3. INSTANCED GRASS
    // ======================================

    const grassCount = CONFIG.garden.grassCount;

    const grassA = new THREE.InstancedMesh(

        grassGeometry,

        grassMaterial,

        grassCount

    );

    const grassB = new THREE.InstancedMesh(

        grassGeometry,

        grassMaterial,

        grassCount

    );


    grassA.name = "GrassBladesA";

    grassB.name = "GrassBladesB";


    const dummy = new THREE.Object3D();

    const color = new THREE.Color();


    for (let i = 0; i < grassCount; i++) {

        const x = random(-width / 2, width / 2);

        const z = random(-depth / 2, depth / 2);

        const y = getTerrainHeight(x, z);

        const scale = random(0.55, 1.25);

        const rotation = random(0, Math.PI * 2);


        dummy.position.set(x, y, z);

        dummy.rotation.set(
            0,
            rotation,
            random(-0.12, 0.12)
        );

        dummy.scale.set(
            scale,
            scale,
            scale
        );

        dummy.updateMatrix();

        grassA.setMatrixAt(i, dummy.matrix);


        dummy.rotation.y += Math.PI / 2;

        dummy.updateMatrix();

        grassB.setMatrixAt(i, dummy.matrix);


        color.setHSL(

            random(0.22, 0.32),

            random(0.30, 0.55),

            random(0.20, 0.34)

        );

        grassA.setColorAt(i, color);

        grassB.setColorAt(i, color);

    }


    grassA.instanceMatrix.needsUpdate = true;

    grassB.instanceMatrix.needsUpdate = true;


    grassA.receiveShadow = true;

    grassB.receiveShadow = true;

    environment.add(grassA);

    environment.add(grassB);


    // ======================================
    // 4. NATURAL STONES
    // ======================================

    const stoneCount = 85;

    const stoneGeometry = new THREE.DodecahedronGeometry(
        1,
        1
    );

    const stoneMaterial = new THREE.MeshStandardMaterial({

        color: 0x77746c,

        roughness: 1,

        metalness: 0

    });


    const stones = new THREE.InstancedMesh(

        stoneGeometry,

        stoneMaterial,

        stoneCount

    );

    stones.name = "NaturalGardenStones";


    for (let i = 0; i < stoneCount; i++) {

        const x = random(-width / 2, width / 2);

        const z = random(-depth / 2, depth / 2);

        const y = getTerrainHeight(x, z);

        const scale = random(0.045, 0.13);


        dummy.position.set(

            x,

            y + scale * 0.5,

            z

        );

        dummy.rotation.set(

            random(0, 1),

            random(0, Math.PI * 2),

            random(0, 1)

        );

        dummy.scale.set(

            scale * random(0.8, 1.4),

            scale * 0.7,

            scale

        );

        dummy.updateMatrix();

        stones.setMatrixAt(i, dummy.matrix);

    }


    stones.instanceMatrix.needsUpdate = true;

    stones.castShadow = true;

    stones.receiveShadow = true;

    environment.add(stones);


    // ======================================
    // 5. ENVIRONMENT REFERENCES
    // ======================================

    scene.userData.ground = ground;

    scene.userData.grass = [grassA, grassB];

    scene.userData.stones = stones;


    // ======================================
    // COMPLETE
    // ======================================

    console.log(
        "🌿 Moonlit Bloom: Natural environment created."
    );


    return {

        ground,

        grass: [grassA, grassB],

        stones

    };

}

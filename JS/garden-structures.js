
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — STRUCTURES SYSTEM
========================================== */

import * as THREE from "three";
import { random } from "./utils.js";
import { getTerrainHeight } from "./environment.js";


// ==========================================
// CREATE GARDEN STRUCTURES
// ==========================================

export function createGardenStructures(scene, options = {}) {

    const settings = {
        archWidth: options.archWidth ?? 5,
        archHeight: options.archHeight ?? 4.5,
        archDepth: options.archDepth ?? 0.35,
        positionZ: options.positionZ ?? -13,
        vineCount: options.vineCount ?? 28
    };

    const group = new THREE.Group();
    group.name = "GardenStructures";

    if (scene.userData.environment) {
        scene.userData.environment.add(group);
    } else {
        scene.add(group);
    }


    // ======================================
    // MATERIALS
    // ======================================

    const woodMaterial = new THREE.MeshStandardMaterial({
        color: "#59402e",
        roughness: 0.92
    });

    const woodHighlightMaterial =
        new THREE.MeshStandardMaterial({
            color: "#76553a",
            roughness: 0.88
        });

    const vineMaterial = new THREE.MeshStandardMaterial({
        color: "#355b37",
        roughness: 1
    });

    const leafMaterials = [
        new THREE.MeshStandardMaterial({
            color: "#355b37",
            roughness: 0.95
        }),
        new THREE.MeshStandardMaterial({
            color: "#496c42",
            roughness: 0.95
        }),
        new THREE.MeshStandardMaterial({
            color: "#294b32",
            roughness: 0.95
        })
    ];


    // ======================================
    // ARCH POSITION
    // ======================================

    const archX = options.positionX ?? 0;
    const archZ = settings.positionZ;

    const groundY = getTerrainHeight(archX, archZ);

    const halfWidth = settings.archWidth / 2;
    const postHeight = settings.archHeight * 0.82;


    // ======================================
    // GEOMETRIES
    // ======================================

    const postGeometry = new THREE.BoxGeometry(
        0.24,
        postHeight,
        0.24
    );

    const beamGeometry = new THREE.BoxGeometry(
        settings.archWidth + 0.35,
        0.26,
        0.3
    );

    const supportGeometry = new THREE.BoxGeometry(
        0.18,
        0.55,
        0.22
    );

    const postCapGeometry = new THREE.BoxGeometry(
        0.34,
        0.12,
        0.34
    );

    const vineGeometry = new THREE.CylinderGeometry(
        0.025,
        0.035,
        1,
        6
    );

    const leafGeometry = new THREE.SphereGeometry(
        0.12,
        8,
        6
    );


    // ======================================
    // WOODEN POSTS
    // ======================================

    const posts = [];

    for (const side of [-1, 1]) {

        const x = archX + side * halfWidth;

        const post = new THREE.Mesh(
            postGeometry,
            woodMaterial
        );

        post.position.set(
            x,
            groundY + postHeight / 2,
            archZ
        );

        post.castShadow = true;
        post.receiveShadow = true;

        group.add(post);
        posts.push(post);


        // Decorative post caps

        const cap = new THREE.Mesh(
            postCapGeometry,
            woodHighlightMaterial
        );

        cap.position.set(
            x,
            groundY + postHeight + 0.04,
            archZ
        );

        cap.castShadow = true;

        group.add(cap);

    }


    // ======================================
    // TOP BEAM
    // ======================================

    const topBeam = new THREE.Mesh(
        beamGeometry,
        woodHighlightMaterial
    );

    topBeam.position.set(
        archX,
        groundY + postHeight,
        archZ
    );

    topBeam.castShadow = true;

    group.add(topBeam);


    // ======================================
    // TOP DECORATIVE SUPPORTS
    // ======================================

    for (let i = 0; i < 5; i++) {

        const support = new THREE.Mesh(
            supportGeometry,
            woodMaterial
        );

        support.position.set(
            archX - halfWidth + i * (settings.archWidth / 4),
            groundY + postHeight + 0.35,
            archZ
        );

        support.rotation.z = Math.PI / 2;
        support.castShadow = true;

        group.add(support);

    }


    // ======================================
    // CLIMBING VINES
    // ======================================

    const vines = [];

    const vinePairs = Math.floor(settings.vineCount / 2);

    for (let i = 0; i < vinePairs; i++) {

        const side = i % 2 === 0 ? -1 : 1;

        const progress = i / Math.max(1, vinePairs - 1);

        const x = archX + side * halfWidth;

        const startY = groundY + 0.25;
        const endY = groundY + postHeight;

        const y = THREE.MathUtils.lerp(
            startY,
            endY,
            progress
        );

        const vine = new THREE.Group();

        const segment = new THREE.Mesh(
            vineGeometry,
            vineMaterial
        );

        const segmentHeight = 0.55;

        segment.scale.y = segmentHeight;
        segment.position.y = 0;

        vine.position.set(
            x + Math.sin(progress * Math.PI * 3) * 0.1,
            y,
            archZ + 0.18
        );

        vine.add(segment);
        group.add(vine);

        vines.push(vine);


        // Decorative leaves

        const leaf = new THREE.Mesh(
            leafGeometry,
            leafMaterials[
                Math.floor(random(0, leafMaterials.length))
            ]
        );

        leaf.scale.set(
            random(0.7, 1.1),
            random(0.5, 0.8),
            0.3
        );

        leaf.position.set(
            x + side * random(0.12, 0.25),
            y + random(-0.15, 0.15),
            archZ + random(0.15, 0.25)
        );

        leaf.rotation.z = random(-0.8, 0.8);
        leaf.castShadow = true;

        group.add(leaf);

    }


    // ======================================
    // ARCH NAME
    // ======================================

    group.userData.isGardenStructure = true;
    group.userData.structureType = "flower-arch";


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        group.parent?.remove(group);

        postGeometry.dispose();
        beamGeometry.dispose();
        supportGeometry.dispose();
        postCapGeometry.dispose();
        vineGeometry.dispose();
        leafGeometry.dispose();

        woodMaterial.dispose();
        woodHighlightMaterial.dispose();
        vineMaterial.dispose();

        for (const material of leafMaterials) {
            material.dispose();
        }

        vines.length = 0;
        posts.length = 0;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {
        group,
        posts,
        vines,
        dispose
    };

}

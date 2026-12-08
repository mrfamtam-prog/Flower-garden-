
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — ENVIRONMENT EFFECTS
========================================== */

import * as THREE from "three";

import { random } from "./utils.js";


// ==========================================
// CREATE ENVIRONMENT EFFECTS
// ==========================================

export function createEnvironmentEffects(scene) {

    const group = new THREE.Group();

    group.name = "EnvironmentEffects";

    scene.add(group);


    // ======================================
    // MOON GLOW TEXTURE
    // ======================================

    function createGlowTexture() {

        const canvas = document.createElement("canvas");

        canvas.width = 256;
        canvas.height = 256;

        const context = canvas.getContext("2d");

        const gradient = context.createRadialGradient(
            128, 128, 5,
            128, 128, 128
        );

        gradient.addColorStop(0, "rgba(255,245,215,0.65)");
        gradient.addColorStop(0.25, "rgba(220,225,255,0.24)");
        gradient.addColorStop(0.6, "rgba(180,195,255,0.08)");
        gradient.addColorStop(1, "rgba(180,195,255,0)");

        context.fillStyle = gradient;

        context.fillRect(0, 0, 256, 256);

        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        return texture;

    }


    // ======================================
    // MOON
    // ======================================

    const moonGroup = new THREE.Group();

    moonGroup.name = "Moon";

    moonGroup.position.set(-24, 27, -42);

    group.add(moonGroup);


    const moonGeometry = new THREE.SphereGeometry(
        2.1,
        48,
        48
    );


    const moonMaterial = new THREE.MeshBasicMaterial({

        color: 0xf5edda

    });


    const moon = new THREE.Mesh(
        moonGeometry,
        moonMaterial
    );

    moon.name = "MoonSurface";

    moonGroup.add(moon);


    // ======================================
    // MOON HALO
    // ======================================

    const glowTexture = createGlowTexture();

    const glowMaterial = new THREE.SpriteMaterial({

        map: glowTexture,

        color: 0xdce5ff,

        transparent: true,

        opacity: 0.8,

        blending: THREE.AdditiveBlending,

        depthWrite: false

    });


    const moonGlow = new THREE.Sprite(glowMaterial);

    moonGlow.scale.set(19, 19, 1);

    moonGlow.position.set(0, 0, -0.5);

    moonGroup.add(moonGlow);


    // ======================================
    // DISTANT STARS
    // ======================================

    const starCount = 280;

    const starPositions = new Float32Array(
        starCount * 3
    );

    const starSizes = new Float32Array(starCount);


    for (let i = 0; i < starCount; i++) {

        const index = i * 3;

        const angle = random(0, Math.PI * 2);

        const height = random(18, 85);

        const radius = random(65, 105);

        starPositions[index] =
            Math.cos(angle) * radius;

        starPositions[index + 1] =
            height;

        starPositions[index + 2] =
            Math.sin(angle) * radius;

        starSizes[i] = random(0.5, 1.5);

    }


    const starGeometry = new THREE.BufferGeometry();

    starGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(starPositions, 3)
    );

    starGeometry.setAttribute(
        "size",
        new THREE.BufferAttribute(starSizes, 1)
    );


    const starMaterial = new THREE.PointsMaterial({

        color: 0xe6eaff,

        size: 0.16,

        transparent: true,

        opacity: 0.75,

        sizeAttenuation: true,

        depthWrite: false

    });


    const stars = new THREE.Points(
        starGeometry,
        starMaterial
    );

    stars.name = "DistantStars";

    group.add(stars);


    // ======================================
    // ANIMATION
    // ======================================

    let elapsed = 0;

    function update(delta) {

        elapsed += delta;


        // Gentle star twinkle

        starMaterial.opacity =

            0.65 +
            Math.sin(elapsed * 0.8) * 0.12;


        // Very subtle moon halo breathing

        const glowScale =

            19 +
            Math.sin(elapsed * 0.35) * 0.6;

        moonGlow.scale.set(
            glowScale,
            glowScale,
            1
        );

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        scene.remove(group);

        moonGeometry.dispose();

        moonMaterial.dispose();

        glowTexture.dispose();

        glowMaterial.dispose();

        starGeometry.dispose();

        starMaterial.dispose();

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        group,

        moon,

        stars,

        update,

        dispose

    };

}

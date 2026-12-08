
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — RENDERER ENGINE
========================================== */

import * as THREE from "three";
import { CONFIG } from "./config.js";


// ==========================================
// CREATE WEBGL RENDERER
// ==========================================

export function createRenderer(container) {

    const renderer = new THREE.WebGLRenderer({

        antialias: CONFIG.renderer.antialias,

        alpha: CONFIG.renderer.alpha,

        powerPreference:
            CONFIG.renderer.powerPreference,

        stencil: false,

        depth: true

    });


    // ======================================
    // PIXEL RATIO
    // ======================================

    const pixelRatio = Math.min(

        window.devicePixelRatio || 1,

        CONFIG.renderer.pixelRatioLimit

    );

    renderer.setPixelRatio(pixelRatio);


    // ======================================
    // INITIAL SIZE
    // ======================================

    const width = container.clientWidth;
    const height = container.clientHeight;

    renderer.setSize(
        width,
        height
    );


    // ======================================
    // COLOR MANAGEMENT
    // ======================================

    renderer.outputColorSpace =
        THREE.SRGBColorSpace;


    // ======================================
    // CINEMATIC TONE MAPPING
    // ======================================

    renderer.toneMapping =
        THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.15;


    // ======================================
    // SHADOW CONFIGURATION
    // ======================================

    renderer.shadowMap.enabled =
        CONFIG.renderer.shadows;

    renderer.shadowMap.type =
        THREE.PCFSoftShadowMap;


    // ======================================
    // CANVAS STYLING
    // ======================================

    const canvas = renderer.domElement;

    canvas.className = "garden-canvas";

    canvas.style.display = "block";

    canvas.style.width = "100%";

    canvas.style.height = "100%";


    // ======================================
    // INSERT INTO GARDEN CONTAINER
    // ======================================

    container.appendChild(canvas);


    console.log(
        "🌿 Moonlit Bloom: Renderer created."
    );


    return renderer;

}

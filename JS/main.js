import * as THREE from "three";
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — MAIN CONTROLLER
========================================== */

import { CONFIG } from "./config.js";

import { createScene } from "./scene.js";
import { createCamera } from "./camera.js";
import { createRenderer } from "./renderer.js";
import { createLighting } from "./lighting.js";


// ==========================================
// APPLICATION CLASS
// ==========================================

class MoonlitBloom {

    constructor() {

        this.scene = null;
        this.camera = null;
        this.renderer = null;

        this.clock = null;

        this.isRunning = false;

        this.animationFrame = null;

        this.container = null;

    }


    // ======================================
    // INITIALIZE APPLICATION
    // ======================================

    async init() {

        try {

            console.log(
                "🌸 Moonlit Bloom: Initializing 3D Garden..."
            );

            this.container = document.getElementById(
                "garden-container"
            );

            if (!this.container) {

                throw new Error(
                    "Garden container not found in HTML."
                );

            }


            // Create 3D scene
            this.scene = createScene();


            // Create perspective camera
            this.camera = createCamera(
                this.container
            );


            // Create WebGL renderer
            this.renderer = createRenderer(
                this.container
            );


            // Add lighting
            createLighting(this.scene);


            // Initialize clock
            this.clock = new THREE.Clock();


            // Window resize listener
            window.addEventListener(
                "resize",
                () => this.handleResize()
            );


            // Start animation
            this.start();


            console.log(
                "🌿 Moonlit Bloom: 3D Garden initialized!"
            );

        }

        catch (error) {

            console.error(
                "Moonlit Bloom initialization failed:",
                error
            );

        }

    }


    // ======================================
    // ANIMATION LOOP
    // ======================================

    animate() {

        if (!this.isRunning) return;

        this.animationFrame = requestAnimationFrame(
            () => this.animate()
        );


        const delta = Math.min(
            this.clock.getDelta(),
            0.05
        );


        const elapsed = this.clock.elapsedTime;


        // Update 3D scene
        this.update(delta, elapsed);


        // Render frame
        this.renderer.render(
            this.scene,
            this.camera
        );

    }


    // ======================================
    // UPDATE SYSTEM
    // ======================================

    update(delta, elapsed) {

        // Future systems will update here:
        // Flower growth
        // Wind animation
        // Fireflies
        // Particle effects
        // Interactive objects

    }


    // ======================================
    // START APPLICATION
    // ======================================

    start() {

        if (this.isRunning) return;

        this.isRunning = true;

        this.animate();

    }


    // ======================================
    // STOP APPLICATION
    // ======================================

    stop() {

        this.isRunning = false;

        if (this.animationFrame !== null) {

            cancelAnimationFrame(
                this.animationFrame
            );

            this.animationFrame = null;

        }

    }


    // ======================================
    // HANDLE WINDOW RESIZE
    // ======================================

    handleResize() {

        if (!this.container) return;

        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        if (!width || !height) return;


        this.camera.aspect = width / height;

        this.camera.updateProjectionMatrix();


        this.renderer.setSize(
            width,
            height
        );

    }

}


// ==========================================
// START GARDEN
// ==========================================

const garden = new MoonlitBloom();

window.addEventListener(
    "DOMContentLoaded",
    () => garden.init(),
    { once: true }
);


// ==========================================
// GLOBAL APPLICATION ACCESS
// ==========================================

window.MoonlitBloom = garden;

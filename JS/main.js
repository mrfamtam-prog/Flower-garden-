
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — MAIN APPLICATION CONTROLLER
   Complete System Integration
========================================== */

import * as THREE from "three";

import { CONFIG } from "./config.js";

import { createScene } from "./scene.js";
import { createCamera } from "./camera.js";
import { createRenderer } from "./renderer.js";
import { createLighting } from "./lighting.js";
import { createEnvironment } from "./environment.js";

import { createFlowerManager } from "./flower-manager.js";
import { createPlantingSystem } from "./planting-system.js";
import { createParticleEffects } from "./particle-effects.js";
import { createGardenUI } from "./ui.js";
import { createSaveSystem } from "./save-system.js";

import { createWindSystem } from "./wind-system.js";
import { createAudioSystem } from "./audio-system.js";
import { createInteractionSystem } from "./interaction-system.js";
import { createPerformanceManager } from "./performance-manager.js";

import { createEnvironmentEffects } from "./environment-effects.js";
import { createWeatherSystem } from "./weather-system.js";
import { createMistSystem } from "./mist-system.js";

import { createGardenPath } from "./garden-path.js";
import { createGardenVegetation } from "./garden-vegetation.js";
import { createTreeSystem } from "./tree-system.js";
import { createButterflySystem } from "./butterfly-system.js";
import { createGardenStructures } from "./garden-structures.js";


// ==========================================
// APPLICATION CLASS
// ==========================================

class MoonlitBloom {

    constructor() {

        this.scene = null;
        this.camera = null;
        this.renderer = null;

        this.container = null;

        this.clock = new THREE.Clock();

        this.isRunning = false;
        this.isInitialized = false;
        this.isDisposed = false;
        this.entered = false;

        this.animationFrame = null;

        this.systems = {};

        this.resizeHandler = () => {
            this.handleResize();
        };

        this.pageHideHandler = () => {
            this.dispose();
        };

    }


    // ======================================
    // INITIALIZE APPLICATION
    // ======================================

    async init() {

        if (this.isInitialized || this.isDisposed) {
            return;
        }

        try {

            console.info(
                "Moonlit Bloom: Initializing 3D Garden..."
            );


            // Find garden container

            this.container = document.getElementById(
                "garden-container"
            );

            if (!this.container) {

                throw new Error(
                    "Garden container not found."
                );

            }


            // ==================================
            // CORE THREE.JS SYSTEMS
            // ==================================

            this.scene = createScene();

            this.renderer = createRenderer(
                this.container
            );

            this.camera = createCamera(
                this.renderer.domElement
            );

            createLighting(this.scene);

            createEnvironment(this.scene);


            // ==================================
            // FLOWER SYSTEM
            // ==================================

            this.systems.flowers =
                createFlowerManager(this.scene);


            // ==================================
            // ATMOSPHERIC SYSTEMS
            // ==================================

            this.systems.particles =
                createParticleEffects(this.scene);

            this.systems.environmentEffects =
                createEnvironmentEffects(this.scene);

            this.systems.weather =
                createWeatherSystem(
                    this.scene,
                    this.renderer
                );

            this.systems.mist =
                createMistSystem(this.scene, {
                    count: 12,
                    opacity: 0.12
                });


            // ==================================
            // GARDEN ENVIRONMENT
            // ==================================

            this.systems.path =
                createGardenPath(this.scene, {
                    stoneCount: 15,
                    startZ: 17,
                    endZ: -4
                });

            this.systems.vegetation =
                createGardenVegetation(this.scene, {
                    bushCount: 18,
                    grassClusterCount: 48,
                    flowerClusterCount: 16,
                    area: 32
                });

            this.systems.trees =
                createTreeSystem(this.scene, {
                    count: 9,
                    area: 34,
                    minHeight: 4.5,
                    maxHeight: 7.5
                });

            this.systems.butterflies =
                createButterflySystem(this.scene, {
                    count: 5,
                    area: 27,
                    flightHeight: 1.8,
                    speed: 0.7
                });

            this.systems.structures =
                createGardenStructures(this.scene, {
                    archWidth: 4.5,
                    archHeight: 4.2,
                    positionZ: -13,
                    vineCount: 24
                });


            // ==================================
            // WIND SYSTEM
            // ==================================

            this.systems.wind =
                createWindSystem(
                    this.systems.flowers
                );


            // ==================================
            // PERFORMANCE SYSTEM
            // ==================================

            this.systems.performance =
                createPerformanceManager(
                    this.renderer
                );


            // ==================================
            // AUDIO SYSTEM
            // ==================================

            this.systems.audio =
                createAudioSystem();


            // ==================================
            // CAMERA CONTROLS
            // ==================================

            const controls =
                this.camera.userData.controls;


            // ==================================
            // SAVE / LOAD SYSTEM
            // ==================================

            this.systems.save =
                createSaveSystem({
                    flowerManager: this.systems.flowers,
                    camera: this.camera,
                    controls
                });


            // ==================================
            // FLOWER INTERACTION SYSTEM
            // ==================================

            this.systems.interaction =
                createInteractionSystem({

                    scene: this.scene,

                    camera: this.camera,

                    renderer: this.renderer,

                    flowerManager: this.systems.flowers,

                    onSelect: flower => {

                        if (!flower) return;

                        const name =
                            flower.type.charAt(0).toUpperCase() +
                            flower.type.slice(1);

                        this.systems.ui?.showStatus(
                            `${name} · Planted flower`
                        );

                    }

                });


            // ==================================
            // PLANTING SYSTEM
            // ==================================

            this.systems.planting =
                createPlantingSystem(
                    this.scene,
                    this.camera,
                    this.renderer.domElement,
                    this.systems.flowers
                );


            // ==================================
            // USER INTERFACE
            // ==================================

            this.systems.ui =
                createGardenUI({

                    plantingSystem:
                        this.systems.planting,

                    flowerManager:
                        this.systems.flowers,

                    saveSystem:
                        this.systems.save,

                    onClear: () => {

                        this.systems.flowers.clearGarden();

                    },

                    onSave: () => {

                        return this.systems.save.saveGarden();

                    },

                    onLoad: () => {

                        return this.systems.save.loadGarden();

                    }

                });


            // ==================================
            // PLANTING CALLBACKS
            // ==================================

            this.systems.planting.setCallbacks({

                onPlant: flower => {

                    this.systems.ui.updateFlowerCount();

                    this.systems.audio.playPlantSound();

                    const name =
                        flower.type.charAt(0).toUpperCase() +
                        flower.type.slice(1);

                    this.systems.ui.showStatus(
                        `${name} planted — watch it bloom.`
                    );

                },

                onError: error => {

                    this.systems.ui.showStatus(
                        error.message ||
                        "Could not plant this flower."
                    );

                }

            });


            // ==================================
            // WELCOME SCREEN & SOUND CONTROLS
            // ==================================

            this.bindWelcome();


            // ==================================
            // WINDOW EVENTS
            // ==================================

            window.addEventListener(
                "resize",
                this.resizeHandler,
                { passive: true }
            );

            window.addEventListener(
                "pagehide",
                this.pageHideHandler,
                { once: true }
            );


            // ==================================
            // START APPLICATION
            // ==================================

            this.handleResize();

            this.isInitialized = true;

            this.start();


            // ==================================
            // RESTORE SAVED GARDEN
            // ==================================

            if (this.systems.save.hasSavedGarden()) {

                this.systems.save.loadGarden()

                    .then(() => {

                        this.systems.ui.updateFlowerCount();

                        this.systems.ui.showStatus(
                            "Your previous garden has been restored."
                        );

                    })

                    .catch(error => {

                        console.warn(
                            "Saved garden could not be restored:",
                            error
                        );

                    });

            }


            console.info(
                "Moonlit Bloom: 3D Garden initialized successfully."
            );

        }

        catch (error) {

            console.error(
                "Moonlit Bloom initialization failed:",
                error
            );

            const status =
                document.getElementById("loading-status");

            if (status) {

                status.textContent =
                    "The garden could not start. Please refresh and try again.";

            }

            this.stop();

        }

    }


    // ======================================
    // WELCOME SCREEN
    // ======================================

    bindWelcome() {

        const welcome =
            document.getElementById("welcomeScreen");

        const enter =
            document.getElementById("enterBtn");

        const gardenUI =
            document.getElementById("gardenUI");

        const soundButton =
            document.getElementById("soundBtn");


        // Enter garden

        enter?.addEventListener("click", async () => {

            if (this.entered) return;

            this.entered = true;

            welcome?.classList.add("is-hidden");

            gardenUI?.classList.add("is-visible");

            document.body.classList.add(
                "garden-entered"
            );


            try {

                await this.systems.audio.initialize();

                await this.systems.audio.playAmbient();

            }

            catch (error) {

                console.info(
                    "Optional ambience is unavailable."
                );

            }


            this.systems.audio.playMagicSound();

            this.systems.ui.showStatus(
                "Your garden is ready. Click the ground to plant a flower."
            );

        }, { once: true });


        // Sound toggle

        soundButton?.addEventListener(
            "click",
            async () => {

                const audio = this.systems.audio;

                if (!audio) return;

                const muted = audio.toggleMute();

                soundButton.classList.toggle(
                    "is-muted",
                    muted
                );

                soundButton.setAttribute(
                    "aria-pressed",
                    String(!muted)
                );

                soundButton.title =
                    muted
                        ? "Sound muted"
                        : "Sound enabled";


                if (!muted) {

                    try {

                        await audio.initialize();

                        await audio.playAmbient();

                    }

                    catch (error) {

                        this.systems.ui.showStatus(
                            "Optional audio files are not available."
                        );

                    }

                }

                else {

                    audio.stop("ambient");

                    audio.stop("wind");

                }

            }
        );

    }


    // ======================================
    // ANIMATION LOOP
    // ======================================

    animate() {

        if (!this.isRunning || this.isDisposed) {
            return;
        }

        this.animationFrame = requestAnimationFrame(
            () => this.animate()
        );


        const delta = Math.min(
            this.clock.getDelta(),
            0.05
        );

        const elapsed =
            this.clock.elapsedTime;


        // Camera controls

        this.camera.userData.controls?.update();


        // Flower growth

        this.systems.flowers?.update(delta);


        // Wind movement

        this.systems.wind?.update(delta);


        // Atmospheric particles

        this.systems.particles?.update(
            delta,
            elapsed
        );


        // Environment effects

        this.systems.environmentEffects?.update(delta);


        // Weather

        this.systems.weather?.update(delta);


        // Mist

        this.systems.mist?.update(delta);


        // Garden path

        this.systems.path?.update(delta);


        // Butterflies

        this.systems.butterflies?.update(delta);


        // Performance monitoring

        this.systems.performance?.update(delta);


        // Render final scene

        this.renderer.render(
            this.scene,
            this.camera
        );

    }


    // ======================================
    // START APPLICATION
    // ======================================

    start() {

        if (this.isRunning || this.isDisposed) {
            return;
        }

        this.isRunning = true;

        this.clock.start();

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

        if (
            !this.container ||
            !this.camera ||
            !this.renderer
        ) {
            return;
        }

        const width =
            this.container.clientWidth;

        const height =
            this.container.clientHeight;

        if (!width || !height) return;


        this.camera.aspect =
            width / height;

        this.camera.updateProjectionMatrix();


        this.renderer.setSize(
            width,
            height
        );

    }


    // ======================================
    // CLEANUP APPLICATION
    // ======================================

    dispose() {

        if (this.isDisposed) return;

        this.isDisposed = true;

        this.stop();


        window.removeEventListener(
            "resize",
            this.resizeHandler
        );

        window.removeEventListener(
            "pagehide",
            this.pageHideHandler
        );


        // Dispose systems in reverse creation order

        const systemNames = Object.keys(
            this.systems
        ).reverse();

        for (const name of systemNames) {

            try {

                this.systems[name]?.dispose?.();

            }

            catch (error) {

                console.warn(
                    `Could not dispose ${name}:`,
                    error
                );

            }

        }


        // Dispose camera controls

        this.camera?.userData?.controls?.dispose?.();


        // Dispose renderer

        this.renderer?.dispose();

        this.renderer?.domElement?.remove();


        this.systems = {};

        this.isInitialized = false;

        console.info(
            "Moonlit Bloom: Application disposed."
        );

    }

}


// ==========================================
// CREATE APPLICATION
// ==========================================

const garden = new MoonlitBloom();


// Global access

window.MoonlitBloom = garden;


// Start when DOM is ready

if (document.readyState === "loading") {

    window.addEventListener(
        "DOMContentLoaded",
        () => garden.init(),
        { once: true }
    );

}

else {

    garden.init();

}

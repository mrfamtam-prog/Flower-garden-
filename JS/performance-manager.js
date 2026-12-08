
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — PERFORMANCE MANAGER
========================================== */

import * as THREE from "three";
import { CONFIG } from "./config.js";
import { isMobileDevice, clamp } from "./utils.js";


// ==========================================
// CREATE PERFORMANCE MANAGER
// ==========================================

export function createPerformanceManager(renderer) {

    const mobile = isMobileDevice();

    const settings = CONFIG.performance;


    // ======================================
    // PERFORMANCE STATE
    // ======================================

    let frameCount = 0;

    let elapsedTime = 0;

    let currentFPS = 60;

    let qualityLevel = mobile ? 1 : 2;

    let adaptiveEnabled =
        settings.adaptivePixelRatio ?? true;

    let lastAdjustment = 0;


    // ======================================
    // PIXEL RATIO LIMITS
    // ======================================

    const maxPixelRatio = Math.min(

        window.devicePixelRatio || 1,

        settings.maxPixelRatio || 1.75

    );


    const qualitySettings = {

        0: {

            pixelRatio: 0.75,

            shadows: false,

            antialias: false

        },

        1: {

            pixelRatio: 1,

            shadows: true,

            antialias: false

        },

        2: {

            pixelRatio: 1.5,

            shadows: true,

            antialias: true

        }

    };


    // ======================================
    // APPLY QUALITY
    // ======================================

    function applyQuality() {

        const quality =
            qualitySettings[qualityLevel];


        const pixelRatio = Math.min(

            maxPixelRatio,

            quality.pixelRatio

        );


        renderer.setPixelRatio(pixelRatio);


        renderer.shadowMap.enabled =
            quality.shadows;


        renderer.domElement.dataset.quality =
            String(qualityLevel);


        return {

            ...quality,

            pixelRatio

        };

    }


    // ======================================
    // INITIALIZE
    // ======================================

    applyQuality();


    // ======================================
    // UPDATE FPS
    // ======================================

    function update(delta) {

        frameCount++;

        elapsedTime += delta;


        if (elapsedTime >= 1) {

            currentFPS = Math.round(

                frameCount / elapsedTime

            );


            frameCount = 0;

            elapsedTime = 0;


            if (adaptiveEnabled) {

                adaptQuality();

            }

        }

    }


    // ======================================
    // ADAPTIVE QUALITY
    // ======================================

    function adaptQuality() {

        const now = performance.now();


        // Avoid frequent quality changes
        if (now - lastAdjustment < 4000) {

            return;

        }


        let nextLevel = qualityLevel;


        if (currentFPS < 35) {

            nextLevel = Math.max(

                0,

                qualityLevel - 1

            );

        }

        else if (currentFPS > 55) {

            nextLevel = Math.min(

                2,

                qualityLevel + 1

            );

        }


        if (nextLevel !== qualityLevel) {

            qualityLevel = nextLevel;

            applyQuality();

            lastAdjustment = now;

        }

    }


    // ======================================
    // MANUAL QUALITY
    // ======================================

    function setQuality(level) {

        qualityLevel = clamp(

            Math.round(level),

            0,

            2

        );


        applyQuality();

        lastAdjustment = performance.now();

    }


    // ======================================
    // ENABLE ADAPTIVE QUALITY
    // ======================================

    function setAdaptiveEnabled(value) {

        adaptiveEnabled = Boolean(value);

    }


    // ======================================
    // PERFORMANCE INFORMATION
    // ======================================

    function getStats() {

        return {

            fps: currentFPS,

            quality: qualityLevel,

            device: mobile ? "mobile" : "desktop",

            adaptive: adaptiveEnabled,

            pixelRatio: renderer.getPixelRatio(),

            memory: renderer.info.memory,

            render: renderer.info.render

        };

    }


    // ======================================
    // QUALITY LABEL
    // ======================================

    function getQualityLabel() {

        const labels = {

            0: "Low",

            1: "Balanced",

            2: "High"

        };


        return labels[qualityLevel];

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        frameCount = 0;

        elapsedTime = 0;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        update,

        setQuality,

        setAdaptiveEnabled,

        getStats,

        getQualityLabel,

        dispose

    };

}

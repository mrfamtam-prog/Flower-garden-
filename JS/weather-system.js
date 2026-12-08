
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — WEATHER SYSTEM
========================================== */

import * as THREE from "three";

import { clamp, lerp } from "./utils.js";


// ==========================================
// WEATHER PRESETS
// ==========================================

const WEATHER_PRESETS = {

    clear: {
        color: "#111522",
        density: 0.008,
        exposure: 1.15
    },

    misty: {
        color: "#202b3b",
        density: 0.022,
        exposure: 1.05
    },

    dreamy: {
        color: "#25243b",
        density: 0.015,
        exposure: 1.2
    }

};


// ==========================================
// CREATE WEATHER SYSTEM
// ==========================================

export function createWeatherSystem(scene, renderer) {

    const initialFog = scene.fog;

    const originalBackground = scene.background;

    const originalExposure =
        renderer.toneMappingExposure;


    let currentWeather = "clear";

    let transitionProgress = 1;

    let transitionDuration = 3;

    let transitionStart = null;

    let transitionTarget = null;


    // ======================================
    // FOG SETUP
    // ======================================

    if (!(scene.fog instanceof THREE.FogExp2)) {

        const color = initialFog?.color ??
            new THREE.Color("#111522");

        scene.fog = new THREE.FogExp2(
            color.clone(),
            0.008
        );

    }


    const fog = scene.fog;


    // ======================================
    // TRANSITION HELPERS
    // ======================================

    function createWeatherState(preset) {

        return {

            color: new THREE.Color(preset.color),

            density: preset.density,

            exposure: preset.exposure

        };

    }


    function getCurrentState() {

        return {

            color: fog.color.clone(),

            density: fog.density,

            exposure: renderer.toneMappingExposure

        };

    }


    // ======================================
    // SET WEATHER
    // ======================================

    function setWeather(type, duration = 3) {

        const preset = WEATHER_PRESETS[type];

        if (!preset) {

            console.warn(
                `Unknown weather preset: ${type}`
            );

            return false;

        }


        transitionStart = getCurrentState();

        transitionTarget = createWeatherState(preset);

        transitionProgress = 0;

        transitionDuration = Math.max(0.1, duration);

        currentWeather = type;

        return true;

    }


    // ======================================
    // UPDATE WEATHER
    // ======================================

    function update(delta) {

        if (
            !transitionStart ||
            !transitionTarget ||
            transitionProgress >= 1
        ) {

            return;

        }


        transitionProgress = clamp(

            transitionProgress +
            delta / transitionDuration,

            0,

            1

        );


        // Smooth easing

        const t =

            transitionProgress *
            transitionProgress *
            (3 - 2 * transitionProgress);


        fog.color.copy(

            transitionStart.color.clone().lerp(
                transitionTarget.color,
                t
            )

        );


        fog.density = lerp(

            transitionStart.density,

            transitionTarget.density,

            t

        );


        renderer.toneMappingExposure = lerp(

            transitionStart.exposure,

            transitionTarget.exposure,

            t

        );


        if (transitionProgress >= 1) {

            transitionStart = null;

            transitionTarget = null;

        }

    }


    // ======================================
    // WEATHER INFORMATION
    // ======================================

    function getCurrentWeather() {

        return currentWeather;

    }


    function getWeatherPresets() {

        return Object.keys(WEATHER_PRESETS);

    }


    // ======================================
    // RESET
    // ======================================

    function reset() {

        scene.fog = initialFog;

        scene.background = originalBackground;

        renderer.toneMappingExposure =
            originalExposure;

        transitionStart = null;

        transitionTarget = null;

        transitionProgress = 1;

        currentWeather = "clear";

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        reset();

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        update,

        setWeather,

        getCurrentWeather,

        getWeatherPresets,

        reset,

        dispose

    };

}

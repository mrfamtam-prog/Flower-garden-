
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — GLOBAL CONFIGURATION
   Four Realistic Flower Models
========================================== */

export const CONFIG = {

    // ======================================
    // RENDERER
    // ======================================

    renderer: {
        antialias: true,
        alpha: false,
        shadows: true,
        pixelRatioLimit: 1.75,
        powerPreference: "high-performance"
    },


    // ======================================
    // CAMERA
    // ======================================

    camera: {
        fov: 42,
        near: 0.1,
        far: 250,

        position: {
            x: 0,
            y: 15,
            z: 24
        },

        target: {
            x: 0,
            y: 0,
            z: 0
        },

        minDistance: 7,
        maxDistance: 45,

        minPolarAngle: 0.25,
        maxPolarAngle: Math.PI * 0.48,

        enableDamping: true,
        dampingFactor: 0.055
    },


    // ======================================
    // GARDEN ENVIRONMENT
    // ======================================

    garden: {
        width: 36,
        depth: 36,

        groundColor: "#17291d",
        soilColor: "#30231e",

        grassCount: 1800,

        fogColor: "#111522",
        fogNear: 18,
        fogFar: 75
    },


    // ======================================
    // LIGHTING
    // ======================================

    lighting: {
        ambientIntensity: 0.65,

        moonlightIntensity: 2.2,

        moonlightColor: "#b9c8ff",

        fillLightIntensity: 0.8,

        shadowMapSize: 2048
    },


    // ======================================
    // FLOWER SETTINGS
    // ======================================

    flowers: {

        maxFlowers: 100,

        growthDuration: 3.5,

        windStrength: 0.035,

        swaySpeed: 1.2,

        types: {

            tulip: {
                model: "tulip.glb",
                scale: 1.0
            },

            lily: {
                model: "lily.glb",
                scale: 1.0
            },

            sunflower: {
                model: "sunflower.glb",
                scale: 1.0
            },

            daisy: {
                model: "daisy.glb",
                scale: 1.0
            }
        }
    },


    // ======================================
    // PARTICLE EFFECTS
    // ======================================

    particles: {
        fireflies: 45,
        pollen: 100,

        fireflySpeed: 0.35,

        glowIntensity: 1.5
    },


    // ======================================
    // PERFORMANCE
    // ======================================

    performance: {

        targetFPS: 60,

        enableShadows: true,

        adaptivePixelRatio: true,

        maxPixelRatio: 1.75
    }

};

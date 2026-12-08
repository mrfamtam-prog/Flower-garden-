
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — CINEMATIC LIGHTING SYSTEM
========================================== */

import * as THREE from "three";

import { CONFIG } from "./config.js";


// ==========================================
// CREATE MAIN LIGHTING SYSTEM
// ==========================================

export function createLighting(scene) {

    const lightingGroup = new THREE.Group();

    lightingGroup.name = "MoonlitLighting";

    scene.add(lightingGroup);


    // ======================================
    // 1. HEMISPHERE LIGHT
    // ======================================

    const hemisphereLight = new THREE.HemisphereLight(

        0xb9caff,

        0x30251d,

        CONFIG.lighting.ambientIntensity

    );

    hemisphereLight.name = "GardenHemisphereLight";

    lightingGroup.add(hemisphereLight);


    // ======================================
    // 2. MOONLIGHT
    // ======================================

    const moonLight = new THREE.DirectionalLight(

        CONFIG.lighting.moonlightColor,

        CONFIG.lighting.moonlightIntensity

    );

    moonLight.name = "GardenMoonlight";

    moonLight.position.set(

        -12,
        22,
        -10

    );

    moonLight.target.position.set(

        0,
        0,
        0

    );

    moonLight.castShadow = true;


    // ======================================
    // MOONLIGHT SHADOW SETTINGS
    // ======================================

    moonLight.shadow.mapSize.set(

        CONFIG.lighting.shadowMapSize,

        CONFIG.lighting.shadowMapSize

    );

    moonLight.shadow.camera.left = -24;

    moonLight.shadow.camera.right = 24;

    moonLight.shadow.camera.top = 24;

    moonLight.shadow.camera.bottom = -24;

    moonLight.shadow.camera.near = 0.5;

    moonLight.shadow.camera.far = 65;

    moonLight.shadow.bias = -0.00015;

    moonLight.shadow.normalBias = 0.025;

    moonLight.shadow.radius = 4;


    lightingGroup.add(moonLight);

    lightingGroup.add(moonLight.target);


    // ======================================
    // 3. SOFT FILL LIGHT
    // ======================================

    const fillLight = new THREE.DirectionalLight(

        0x8299c9,

        CONFIG.lighting.fillLightIntensity

    );

    fillLight.name = "GardenFillLight";

    fillLight.position.set(

        12,
        9,
        14

    );

    lightingGroup.add(fillLight);


    // ======================================
    // 4. WARM AMBIENT ACCENT
    // ======================================

    const warmLight = new THREE.PointLight(

        0xffbd87,

        1.1,

        32,

        2

    );

    warmLight.name = "GardenWarmAccent";

    warmLight.position.set(

        0,
        4,
        5

    );

    lightingGroup.add(warmLight);


    // ======================================
    // 5. SUBTLE BACK LIGHT
    // ======================================

    const backLight = new THREE.DirectionalLight(

        0x91aaff,

        0.55

    );

    backLight.name = "GardenBackLight";

    backLight.position.set(

        4,
        8,
        -18

    );

    lightingGroup.add(backLight);


    // ======================================
    // SHADOW CONFIGURATION
    // ======================================

    moonLight.shadow.autoUpdate = true;

    moonLight.shadow.needsUpdate = true;


    // ======================================
    // STORE LIGHT REFERENCES
    // ======================================

    scene.userData.lighting = {

        hemisphere: hemisphereLight,

        moonlight: moonLight,

        fill: fillLight,

        warm: warmLight,

        back: backLight

    };


    // ======================================
    // COMPLETE
    // ======================================

    console.log(
        "🌙 Moonlit Bloom: Cinematic lighting ready."
    );


    return lightingGroup;

}

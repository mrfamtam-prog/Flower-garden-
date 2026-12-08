
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — SCENE MANAGER
========================================== */

import * as THREE from "three";

import { CONFIG } from "./config.js";


// ==========================================
// CREATE MAIN 3D SCENE
// ==========================================

export function createScene() {

    const scene = new THREE.Scene();


    // ======================================
    // BACKGROUND
    // ======================================

    scene.background = new THREE.Color(
        CONFIG.garden.fogColor
    );


    // ======================================
    // ATMOSPHERIC FOG
    // ======================================

    scene.fog = new THREE.Fog(

        CONFIG.garden.fogColor,

        CONFIG.garden.fogNear,

        CONFIG.garden.fogFar

    );


    // ======================================
    // WORLD GROUP
    // ======================================

    const world = new THREE.Group();

    world.name = "MoonlitBloomWorld";

    scene.add(world);


    // ======================================
    // ENVIRONMENT GROUPS
    // ======================================

    const environment = new THREE.Group();

    environment.name = "Environment";

    world.add(environment);


    const gardenObjects = new THREE.Group();

    gardenObjects.name = "GardenObjects";

    world.add(gardenObjects);


    const atmosphericEffects = new THREE.Group();

    atmosphericEffects.name = "AtmosphericEffects";

    world.add(atmosphericEffects);


    // ======================================
    // SCENE REFERENCES
    // ======================================

    scene.userData.world = world;

    scene.userData.environment = environment;

    scene.userData.gardenObjects = gardenObjects;

    scene.userData.atmosphericEffects =
        atmosphericEffects;


    // ======================================
    // INITIALIZATION
    // ======================================

    console.log(
        "🌙 Moonlit Bloom: 3D world created."
    );


    return scene;

}

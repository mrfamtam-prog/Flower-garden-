
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — CINEMATIC CAMERA
========================================== */

import * as THREE from "three";

import { OrbitControls } from
    "three/addons/controls/OrbitControls.js";

import { CONFIG } from "./config.js";


// ==========================================
// CREATE CAMERA SYSTEM
// ==========================================

export function createCamera(container) {

    const width = container.clientWidth;
    const height = container.clientHeight;


    // ======================================
    // PERSPECTIVE CAMERA
    // ======================================

    const camera = new THREE.PerspectiveCamera(

        CONFIG.camera.fov,

        width / height,

        CONFIG.camera.near,

        CONFIG.camera.far

    );


    // Initial cinematic position
    camera.position.set(

        CONFIG.camera.position.x,

        CONFIG.camera.position.y,

        CONFIG.camera.position.z

    );


    // ======================================
    // ORBIT CONTROLS
    // ======================================

    const controls = new OrbitControls(

        camera,

        container

    );


    // Camera target
    controls.target.set(

        CONFIG.camera.target.x,

        CONFIG.camera.target.y,

        CONFIG.camera.target.z

    );


    // ======================================
    // SMOOTH CAMERA MOVEMENT
    // ======================================

    controls.enableDamping =
        CONFIG.camera.enableDamping;

    controls.dampingFactor =
        CONFIG.camera.dampingFactor;


    // ======================================
    // ROTATION SETTINGS
    // ======================================

    controls.enableRotate = true;

    controls.rotateSpeed = 0.55;


    // ======================================
    // ZOOM SETTINGS
    // ======================================

    controls.enableZoom = true;

    controls.zoomSpeed = 0.8;

    controls.minDistance =
        CONFIG.camera.minDistance;

    controls.maxDistance =
        CONFIG.camera.maxDistance;


    // ======================================
    // VERTICAL CAMERA LIMITS
    // ======================================

    controls.minPolarAngle =
        CONFIG.camera.minPolarAngle;

    controls.maxPolarAngle =
        CONFIG.camera.maxPolarAngle;


    // ======================================
    // PAN SETTINGS
    // ======================================

    controls.enablePan = true;

    controls.panSpeed = 0.65;

    controls.screenSpacePanning = true;


    // ======================================
    // MOUSE CONFIGURATION
    // ======================================

    controls.mouseButtons = {

        LEFT: THREE.MOUSE.ROTATE,

        MIDDLE: THREE.MOUSE.DOLLY,

        RIGHT: THREE.MOUSE.PAN

    };


    // ======================================
    // TOUCH CONFIGURATION
    // ======================================

    controls.touches = {

        ONE: THREE.TOUCH.ROTATE,

        TWO: THREE.TOUCH.DOLLY_PAN

    };


    // ======================================
    // SAVE CONTROLS REFERENCE
    // ======================================

    camera.userData.controls = controls;


    // ======================================
    // INITIAL UPDATE
    // ======================================

    controls.update();


    console.log(
        "🎥 Moonlit Bloom: Cinematic camera ready."
    );


    return camera;

}

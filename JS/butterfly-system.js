
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — BUTTERFLY SYSTEM
========================================== */

import * as THREE from "three";

import { random, clamp } from "./utils.js";


// ==========================================
// CREATE BUTTERFLY SYSTEM
// ==========================================

export function createButterflySystem(scene, options = {}) {

    const settings = {

        count: options.count ?? 7,

        area: options.area ?? 28,

        flightHeight: options.flightHeight ?? 1.5,

        speed: options.speed ?? 0.8

    };


    const group = new THREE.Group();

    group.name = "GardenButterflies";

    scene.userData.atmosphericEffects?.add(group)
        || scene.add(group);


    // ======================================
    // BUTTERFLY COLORS
    // ======================================

    const colors = [

        "#e8b8d2",

        "#e8d49d",

        "#b9c9ec",

        "#d9e5cf",

        "#d8a9a0"

    ];


    // ======================================
    // SHARED GEOMETRIES
    // ======================================

    const wingGeometry = new THREE.SphereGeometry(
        1,
        12,
        10
    );


    const bodyGeometry = new THREE.CapsuleGeometry(
        0.035,
        0.16,
        3,
        6
    );


    const antennaGeometry = new THREE.CylinderGeometry(
        0.006,
        0.006,
        0.12,
        4
    );


    const butterflies = [];


    // ======================================
    // CREATE BUTTERFLY
    // ======================================

    function createButterfly(index) {

        const butterfly = new THREE.Group();

        butterfly.name = `Butterfly-${index + 1}`;


        const color = colors[
            Math.floor(random(0, colors.length))
        ];


        const wingMaterial = new THREE.MeshStandardMaterial({

            color,

            roughness: 0.65,

            metalness: 0,

            side: THREE.DoubleSide,

            transparent: true,

            opacity: 0.92,

            emissive: color,

            emissiveIntensity: 0.12

        });


        const bodyMaterial = new THREE.MeshStandardMaterial({

            color: "#302c35",

            roughness: 0.8

        });


        // Body

        const body = new THREE.Mesh(

            bodyGeometry,

            bodyMaterial

        );

        butterfly.add(body);


        // ==================================
        // WINGS
        // ==================================

        const leftPivot = new THREE.Group();

        const rightPivot = new THREE.Group();


        leftPivot.position.x = -0.035;

        rightPivot.position.x = 0.035;


        const leftWing = new THREE.Mesh(

            wingGeometry,

            wingMaterial

        );


        const rightWing = new THREE.Mesh(

            wingGeometry,

            wingMaterial

        );


        leftWing.scale.set(

            0.19,

            0.025,

            0.15

        );


        rightWing.scale.set(

            0.19,

            0.025,

            0.15

        );


        leftWing.position.x = -0.14;

        rightWing.position.x = 0.14;


        leftPivot.add(leftWing);

        rightPivot.add(rightWing);


        butterfly.add(leftPivot, rightPivot);


        // ==================================
        // ANTENNAE
        // ==================================

        const antennaLeft = new THREE.Mesh(

            antennaGeometry,

            bodyMaterial

        );


        const antennaRight = new THREE.Mesh(

            antennaGeometry,

            bodyMaterial

        );


        antennaLeft.position.set(-0.025, 0.11, 0);

        antennaRight.position.set(0.025, 0.11, 0);


        antennaLeft.rotation.z = -0.35;

        antennaRight.rotation.z = 0.35;


        butterfly.add(

            antennaLeft,

            antennaRight

        );


        // ==================================
        // INITIAL POSITION
        // ==================================

        butterfly.position.set(

            random(-settings.area / 2, settings.area / 2),

            settings.flightHeight + random(0, 1.5),

            random(-settings.area / 2, settings.area / 2)

        );


        group.add(butterfly);


        butterflies.push({

            object: butterfly,

            leftWing: leftPivot,

            rightWing: rightPivot,

            phase: random(0, Math.PI * 2),

            speed: random(0.65, 1.3),

            radius: random(0.5, 1.5),

            direction: random(0, Math.PI * 2),

            baseHeight: butterfly.position.y,

            wingSpeed: random(7, 12),

            wingMaterial,

            bodyMaterial,

            antennaLeft,

            antennaRight

        });

    }


    // ======================================
    // INITIALIZE BUTTERFLIES
    // ======================================

    for (let i = 0; i < settings.count; i++) {

        createButterfly(i);

    }


    // ======================================
    // ANIMATION
    // ======================================

    let elapsed = 0;

    let enabled = true;


    function update(delta) {

        if (!enabled) return;


        elapsed += delta;


        for (const item of butterflies) {

            const butterfly = item.object;


            const time =

                elapsed * item.speed +
                item.phase;


            // Organic flying motion

            butterfly.position.x +=

                Math.cos(time * 0.7) *
                settings.speed *
                0.35 *
                delta;


            butterfly.position.z +=

                Math.sin(time * 0.6) *
                settings.speed *
                0.35 *
                delta;


            butterfly.position.y =

                item.baseHeight +
                Math.sin(time * 1.4) *
                item.radius * 0.35;


            // Natural turning

            butterfly.rotation.y =

                Math.sin(time * 0.7) * 0.8;


            butterfly.rotation.z =

                Math.sin(time * 1.2) * 0.08;


            // Wing flapping

            const flap =

                Math.sin(
                    elapsed * item.wingSpeed +
                    item.phase
                ) * 0.8;


            item.leftWing.rotation.z = -flap;

            item.rightWing.rotation.z = flap;


            // Keep butterflies within garden area

            const limit = settings.area / 2;


            if (butterfly.position.x > limit) {

                butterfly.position.x = -limit;

            }

            if (butterfly.position.x < -limit) {

                butterfly.position.x = limit;

            }

            if (butterfly.position.z > limit) {

                butterfly.position.z = -limit;

            }

            if (butterfly.position.z < -limit) {

                butterfly.position.z = limit;

            }

        }

    }


    // ======================================
    // CONTROLS
    // ======================================

    function setEnabled(value) {

        enabled = Boolean(value);

        group.visible = enabled;

    }


    function setSpeed(value) {

        settings.speed = clamp(value, 0, 3);

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        group.parent?.remove(group);


        wingGeometry.dispose();

        bodyGeometry.dispose();

        antennaGeometry.dispose();


        for (const item of butterflies) {

            item.wingMaterial.dispose();

            item.bodyMaterial.dispose();

        }


        butterflies.length = 0;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        group,

        butterflies,

        update,

        setEnabled,

        setSpeed,

        dispose

    };

}

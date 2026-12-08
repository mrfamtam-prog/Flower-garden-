
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — GROUND MIST SYSTEM
========================================== */

import * as THREE from "three";

import { random, clamp } from "./utils.js";


// ==========================================
// CREATE MIST SYSTEM
// ==========================================

export function createMistSystem(scene, options = {}) {

    const settings = {

        count: options.count ?? 18,

        area: options.area ?? 32,

        height: options.height ?? 0.45,

        opacity: options.opacity ?? 0.16,

        speed: options.speed ?? 0.12

    };


    const group = new THREE.Group();

    group.name = "GroundMist";

    scene.userData.atmosphericEffects?.add(group);


    // ======================================
    // MIST TEXTURE
    // ======================================

    function createMistTexture() {

        const canvas = document.createElement("canvas");

        canvas.width = 256;

        canvas.height = 256;


        const context = canvas.getContext("2d");

        const gradient = context.createRadialGradient(

            128, 128, 8,

            128, 128, 128

        );


        gradient.addColorStop(

            0,

            "rgba(205,218,235,0.32)"

        );


        gradient.addColorStop(

            0.35,

            "rgba(190,205,225,0.16)"

        );


        gradient.addColorStop(

            0.7,

            "rgba(175,190,215,0.05)"

        );


        gradient.addColorStop(

            1,

            "rgba(175,190,215,0)"

        );


        context.fillStyle = gradient;

        context.fillRect(0, 0, 256, 256);


        const texture = new THREE.CanvasTexture(canvas);

        texture.colorSpace = THREE.SRGBColorSpace;

        return texture;

    }


    const mistTexture = createMistTexture();


    // ======================================
    // MIST MATERIAL
    // ======================================

    const mistMaterial = new THREE.MeshBasicMaterial({

        map: mistTexture,

        color: 0xcbd7eb,

        transparent: true,

        opacity: settings.opacity,

        depthWrite: false,

        side: THREE.DoubleSide,

        blending: THREE.NormalBlending

    });


    // ======================================
    // MIST PATCHES
    // ======================================

    const patches = [];


    for (let i = 0; i < settings.count; i++) {

        const geometry = new THREE.PlaneGeometry(1, 1);


        const material = mistMaterial.clone();


        const patch = new THREE.Mesh(

            geometry,

            material

        );


        patch.rotation.x = -Math.PI / 2;


        const scale = random(5, 11);


        patch.scale.set(

            scale * random(1.2, 2),

            scale,

            1

        );


        patch.position.set(

            random(
                -settings.area / 2,
                settings.area / 2
            ),

            settings.height + random(-0.08, 0.18),

            random(
                -settings.area / 2,
                settings.area / 2
            )

        );


        patch.material.opacity = random(

            settings.opacity * 0.45,

            settings.opacity

        );


        group.add(patch);


        patches.push({

            mesh: patch,

            baseOpacity: patch.material.opacity,

            phase: random(0, Math.PI * 2),

            drift: random(0.5, 1.4),

            direction: random(-1, 1),

            rotationSpeed: random(-0.015, 0.015)

        });

    }


    // ======================================
    // ANIMATION
    // ======================================

    let elapsed = 0;

    let enabled = true;


    function update(delta) {

        if (!enabled) return;


        elapsed += delta;


        for (const item of patches) {

            const mesh = item.mesh;


            // Gentle horizontal drifting

            mesh.position.x +=

                settings.speed *
                item.drift *
                item.direction *
                delta;


            mesh.position.z +=

                settings.speed *
                0.35 *
                item.drift *
                delta;


            // Soft rotation

            mesh.rotation.z +=

                item.rotationSpeed * delta;


            // Natural opacity variation

            const variation =

                0.82 +
                Math.sin(
                    elapsed * 0.45 + item.phase
                ) * 0.18;


            mesh.material.opacity =

                item.baseOpacity *
                variation;


            // Wrap around garden boundary

            const limit = settings.area / 2 + 8;


            if (mesh.position.x > limit) {

                mesh.position.x = -limit;

            }

            else if (mesh.position.x < -limit) {

                mesh.position.x = limit;

            }


            if (mesh.position.z > limit) {

                mesh.position.z = -limit;

            }

            else if (mesh.position.z < -limit) {

                mesh.position.z = limit;

            }

        }

    }


    // ======================================
    // CONTROL
    // ======================================

    function setEnabled(value) {

        enabled = Boolean(value);

        group.visible = enabled;

    }


    function setOpacity(value) {

        settings.opacity = clamp(value, 0, 0.5);


        for (const item of patches) {

            item.baseOpacity = settings.opacity;

        }

    }


    function setSpeed(value) {

        settings.speed = clamp(value, 0, 1);

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        group.parent?.remove(group);


        for (const item of patches) {

            item.mesh.geometry.dispose();

            item.mesh.material.dispose();

        }


        mistTexture.dispose();

        patches.length = 0;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        group,

        update,

        setEnabled,

        setOpacity,

        setSpeed,

        dispose

    };

}

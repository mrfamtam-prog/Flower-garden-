
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — ADVANCED SAVE & LOAD SYSTEM
   Version 2
========================================== */

import { CONFIG } from "./config.js";

const STORAGE_KEY = "moonlit-bloom-garden-v1";

const SAVE_VERSION = 2;


// ==========================================
// CREATE SAVE SYSTEM
// ==========================================

export function createSaveSystem({

    flowerManager,

    camera,

    controls = camera?.userData?.controls,

    onLoad = null

}) {

    let isLoading = false;


    // ======================================
    // AVAILABLE FLOWER TYPES
    // ======================================

    function getAvailableTypes() {

        return Object.keys(
            CONFIG.flowers.types
        );

    }


    // ======================================
    // VALIDATE NUMBER
    // ======================================

    function validNumber(value, fallback = 0) {

        return Number.isFinite(Number(value))
            ? Number(value)
            : fallback;

    }


    // ======================================
    // CREATE GARDEN DATA
    // ======================================

    function createGardenData() {

        const flowers =
            flowerManager.getAllFlowers();

        const availableTypes =
            getAvailableTypes();

        const savedFlowers = flowers

            .filter(flower =>
                availableTypes.includes(flower.type)
            )

            .map(flower => {

                const root = flower.root;

                return {

                    id: flower.id,

                    type: flower.type,

                    position: {

                        x: root.position.x,

                        y: root.position.y,

                        z: root.position.z

                    },

                    rotation: {

                        x: root.rotation.x,

                        y: root.rotation.y,

                        z: root.rotation.z

                    },

                    scale:
                        root.userData.targetScale ??
                        root.scale.x

                };

            });


        const cameraData = camera ? {

            position: {

                x: camera.position.x,

                y: camera.position.y,

                z: camera.position.z

            },

            target: controls ? {

                x: controls.target.x,

                y: controls.target.y,

                z: controls.target.z

            } : null

        } : null;


        return {

            version: SAVE_VERSION,

            savedAt: new Date().toISOString(),

            flowers: savedFlowers,

            camera: cameraData

        };

    }


    // ======================================
    // SAVE GARDEN
    // ======================================

    function saveGarden() {

        try {

            const gardenData =
                createGardenData();

            localStorage.setItem(

                STORAGE_KEY,

                JSON.stringify(gardenData)

            );

            console.info(
                "Moonlit Bloom: Garden saved.",
                gardenData.flowers.length,
                "flowers"
            );

            return true;

        }

        catch (error) {

            console.error(
                "Garden save failed:",
                error
            );

            throw error;

        }

    }


    // ======================================
    // GET SAVED DATA
    // ======================================

    function getSavedData() {

        try {

            const rawData =
                localStorage.getItem(STORAGE_KEY);

            if (!rawData) return null;

            const data = JSON.parse(rawData);

            if (
                !data ||
                ![1, SAVE_VERSION].includes(data.version) ||
                !Array.isArray(data.flowers)
            ) {

                return null;

            }

            return data;

        }

        catch (error) {

            console.error(
                "Could not read saved garden:",
                error
            );

            return null;

        }

    }


    // ======================================
    // VALIDATE SAVED FLOWER
    // ======================================

    function validateFlower(flower) {

        if (!flower || typeof flower !== "object") {
            return false;
        }

        if (
            !getAvailableTypes().includes(flower.type)
        ) {
            return false;
        }

        if (
            !flower.position ||
            !flower.rotation
        ) {
            return false;
        }

        const values = [

            flower.position.x,
            flower.position.z,

            flower.rotation.x,
            flower.rotation.y,
            flower.rotation.z,

            flower.scale

        ];

        return values.every(value =>
            Number.isFinite(Number(value))
        );

    }


    // ======================================
    // RESTORE CAMERA
    // ======================================

    function restoreCamera(cameraData) {

        if (!camera || !cameraData) return;

        const position = cameraData.position;

        if (
            position &&
            Number.isFinite(position.x) &&
            Number.isFinite(position.y) &&
            Number.isFinite(position.z)
        ) {

            camera.position.set(

                position.x,

                position.y,

                position.z

            );

        }


        const target = cameraData.target;

        if (
            controls &&
            target &&
            Number.isFinite(target.x) &&
            Number.isFinite(target.y) &&
            Number.isFinite(target.z)
        ) {

            controls.target.set(

                target.x,

                target.y,

                target.z

            );

            controls.update();

        }

    }


    // ======================================
    // LOAD GARDEN
    // ======================================

    async function loadGarden() {

        if (isLoading) return false;

        const data = getSavedData();

        if (!data) {

            console.warn(
                "No valid saved garden found."
            );

            return false;

        }

        isLoading = true;

        let restoredCount = 0;

        try {

            // Clear current garden

            flowerManager.clearGarden();


            // Respect configured flower limit

            const maxFlowers =
                CONFIG.flowers.maxFlowers ?? 100;


            const validFlowers = data.flowers

                .filter(validateFlower)

                .slice(0, maxFlowers);


            // Restore flowers individually

            for (const savedFlower of validFlowers) {

                try {

                    const flower =
                        await flowerManager.addFlower(

                            savedFlower.type,

                            {

                                x: validNumber(
                                    savedFlower.position.x
                                ),

                                z: validNumber(
                                    savedFlower.position.z
                                )

                            },

                            {

                                grow: false,

                                rotation: validNumber(
                                    savedFlower.rotation.y
                                ),

                                scale: validNumber(
                                    savedFlower.scale,
                                    1
                                )

                            }

                        );


                    if (!flower) continue;


                    flower.root.rotation.set(

                        validNumber(
                            savedFlower.rotation.x
                        ),

                        validNumber(
                            savedFlower.rotation.y
                        ),

                        validNumber(
                            savedFlower.rotation.z
                        )

                    );


                    restoredCount++;

                }

                catch (error) {

                    console.warn(
                        `Could not restore ${savedFlower.type}:`,
                        error
                    );

                }

            }


            // Restore camera

            restoreCamera(data.camera);


            // Notify external callback

            if (onLoad) {

                await onLoad({

                    ...data,

                    restoredCount

                });

            }


            console.info(
                `Garden restored: ${restoredCount} flowers.`
            );

            return true;

        }

        catch (error) {

            console.error(
                "Garden loading failed:",
                error
            );

            throw error;

        }

        finally {

            isLoading = false;

        }

    }


    // ======================================
    // DELETE SAVED GARDEN
    // ======================================

    function deleteSavedGarden() {

        try {

            localStorage.removeItem(STORAGE_KEY);

            console.info(
                "Saved garden deleted."
            );

            return true;

        }

        catch (error) {

            console.error(
                "Could not delete saved garden:",
                error
            );

            return false;

        }

    }


    // ======================================
    // CHECK SAVED GARDEN
    // ======================================

    function hasSavedGarden() {

        return getSavedData() !== null;

    }


    // ======================================
    // GET SAVE INFORMATION
    // ======================================

    function getSaveInfo() {

        const data = getSavedData();

        if (!data) return null;

        return {

            savedAt: data.savedAt,

            flowerCount: data.flowers.length,

            version: data.version

        };

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        saveGarden,

        loadGarden,

        deleteSavedGarden,

        hasSavedGarden,

        getSavedData,

        getSaveInfo,

        isLoading: () => isLoading

    };

}

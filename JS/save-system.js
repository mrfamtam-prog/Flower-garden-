
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — SAVE & LOAD SYSTEM
========================================== */

const STORAGE_KEY = "moonlit-bloom-garden-v1";


// ==========================================
// CREATE SAVE SYSTEM
// ==========================================

export function createSaveSystem({

    flowerManager,

    camera,

    controls = camera?.userData?.controls,

    onLoad = null

}) {


    // ======================================
    // CREATE GARDEN DATA
    // ======================================

    function createGardenData() {

        const flowers =
            flowerManager.getAllFlowers();


        const savedFlowers = flowers.map(flower => {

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

                scale: root.userData.targetScale ??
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

            version: 1,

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


            console.log(
                "Garden saved successfully."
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
                data.version !== 1 ||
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
    // RESTORE CAMERA
    // ======================================

    function restoreCamera(cameraData) {

        if (!camera || !cameraData) return;


        const position = cameraData.position;

        if (position) {

            camera.position.set(

                position.x,

                position.y,

                position.z

            );

        }


        const target = cameraData.target;

        if (controls && target) {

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

        const data = getSavedData();


        if (!data) {

            console.warn(
                "No saved garden found."
            );

            return false;

        }


        // Clear current flowers first
        flowerManager.clearGarden();


        // Restore flowers
        for (const savedFlower of data.flowers) {

            const flower = await flowerManager.addFlower(

                savedFlower.type,

                {

                    x: savedFlower.position.x,

                    z: savedFlower.position.z

                },

                {

                    grow: false,

                    rotation: savedFlower.rotation.y,

                    scale: savedFlower.scale

                }

            );


            if (flower) {

                flower.root.rotation.set(

                    savedFlower.rotation.x,

                    savedFlower.rotation.y,

                    savedFlower.rotation.z

                );

            }

        }


        // Restore camera
        restoreCamera(data.camera);


        if (onLoad) {

            onLoad(data);

        }


        console.log(
            "Garden loaded successfully."
        );


        return true;

    }


    // ======================================
    // DELETE SAVED GARDEN
    // ======================================

    function deleteSavedGarden() {

        localStorage.removeItem(STORAGE_KEY);

        console.log(
            "Saved garden deleted."
        );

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

        getSaveInfo

    };

}

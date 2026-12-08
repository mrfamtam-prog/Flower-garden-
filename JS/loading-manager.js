
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — LOADING MANAGER
========================================== */

import * as THREE from "three";


// ==========================================
// CREATE LOADING MANAGER
// ==========================================

export function createLoadingManager(callbacks = {}) {

    let loadedItems = 0;

    let totalItems = 0;

    let progress = 0;

    let isComplete = false;

    const errors = [];


    // ======================================
    // CALLBACKS
    // ======================================

    let onProgress = callbacks.onProgress ?? null;

    let onComplete = callbacks.onComplete ?? null;

    let onError = callbacks.onError ?? null;

    let onStart = callbacks.onStart ?? null;


    // ======================================
    // THREE.JS LOADING MANAGER
    // ======================================

    const manager = new THREE.LoadingManager();


    // ======================================
    // LOADING START
    // ======================================

    manager.onStart = (

        url,

        itemsLoaded,

        itemsTotal

    ) => {

        loadedItems = itemsLoaded;

        totalItems = itemsTotal;

        isComplete = false;

        progress = totalItems > 0

            ? (loadedItems / totalItems) * 100

            : 0;


        if (onStart) {

            onStart({

                url,

                loaded: loadedItems,

                total: totalItems,

                progress

            });

        }

    };


    // ======================================
    // LOADING PROGRESS
    // ======================================

    manager.onProgress = (

        url,

        itemsLoaded,

        itemsTotal

    ) => {

        loadedItems = itemsLoaded;

        totalItems = itemsTotal;


        progress = itemsTotal > 0

            ? (itemsLoaded / itemsTotal) * 100

            : 0;


        if (onProgress) {

            onProgress({

                url,

                loaded: itemsLoaded,

                total: itemsTotal,

                progress: Math.round(progress)

            });

        }

    };


    // ======================================
    // LOADING COMPLETE
    // ======================================

    manager.onLoad = () => {

        loadedItems = totalItems;

        progress = 100;

        isComplete = true;


        if (onComplete) {

            onComplete({

                loaded: loadedItems,

                total: totalItems,

                progress: 100,

                errors: [...errors]

            });

        }


        console.log(
            "Moonlit Bloom: All assets loaded."
        );

    };


    // ======================================
    // LOADING ERROR
    // ======================================

    manager.onError = (url) => {

        const error = {

            url,

            time: new Date().toISOString()

        };


        errors.push(error);


        if (onError) {

            onError(error);

        }


        console.error(

            "Asset loading failed:",

            url

        );

    };


    // ======================================
    // UPDATE CALLBACKS
    // ======================================

    function setCallbacks(newCallbacks = {}) {

        if ("onStart" in newCallbacks) {

            onStart = newCallbacks.onStart;

        }

        if ("onProgress" in newCallbacks) {

            onProgress = newCallbacks.onProgress;

        }

        if ("onComplete" in newCallbacks) {

            onComplete = newCallbacks.onComplete;

        }

        if ("onError" in newCallbacks) {

            onError = newCallbacks.onError;

        }

    }


    // ======================================
    // GET LOADING INFORMATION
    // ======================================

    function getProgress() {

        return {

            loaded: loadedItems,

            total: totalItems,

            progress: Math.round(progress),

            complete: isComplete,

            errors: [...errors]

        };

    }


    // ======================================
    // CHECK LOADING STATUS
    // ======================================

    function isLoading() {

        return totalItems > loadedItems;

    }


    function hasErrors() {

        return errors.length > 0;

    }


    function getErrors() {

        return [...errors];

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        manager,

        setCallbacks,

        getProgress,

        isLoading,

        hasErrors,

        getErrors

    };

}

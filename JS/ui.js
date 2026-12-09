
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — USER INTERFACE SYSTEM
   Updated: Four Flower Selection
========================================== */

export function createGardenUI({
    plantingSystem,
    flowerManager,
    saveSystem = null,
    onClear = null,
    onSave = null,
    onLoad = null
}) {

    // ======================================
    // DOM ELEMENTS
    // ======================================

    const flowerButtons = document.querySelectorAll(
        "[data-flower]"
    );

    const plantingToggle = document.querySelector(
        "[data-planting-toggle]"
    );

    const flowerCountDisplay = document.querySelector(
        "[data-flower-count]"
    );

    const selectedFlowerDisplay = document.querySelector(
        "[data-selected-flower]"
    );

    const statusDisplay = document.querySelector(
        "[data-garden-status]"
    );

    const clearButton = document.querySelector(
        "[data-clear-garden]"
    );

    const saveButton = document.querySelector(
        "[data-save-garden]"
    );

    const loadButton = document.querySelector(
        "[data-load-garden]"
    );


    // ======================================
    // FLOWER CONFIGURATION
    // ======================================

    const flowerNames = {
        tulip: "Tulip",
        lily: "Lily",
        sunflower: "Sunflower",
        daisy: "Daisy"
    };


    // ======================================
    // UI STATE
    // ======================================

    let selectedFlower = "daisy";
    let plantingEnabled = true;
    let statusTimeout = null;
    let disposed = false;


    // ======================================
    // STATUS MESSAGE
    // ======================================

    function showStatus(message, duration = 2500) {

        if (disposed || !statusDisplay) return;

        statusDisplay.textContent = message;
        statusDisplay.classList.add("is-visible");

        clearTimeout(statusTimeout);

        statusTimeout = setTimeout(() => {

            if (!disposed) {
                statusDisplay.classList.remove("is-visible");
            }

        }, duration);

    }


    // ======================================
    // UPDATE FLOWER COUNT
    // ======================================

    function updateFlowerCount() {

        if (!flowerCountDisplay) return;

        const count = flowerManager.getFlowerCount();

        flowerCountDisplay.textContent = count;

    }


    // ======================================
    // UPDATE SELECTED FLOWER
    // ======================================

    function updateSelectedFlower() {

        const name = flowerNames[selectedFlower];

        if (selectedFlowerDisplay) {
            selectedFlowerDisplay.textContent = name;
        }

        flowerButtons.forEach(button => {

            const isSelected =
                button.dataset.flower === selectedFlower;

            button.classList.toggle(
                "is-selected",
                isSelected
            );

            button.setAttribute(
                "aria-pressed",
                String(isSelected)
            );

        });

    }


    // ======================================
    // SELECT FLOWER
    // ======================================

    function selectFlower(type) {

        if (disposed || !flowerNames[type]) {
            return false;
        }

        const success =
            plantingSystem.setSelectedFlower(type);

        if (!success) return false;

        selectedFlower = type;

        updateSelectedFlower();

        showStatus(`${flowerNames[type]} selected`);

        return true;

    }


    // ======================================
    // TOGGLE PLANTING MODE
    // ======================================

    function togglePlanting() {

        if (disposed) return;

        plantingEnabled = !plantingEnabled;

        plantingSystem.setEnabled(plantingEnabled);

        if (plantingToggle) {

            plantingToggle.classList.toggle(
                "is-active",
                plantingEnabled
            );

            plantingToggle.setAttribute(
                "aria-pressed",
                String(plantingEnabled)
            );

            plantingToggle.textContent =
                plantingEnabled
                    ? "Planting: ON"
                    : "Planting: OFF";

        }

        showStatus(
            plantingEnabled
                ? "Planting mode enabled"
                : "Planting mode disabled"
        );

    }


    // ======================================
    // CLEAR GARDEN
    // ======================================

    async function clearGarden() {

        if (disposed) return;

        const confirmed = window.confirm(
            "Are you sure you want to clear your garden?"
        );

        if (!confirmed) return;

        try {

            if (onClear) {
                await onClear();
            }

            else if (
                typeof flowerManager.clearGarden === "function"
            ) {
                flowerManager.clearGarden();
            }

            updateFlowerCount();

            showStatus("Garden cleared");

        }

        catch (error) {

            console.error(
                "Could not clear garden:",
                error
            );

            showStatus("Unable to clear garden");

        }

    }


    // ======================================
    // SAVE GARDEN
    // ======================================

    async function saveGarden() {

        if (disposed) return;

        try {

            if (onSave) {
                await onSave();
            }

            else if (
                saveSystem &&
                typeof saveSystem.saveGarden === "function"
            ) {
                await saveSystem.saveGarden();
            }

            else {

                showStatus(
                    "Save system is not connected"
                );

                return;

            }

            showStatus("Garden saved successfully");

        }

        catch (error) {

            console.error(
                "Garden save failed:",
                error
            );

            showStatus("Could not save garden");

        }

    }


    // ======================================
    // LOAD GARDEN
    // ======================================

    async function loadGarden() {

        if (disposed) return;

        try {

            if (onLoad) {
                await onLoad();
            }

            else if (
                saveSystem &&
                typeof saveSystem.loadGarden === "function"
            ) {
                await saveSystem.loadGarden();
            }

            else {

                showStatus(
                    "Save system is not connected"
                );

                return;

            }

            updateFlowerCount();

            showStatus("Garden loaded successfully");

        }

        catch (error) {

            console.error(
                "Garden loading failed:",
                error
            );

            showStatus("Could not load garden");

        }

    }


    // ======================================
    // FLOWER BUTTON EVENTS
    // ======================================

    function handleFlowerSelection(event) {

        const type =
            event.currentTarget.dataset.flower;

        selectFlower(type);

    }

    flowerButtons.forEach(button => {

        button.addEventListener(
            "click",
            handleFlowerSelection
        );

    });


    // ======================================
    // OTHER UI EVENTS
    // ======================================

    plantingToggle?.addEventListener(
        "click",
        togglePlanting
    );

    clearButton?.addEventListener(
        "click",
        clearGarden
    );

    saveButton?.addEventListener(
        "click",
        saveGarden
    );

    loadButton?.addEventListener(
        "click",
        loadGarden
    );


    // ======================================
    // INITIALIZE UI
    // ======================================

    // Match the planting system's initial selection.
    plantingSystem.setSelectedFlower(selectedFlower);

    updateSelectedFlower();
    updateFlowerCount();

    if (plantingToggle) {

        plantingToggle.classList.add("is-active");

        plantingToggle.setAttribute(
            "aria-pressed",
            "true"
        );

        plantingToggle.textContent = "Planting: ON";

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        if (disposed) return;

        disposed = true;

        clearTimeout(statusTimeout);

        flowerButtons.forEach(button => {

            button.removeEventListener(
                "click",
                handleFlowerSelection
            );

        });

        plantingToggle?.removeEventListener(
            "click",
            togglePlanting
        );

        clearButton?.removeEventListener(
            "click",
            clearGarden
        );

        saveButton?.removeEventListener(
            "click",
            saveGarden
        );

        loadButton?.removeEventListener(
            "click",
            loadGarden
        );

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        selectFlower,
        togglePlanting,
        updateFlowerCount,
        showStatus,
        dispose,

        getSelectedFlower: () => selectedFlower,

        isPlantingEnabled: () => plantingEnabled

    };

}

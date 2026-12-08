
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — UTILITY FUNCTIONS
========================================== */

// Random number between two values
export function random(min, max) {
    return Math.random() * (max - min) + min;
}


// Clamp a number within a range
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}


// Smooth interpolation
export function lerp(start, end, alpha) {
    return start + (end - start) * alpha;
}


// Random array selection
export function choose(array) {
    return array[
        Math.floor(Math.random() * array.length)
    ];
}


// Convert degrees to radians
export function degreesToRadians(degrees) {
    return degrees * (Math.PI / 180);
}


// Generate random position inside garden
export function randomGardenPosition(width, depth) {

    return {
        x: random(-width / 2, width / 2),
        z: random(-depth / 2, depth / 2)
    };

}


// Generate unique ID
export function generateID() {

    return (
        "flower-" +
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2, 9)
    );

}


// Check whether device is mobile
export function isMobileDevice() {

    return window.matchMedia(
        "(max-width: 768px)"
    ).matches;

}


// Smooth easing function
export function easeOutCubic(t) {

    return 1 - Math.pow(1 - t, 3);

}

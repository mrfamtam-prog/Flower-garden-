
/* ==========================================
   MOONLIT BLOOM
   3D GARDEN — AUDIO SYSTEM
========================================== */


// ==========================================
// DEFAULT AUDIO ASSETS
// ==========================================

const DEFAULT_SOUNDS = {

    ambient: "./ASSETS/AUDIO/garden-ambience.mp3",

    wind: "./ASSETS/AUDIO/soft-wind.mp3",

    plant: "./ASSETS/AUDIO/flower-plant.mp3",

    magic: "./ASSETS/AUDIO/magic-chime.mp3"

};


// ==========================================
// CREATE AUDIO SYSTEM
// ==========================================

export function createAudioSystem(options = {}) {

    const soundPaths = {

        ...DEFAULT_SOUNDS,

        ...options.sounds

    };


    // ======================================
    // AUDIO STATE
    // ======================================

    let masterVolume = 0.65;

    let muted = false;

    let initialized = false;

    let disposed = false;


    const sounds = new Map();


    // ======================================
    // CREATE AUDIO ELEMENT
    // ======================================

    function createSound(name, source, settings = {}) {

        if (!source) return null;


        const audio = new Audio();

        audio.preload = "none";

        audio.src = source;

        audio.loop = settings.loop ?? false;

        audio.volume = 0;

        audio.dataset.soundName = name;


        sounds.set(name, {

            audio,

            volume: settings.volume ?? 1,

            loop: settings.loop ?? false

        });


        return audio;

    }


    // ======================================
    // INITIALIZE AUDIO
    // ======================================

    function initialize() {

        if (initialized || disposed) return;

        createSound("ambient", soundPaths.ambient, {

            loop: true,

            volume: 0.35

        });


        createSound("wind", soundPaths.wind, {

            loop: true,

            volume: 0.25

        });


        createSound("plant", soundPaths.plant, {

            volume: 0.75

        });


        createSound("magic", soundPaths.magic, {

            volume: 0.6

        });


        initialized = true;

    }


    // ======================================
    // UPDATE SOUND VOLUME
    // ======================================

    function updateVolume(name) {

        const sound = sounds.get(name);

        if (!sound) return;


        sound.audio.volume = muted

            ? 0

            : Math.min(

                1,

                masterVolume * sound.volume

            );

    }


    // ======================================
    // PLAY SOUND
    // ======================================

    async function play(name, restart = false) {

        if (disposed) return false;


        if (!initialized) {

            initialize();

        }


        const sound = sounds.get(name);

        if (!sound) return false;


        const audio = sound.audio;


        if (restart) {

            audio.currentTime = 0;

        }


        updateVolume(name);


        try {

            await audio.play();

            return true;

        }

        catch (error) {

            console.warn(

                `Could not play ${name} audio:`,
                error.message

            );

            return false;

        }

    }


    // ======================================
    // STOP SOUND
    // ======================================

    function stop(name) {

        const sound = sounds.get(name);

        if (!sound) return;


        sound.audio.pause();

        sound.audio.currentTime = 0;

    }


    // ======================================
    // PLAY AMBIENCE
    // ======================================

    async function playAmbient() {

        return play("ambient");

    }


    // ======================================
    // PLAY WIND
    // ======================================

    async function playWind() {

        return play("wind");

    }


    // ======================================
    // PLAY PLANTING SOUND
    // ======================================

    async function playPlantSound() {

        return play("plant", true);

    }


    // ======================================
    // PLAY MAGICAL SOUND
    // ======================================

    async function playMagicSound() {

        return play("magic", true);

    }


    // ======================================
    // MASTER VOLUME
    // ======================================

    function setVolume(value) {

        masterVolume = Math.max(

            0,

            Math.min(1, Number(value))

        );


        sounds.forEach((sound, name) => {

            updateVolume(name);

        });

    }


    // ======================================
    // MUTE / UNMUTE
    // ======================================

    function setMuted(value) {

        muted = Boolean(value);


        sounds.forEach((sound, name) => {

            updateVolume(name);

        });

    }


    function toggleMute() {

        setMuted(!muted);

        return muted;

    }


    // ======================================
    // SOUND STATUS
    // ======================================

    function isMuted() {

        return muted;

    }


    function getVolume() {

        return masterVolume;

    }


    function isPlaying(name) {

        const sound = sounds.get(name);

        return sound

            ? !sound.audio.paused

            : false;

    }


    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        disposed = true;


        sounds.forEach(sound => {

            sound.audio.pause();

            sound.audio.removeAttribute("src");

            sound.audio.load();

        });


        sounds.clear();

        initialized = false;

    }


    // ======================================
    // PUBLIC API
    // ======================================

    return {

        initialize,

        play,

        stop,

        playAmbient,

        playWind,

        playPlantSound,

        playMagicSound,

        setVolume,

        setMuted,

        toggleMute,

        isMuted,

        getVolume,

        isPlaying,

        dispose

    };

}

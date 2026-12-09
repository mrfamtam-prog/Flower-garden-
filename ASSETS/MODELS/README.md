# Flower Garden GLB Models

This folder contains four procedural, textured GLB flower models for the Three.js Flower Garden project:

- `tulip.glb` — peach-pink tulip with stem and leaves
- `lily.glb` — white Oriental-style lily with stamens, buds, stem and leaves
- `sunflower.glb` — golden sunflower with layered petals, detailed seed disk, stem and leaves
- `daisy.glb` — white daisy with yellow disc, stem and leaves

## Model conventions

- Format: glTF Binary (`.glb`)
- Up axis: `+Y`
- Origin: at the base of the stem (`Y` near ground level)
- Units: approximate meter-like garden units
- Materials: embedded PBR materials
- Models are intended to be loaded with Three.js `GLTFLoader`.

## Integration note

The existing project configuration must map the first flower type to `daisy.glb` instead of `rose.glb`. Keep filenames and case exactly as shown because GitHub Pages hosting is case-sensitive.

These are procedural custom models inspired by the supplied reference images; they are not scans or exact 3D reconstructions of the photographs.

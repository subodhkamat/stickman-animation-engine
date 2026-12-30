# Stickman Motion Foundation V0.2 (isolated fixture)

An original 2.5D stick-figure prototype, not a recreation of any reference character. Builds from the earlier animation-foundation V0.1 math modules. This is NOT installed into the production studio; the actual production renderer remains unavailable.

## Run (Node 18+, Python 3 with Pillow, FFmpeg)
From this directory:
```
node --test tests/*.test.mjs
node qa/export.mjs poses.json
python render.py poses.json Stickman_Motion_Test_V02.mp4
```

The first command checks six prior tests plus seven new benchmark tests. The second exports deterministic world-space pose samples and outputs numeric QA. Render evaluates every frame at 45 FPS, 480x854, 5 seconds (225 output frames), no audio. Exact file properties were independently verified by FFprobe. Use `python -m pip install Pillow` only if missing on the intended machine; no other dependencies were needed in the test environment.

## What works
- 2-bone reach and stable rigid limb lengths; fixed world-space foot placement throughout planted intervals.
- Explicit gait foot targets; accelerated/decelerated root path, pitch-free body turn from profile toward camera, hand reach/recovery.
- Separate half-open output timeline prevents inclusive endpoint becoming an extra video frame.
- Neutral, fixed-camera benchmark with original teal/amber figure.

## Limits
- This is a stylized 2.5D procedural renderer, not a complete deformable rig. No general joint-limit solver, object collisions, actual grab/attach, finger rig, facial expressions/lip sync, scene-integrated lighting or full 3D camera.
- Stance and arm movement remain simplified. Subject is deliberately small enough to walk across the frame; the empty set isolates locomotion, not intended final video styling.
- Sampled visual review of both revisions exposed initial crouch. Revised pose extends stance and uses continuous root motion. Visual naturalness remains subjective; no user approval yet. 13/13 tests pass; numeric validity is not equivalent to production-quality acting.
- Next benchmark: reach, grasp, carry and release an original prop with visible contact and correct hand/object anchors; then integrate richer environments.

## Structure
`core/`: earlier IK/interpolation and exact render schedule.
`rig/`: original rig definition and two-bone pose targets.
`actions/`: deterministic 5s benchmark choreography.
`tests/`: legacy and new tests.
`qa/`: pose export and measured metrics.
`render.py`: standalone Pillow/FFmpeg renderer.

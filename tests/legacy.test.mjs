import test from 'node:test';import assert from 'node:assert/strict';import {distance,solveTwoBone,jointAngle,validatePose} from '../core/anatomy.mjs';import {sampleTrack,sampleFrames} from '../core/motion.mjs';
test('IK preserves both bone lengths',()=>{const r=[0,0,0],s=solveTwoBone(r,[.4,0,0],[0,1,0],.3,.26);assert.ok(Math.abs(distance(r,s.joint)-.3)<1e-8);assert.ok(Math.abs(distance(s.joint,s.end)-.26)<1e-8);});
test('unreachable target clamps',()=>{const s=solveTwoBone([0,0,0],[2,0,0],[0,1,0],.3,.26);assert.equal(s.reachable,false);assert.ok(distance([0,0,0],s.end)<=.56);});
test('right angle',()=>assert.equal(jointAngle([1,0,0],[0,0,0],[0,1,0]),90));
test('missing joints rejected',()=>assert.equal(validatePose({}).valid,false));
const keys=[{time:0,value:[0,0,0]},{time:1,value:[1,0,0]}];
test('interpolation',()=>assert.deepEqual(sampleTrack(keys,.5),[.5,0,0]));
test('slow motion resamples continuous track',()=>{const frames=sampleFrames(keys,30,.5);assert.equal(frames.length,61);assert.deepEqual(frames[30].value,[.5,0,0]);});

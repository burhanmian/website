import test from 'node:test';
import assert from 'node:assert/strict';
import {stationWaypoints,readyToTransfer} from '../station-route.mjs';
test('both station routes use exactly the same aisle in reverse',()=>{
 const desk=[.35,.025,-.25],bench=[6,.025,-1.25];
 const outward=stationWaypoints(desk,bench,'bench');
 assert.deepEqual(stationWaypoints(desk,bench,'desk'),outward.slice().reverse());
 assert.deepEqual(outward[0],desk);assert.deepEqual(outward.at(-1),bench);
 assert.ok(outward[1][0]<desk[0]);
});
test('mid-walk requests wait for arrival instead of jumping to the endpoint',()=>{
 for(const p of [0,.3,.34,.5,.66,.8,.98])assert.equal(readyToTransfer(p),false);
 assert.equal(readyToTransfer(1),true);
});

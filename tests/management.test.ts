import {test} from 'node:test';
import assert from 'node:assert/strict';
import {managementCategories,panelsFor,managementTitle,facilityPanels} from '../src/render/management.ts';
test('category routes partition existing panels without duplicate exposure',()=>{const panels=managementCategories.flatMap(c=>[...c.panels]);assert.equal(new Set(panels).size,panels.length);assert.equal(managementCategories.length,10);for(const c of managementCategories){assert.deepEqual(panelsFor({kind:'category',id:c.id}),c.panels);assert.equal(managementTitle({kind:'category',id:c.id}),c.label);}});
test('entity context exposes only matching detail panel and supported facility',()=>{assert.deepEqual(panelsFor({kind:'villager'}),['detail']);assert.deepEqual(panelsFor({kind:'building'}),['building-detail']);for(const panel of facilityPanels)assert.deepEqual(panelsFor({kind:'facility',panel}),[panel]);assert.deepEqual(panelsFor({kind:'facility',panel:'unknown'}),[]);});

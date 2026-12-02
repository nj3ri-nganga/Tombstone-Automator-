import assert from 'node:assert/strict';import {enhanceSavedRecord} from '../image-enhancement.js';
const old={id:'one',title:'Deal',image:'data:image/png;base64,YQ==',originalImage:'data:image/png;base64,Yg=='};
const result=await enhanceSavedRecord(old,async blob=>{assert.equal(await blob.text(),'b');return 'data:image/png;base64,Yw=='});
assert.equal(result.id,'one');assert.equal(result.title,'Deal');assert.equal(result.image,'data:image/png;base64,Yw==');assert.equal(result.originalImage,undefined);assert.equal(result.aiEnhanced,true);assert.equal(old.originalImage,'data:image/png;base64,Yg==');
await assert.rejects(()=>enhanceSavedRecord(old,async()=>{throw Error('failed')}),/failed/);assert.equal(old.image,'data:image/png;base64,YQ==');console.log('PASS: existing enhancement uses source, saves AI result only, and does not modify data on failure.');

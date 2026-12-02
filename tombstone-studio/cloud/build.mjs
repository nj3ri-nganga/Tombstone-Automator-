import fs from 'node:fs';import {gzipSync} from 'node:zlib';import {build} from 'esbuild';
const files={'/index.html':'text/html; charset=utf-8','/app.js':'application/javascript; charset=utf-8','/style.css':'text/css; charset=utf-8','/assets/tag-logo-f18bc24366ff.png':'image/png'};
const assets={};for(const [name,type] of Object.entries(files))assets[name]={type,data:fs.readFileSync('dist'+name).toString('base64')};
assets['/assets/realesr-general-x4v3.onnx']={type:'application/octet-stream',encoding:'gzip',data:fs.readFileSync('cloud/models/realesr-general-x4v3.onnx.gz').toString('base64')};
assets['/runtime/ort-wasm-simd-threaded.mjs']={type:'application/javascript',data:fs.readFileSync('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs').toString('base64')};
assets['/runtime/ort-wasm-simd-threaded.wasm']={type:'application/wasm',encoding:'gzip',data:gzipSync(fs.readFileSync('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm'),{level:9}).toString('base64')};
fs.writeFileSync('cloud/assets.js','export const assets='+JSON.stringify(assets));
await build({entryPoints:['cloud/worker.js'],bundle:true,format:'esm',platform:'browser',outfile:'dist/server/index.js'});
fs.mkdirSync('dist/.openai',{recursive:true});fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');

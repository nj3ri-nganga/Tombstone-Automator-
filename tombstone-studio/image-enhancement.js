import * as ort from 'onnxruntime-web/wasm';
let sessionPromise;
async function modelSession(){
 if(!sessionPromise){sessionPromise=(async()=>{ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('/runtime/',location.href).href;const response=await fetch('/assets/realesr-general-x4v3.onnx');if(!response.ok)throw Error('AI model could not be loaded.');return ort.InferenceSession.create(await response.arrayBuffer(),{executionProviders:['wasm']});})().catch(e=>{sessionPromise=null;throw e});}
 return sessionPromise;
}
// 4× tiled inference with a context margin; only the centre of each tile is used.
export async function aiEnhancePixels(source,width,height,session,onTile=()=>{}){
 const scale=4,tileSize=128,pad=12,outWidth=width*scale,outHeight=height*scale;
 if(outWidth*outHeight>12000000)throw Error('Image is too large for AI enhancement on this device.');
 const output=new Uint8ClampedArray(outWidth*outHeight*4);let tile=0;const total=Math.ceil(width/tileSize)*Math.ceil(height/tileSize);
 for(let y=0;y<height;y+=tileSize)for(let x=0;x<width;x+=tileSize){
  const left=Math.max(0,x-pad),top=Math.max(0,y-pad),right=Math.min(width,x+tileSize+pad),bottom=Math.min(height,y+tileSize+pad),w=right-left,h=bottom-top,n=w*h;
  const input=new Float32Array(3*n);for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const p=((top+yy)*width+left+xx)*4,k=yy*w+xx;input[k]=source[p]/255;input[n+k]=source[p+1]/255;input[2*n+k]=source[p+2]/255;}
  const result=await session.run({input:new ort.Tensor('float32',input,[1,3,h,w])});const out=result.output;if(!out||out.dims[2]!==h*scale||out.dims[3]!==w*scale)throw Error('AI model returned an unexpected image.');const outputTileWidth=w*scale,plane=outputTileWidth*h*scale,copyWidth=Math.min(tileSize,width-x)*scale,copyHeight=Math.min(tileSize,height-y)*scale,offsetX=(x-left)*scale,offsetY=(y-top)*scale;
  for(let yy=0;yy<copyHeight;yy++)for(let xx=0;xx<copyWidth;xx++){const k=(offsetY+yy)*outputTileWidth+offsetX+xx,d=((y*scale+yy)*outWidth+x*scale+xx)*4,src=((y+Math.floor(yy/scale))*width+x+Math.floor(xx/scale))*4;output[d]=Math.max(0,Math.min(255,Math.round(out.data[k]*255)));output[d+1]=Math.max(0,Math.min(255,Math.round(out.data[plane+k]*255)));output[d+2]=Math.max(0,Math.min(255,Math.round(out.data[2*plane+k]*255)));output[d+3]=source[src+3];}
  onTile(++tile,total);await new Promise(resolve=>setTimeout(resolve,0));
 }
 return {data:output,width:outWidth,height:outHeight};
}
export async function enhanceImage(blob){const image=await createImageBitmap(blob);try{if(!image.width||!image.height||image.width*image.height>750000)throw Error('Image is too large for AI enhancement on this device.');const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Image processing is unavailable.');ctx.drawImage(image,0,0);const input=ctx.getImageData(0,0,image.width,image.height);const result=await aiEnhancePixels(input.data,image.width,image.height,await modelSession());canvas.width=result.width;canvas.height=result.height;const out=canvas.getContext('2d');out.putImageData(new ImageData(result.data,result.width,result.height),0,0);const encoded=canvas.toDataURL('image/png');if(encoded.length>=8000000)throw Error('AI image is too large to save.');return encoded;}finally{image.close()}}
export function dataUrlBlob(dataUrl){const parts=/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);if(!parts)throw Error('Invalid source image.');const binary=atob(parts[2]),data=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)data[i]=binary.charCodeAt(i);return new Blob([data],{type:parts[1]});}
export async function enhanceSavedRecord(record,processor=enhanceImage){const image=await processor(dataUrlBlob(record.originalImage||record.image));return {...record,image,originalImage:undefined,aiEnhanced:true};}

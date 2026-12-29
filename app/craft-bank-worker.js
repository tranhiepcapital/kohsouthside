import"./quick.js";
import{build}from"./chunk-ZMHFN6QC.js";import"./chunk-HHO2MRZ4.js";self.onmessage=({data})=>{let t=performance.now(),r;try{r=build(data)}catch(e){r={error:String(e?.stack||e)}}let move=[];for(let g of[r.earth,r.growth,r.wet])if(g)for(let a of Object.values(g))a?.buffer&&move.push(a.buffer);self.postMessage({id:data.id,ms:performance.now()-t,...r},move)};

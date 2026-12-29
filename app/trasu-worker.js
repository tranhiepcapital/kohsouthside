import"./quick.js";
import{growWood}from"./chunk-Z5XRFPOA.js";import{WetlandMap}from"./chunk-PSAYCKIA.js";import"./chunk-HHO2MRZ4.js";onmessage=({data:q})=>{for(let m of growWood(new WetlandMap(q.data,q.pixels,q.ex),q)){if(!m)continue;let of=m.lane||m.far||m.near||m,move=["A","P","S","trees"].map(k=>of[k]?.buffer).filter(Boolean);postMessage(m,move)}postMessage({done:!0})};

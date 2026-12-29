import"./quick.js";
self.onmessage=async({data:{picture}})=>{try{if(typeof OffscreenCanvas>"u")throw new Error("no canvas");let c=new OffscreenCanvas(picture.width,picture.height);c.getContext("2d",{alpha:!1}).drawImage(picture,0,0),picture.close();let bytes=await(await c.convertToBlob({type:"image/png"})).arrayBuffer();self.postMessage({bytes},[bytes])}catch{self.postMessage({})}};

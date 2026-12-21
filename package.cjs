const fs=require('node:fs'),path=require('node:path');
const read=(f,enc='utf8')=>fs.readFileSync(path.join(__dirname,f),enc);
const code=[];
const out=read('index.html')
 .replace('src="title.webp"', 'src="data:image/webp;base64,'+read('title.webp','base64')+'"')
 .replace(/(?:<script src="[a-z]+\.js"><\/script>\s*)+/g, tags=>{
   for(const [,file] of tags.matchAll(/src="([a-z]+\.js)"/g))code.push(read(file));
   const src=code.join('\n');
   new Function(src);
   return '<script>\n'+src+'\n</script>\n';
 });
if(!code.length||out.includes('<script src='))throw Error('Unbundled scripts');
const dest=process.argv[2]||'Saving-Daemon.html';
fs.writeFileSync(dest,out);console.log('Built',dest,Buffer.byteLength(out),'bytes');

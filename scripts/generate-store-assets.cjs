const fs = require('node:fs');
const path = require('node:path');
const {Resvg} = require('@resvg/resvg-js');
const zlib = require('node:zlib');
const root = path.resolve(__dirname, '..');
function write(relative, content) {
  const target = path.resolve(root, relative);
  if (path.relative(root, target).startsWith('..')) throw new Error('Output outside project');
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, content);
}
function png(svg, width) {
  return new Resvg(svg, {fitTo: {mode: 'width', value: width}, font: {loadSystemFonts: true, defaultFontFamily: 'Segoe UI'}}).render().asPng();
}
function crc32(bytes) {
  let crc=0xffffffff;
  for(const byte of bytes){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  return (crc^0xffffffff)>>>0;
}
function chunk(type,data){const name=Buffer.from(type);const output=Buffer.alloc(data.length+12);output.writeUInt32BE(data.length,0);name.copy(output,4);data.copy(output,8);output.writeUInt32BE(crc32(Buffer.concat([name,data])),data.length+8);return output;}
function opaqueRgbPng(svg,width){
  const image=new Resvg(svg,{fitTo:{mode:'width',value:width},font:{loadSystemFonts:true,defaultFontFamily:'Segoe UI'}}).render();
  const rgba=image.pixels;const rows=Buffer.alloc(image.height*(image.width*3+1));
  for(let y=0;y<image.height;y++){for(let x=0;x<image.width;x++){const from=(y*image.width+x)*4,to=y*(image.width*3+1)+1+x*3;if(rgba[from+3]!==255)throw new Error('Feature graphic must be opaque');rows[to]=rgba[from];rows[to+1]=rgba[from+1];rows[to+2]=rgba[from+2];}}
  const header=Buffer.alloc(13);header.writeUInt32BE(image.width,0);header.writeUInt32BE(image.height,4);header[8]=8;header[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);
}
const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#F8F7F3"/><g fill="none" stroke="#416B59" stroke-width="18"><circle cx="256" cy="256" r="130"/><ellipse cx="256" cy="256" rx="205" ry="75" transform="rotate(-35 256 256)"/></g><circle cx="413" cy="139" r="23" fill="#416B59"/></svg>`;
write('assets/brand/orbia-icon.svg', icon);
write('release/store/icon-512.png', png(icon, 512));
for (const [density, width] of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})) {
  const square = icon.replace('<rect width="512" height="512" fill="#F8F7F3"/>', '<rect x="8" y="8" width="496" height="496" rx="100" fill="#F8F7F3"/>');
  const round = icon.replace('<rect width="512" height="512" fill="#F8F7F3"/>', '<circle cx="256" cy="256" r="244" fill="#F8F7F3"/>');
  write(`android/app/src/main/res/mipmap-${density}/ic_launcher.png`, png(square, width));
  write(`android/app/src/main/res/mipmap-${density}/ic_launcher_round.png`, png(round, width));
}
const copy = {en:{tagline:'Make room for what matters.',features:'Tasks · Goals · Habits'},tr:{tagline:'Önemli olana yer aç.',features:'Görevler · Hedefler · Alışkanlıklar'}};
for (const [locale, text] of Object.entries(copy)) {
  const graphic = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500"><rect width="1024" height="500" fill="#F8F7F3"/><circle cx="825" cy="245" r="190" fill="#E8EFE9"/><circle cx="825" cy="245" r="131" fill="#DCE8F1" opacity="0.6"/><g fill="none" stroke="#416B59" stroke-width="5"><circle cx="825" cy="245" r="110"/><ellipse cx="825" cy="245" rx="177" ry="62" transform="rotate(-35 825 245)"/></g><circle cx="963" cy="146" r="13" fill="#416B59"/><g font-family="Segoe UI, sans-serif" fill="#293631"><text x="72" y="208" font-size="92" font-weight="600" letter-spacing="4">ORBIA</text><text x="76" y="268" font-size="25">${text.tagline}</text><text x="76" y="420" font-size="18" fill="#596861">${text.features}</text></g></svg>`;
  write(`assets/brand/feature-${locale}.svg`, graphic);
  write(`release/store/feature-${locale}-1024x500.png`, opaqueRgbPng(graphic, 1024));
}
console.log('Generated original store graphics and Android legacy launcher icons.');

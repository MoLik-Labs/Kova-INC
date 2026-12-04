/* Bounded header preflight for local image conversion. Not a full decoder. */
(function (root) {
  'use strict';
  const MAX_BYTES=10*1024*1024, MAX_PIXELS=40000000, MAX_SIDE=32768;
  const ascii=(bytes,offset,text)=>offset+text.length<=bytes.length && [...text].every((ch,i)=>bytes[offset+i]===ch.charCodeAt(0));
  const be16=(b,i)=>b[i]*256+b[i+1];
  const be32=(b,i)=>b[i]*16777216+b[i+1]*65536+b[i+2]*256+b[i+3];
  const le16=(b,i)=>b[i]+b[i+1]*256;
  const le24=(b,i)=>b[i]+b[i+1]*256+b[i+2]*65536;
  const le32=(b,i)=>b[i]+b[i+1]*256+b[i+2]*65536+b[i+3]*16777216;
  function inspect(b,mime){
    if(!b || !Number.isSafeInteger(b.length) || b.length<10 || b.length>MAX_BYTES)throw Error('invalid image');
    let type,width,height;
    if(b.length>=24 && b[0]===137 && ascii(b,1,'PNG') && b[4]===13 && b[5]===10 && b[6]===26 && b[7]===10 && be32(b,8)===13 && ascii(b,12,'IHDR')){
      type='image/png';width=be32(b,16);height=be32(b,20);
    }else if(ascii(b,0,'GIF87a') || ascii(b,0,'GIF89a')){
      type='image/gif';width=le16(b,6);height=le16(b,8);
    }else if(b[0]===255 && b[1]===216){
      type='image/jpeg';let i=2;
      while(i<b.length){
        if(b[i++]!==255)throw Error('invalid jpeg');
        while(i<b.length && b[i]===255)i++;
        if(i>=b.length)throw Error('invalid jpeg');
        const marker=b[i++];
        if(marker===0 || marker===0xda || marker===0xd9)break;
        if(marker===0x01 || (marker>=0xd0 && marker<=0xd8))continue;
        if(i+2>b.length)throw Error('invalid jpeg');
        const length=be16(b,i);
        if(length<2 || i+length>b.length)throw Error('invalid jpeg');
        if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){
          if(length<8)throw Error('invalid jpeg');height=be16(b,i+3);width=be16(b,i+5);break;
        }
        i+=length;
      }
    }else if(b.length>=25 && ascii(b,0,'RIFF') && ascii(b,8,'WEBP')){
      type='image/webp';const end=le32(b,4)+8;
      if(end>b.length || end<20 || le32(b,16)>end-20)throw Error('invalid webp');
      const length=le32(b,16);
      if(ascii(b,12,'VP8X') && length>=10 && end>=30){width=le24(b,24)+1;height=le24(b,27)+1;}
      else if(ascii(b,12,'VP8L') && length>=5 && b[20]===0x2f && (b[24]>>5)===0){width=1+b[21]+(b[22]&63)*256;height=1+(b[22]>>6)+b[23]*4+(b[24]&15)*1024;}
      else if(ascii(b,12,'VP8 ') && length>=10 && end>=30 && b[23]===0x9d && b[24]===0x01 && b[25]===0x2a){width=le16(b,26)&0x3fff;height=le16(b,28)&0x3fff;}
    }
    if(type!==mime || !Number.isInteger(width) || !Number.isInteger(height) || width<1 || height<1 || width>MAX_SIDE || height>MAX_SIDE || width*height>MAX_PIXELS)throw Error('unsupported or oversized image');
    return {type,width,height};
  }
  root.KovaImageGuard={inspect,MAX_BYTES,MAX_PIXELS};
})(globalThis);

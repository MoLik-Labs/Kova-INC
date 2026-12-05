'use strict';
(() => {
  const text={en:{skip:'Skip to content',workspace:'WORKSPACE',allFiles:'All files',starred:'Starred',images:'Images',documents:'Documents',collections:'COLLECTIONS',archive:'The archive',inspiration:'Inspiration',demoOnly:'DEMO DATA ONLY',noConnection:'No storage connected',workspaceTitle:'Workspace',demo:'LOCAL DEMO',personal:'PERSONAL SPACE',heading:'A little more\nroom to think.',intro:'Your files, all in one quiet place. Find what matters and leave the noise behind.',notice:'Design preview · Example files only. This is not connected to your storage.',heroTag:'A CALMER KIND OF CLOUD',heroTitle:'Everything in its\nright place.',heroText:'A little space for the things you make, keep, and come back to.',explore:'Explore your files',library:'YOUR LIBRARY',searchLabel:'Search example files',search:'Search files...',name:'NAME',type:'TYPE',modified:'MODIFIED',size:'SIZE',demoFooter:'EXAMPLE LIBRARY · NOTHING IS UPLOADED',refTag:'FROM THE REFERENCE / FOUR STUDIES',refTitle:'A world made of marks.',refText:'Four character studies derived from the images you supplied. From soft halftone to deep-water light.',refClouds:'01 / CLOUDS IN HALFTONE',refBridge:'02 / BRIDGE IN HALFTONE',refSea:'03 / UNDERWATER LIGHT',refFigure:'04 / LUMINOUS FIGURE',refNote:'Character renderings of supplied reference images; ownership and reuse rights have not been verified.',galleryTag:'STUDIES IN CHARACTER',galleryTitle:'A little texture, a little light.',galleryText:'Original studies in halftone and light, drawn with characters. Static by design.',studioTag:'A LITTLE SOMETHING EXTRA',studioTitle:'Your image, in characters.',studioText:'Turn an image into ASCII right here in your browser. Your file stays on this device.',choose:'Choose an image',imageLimit:'PNG, JPEG, WebP or GIF · up to 10 MB · first frame only',gpuOn:'Enable WebGPU effect',gpuOffButton:'Disable WebGPU effect',gpuOff:'Optional effect is off. Static artwork is shown.',gpuLoading:'Starting WebGPU…',gpuActive:'WebGPU effect enabled. It pauses when not visible.',gpuUnavailable:'WebGPU is unavailable. Static artwork remains.',gpuReduced:'Effect disabled because reduced motion is enabled.',columns:'Detail',cellAspect:'Character aspect ratio',background:'Transparent background',backgroundAuto:'Automatic',backgroundLight:'Light',backgroundDark:'Dark',showAscii:'View as ASCII',showImage:'View artwork',contrast:'Contrast',invert:'Invert tones',download:'Download .txt',clear:'Clear image',modeLabel:'Style',modeHalftone:'Halftone / light',modeGlow:'Luminous / deep blue',modeClassic:'Classic ASCII',copy:'Copy ASCII',output:'OUTPUT / ASCII',footer:'A quieter place for everything.',empty:'No example files found. Try another search.',items:'example files',copied:'Copied to clipboard.',copyError:'Could not copy. Select the text and copy it manually.',imageError:'Could not read this image. Choose a supported image up to 10 MB and 40 million pixels.',rendered:'Image converted locally.',sortUp:'Name ↑',sortDown:'Name ↓',star:'Star',unstar:'Remove star',switchLang:'Switch to Vietnamese',light:'Switch to light theme',dark:'Switch to dark theme'},vi:{skip:'Đến nội dung',workspace:'KHÔNG GIAN',allFiles:'Tất cả tệp',starred:'Đã đánh dấu',images:'Hình ảnh',documents:'Tài liệu',collections:'BỘ SƯU TẬP',archive:'Kho lưu trữ',inspiration:'Cảm hứng',demoOnly:'CHỈ DỮ LIỆU MẪU',noConnection:'Chưa kết nối lưu trữ',workspaceTitle:'Không gian',demo:'BẢN XEM THỬ',personal:'KHÔNG GIAN CÁ NHÂN',heading:'Thêm một khoảng\nđể suy nghĩ.',intro:'Mọi tệp ở một nơi yên tĩnh. Tìm điều quan trọng, bỏ lại sự ồn ào.',notice:'Bản thiết kế thử · Chỉ có tệp mẫu. Chưa kết nối với dữ liệu của bạn.',heroTag:'MỘT KHÔNG GIAN YÊN TĨNH',heroTitle:'Mọi thứ đều có\nvị trí của riêng mình.',heroText:'Một không gian nhỏ cho những gì bạn tạo, lưu giữ và muốn quay lại.',explore:'Khám phá tệp',library:'THƯ VIỆN CỦA BẠN',searchLabel:'Tìm trong tệp mẫu',search:'Tìm tệp...',name:'TÊN',type:'LOẠI',modified:'CHỈNH SỬA',size:'KÍCH THƯỚC',demoFooter:'THƯ VIỆN MẪU · KHÔNG TẢI LÊN DỮ LIỆU',refTag:'TỪ ẢNH THAM KHẢO / BỐN NGHIÊN CỨU',refTitle:'Một thế giới từ những dấu chấm.',refText:'Bốn tác phẩm ký tự chuyển từ ảnh bạn cung cấp. Từ chấm bán sắc mềm mại đến ánh sáng biển sâu.',refClouds:'01 / MÂY CHẤM BÁN SẮC',refBridge:'02 / CÂY CẦU CHẤM BÁN SẮC',refSea:'03 / ÁNH SÁNG DƯỚI NƯỚC',refFigure:'04 / BÓNG HÌNH PHÁT SÁNG',refNote:'Ảnh ký tự chuyển từ ảnh tham khảo đã cung cấp; quyền sở hữu và tái sử dụng chưa được xác minh.',galleryTag:'NGHIÊN CỨU BẰNG KÝ TỰ',galleryTitle:'Một chút chất liệu, một chút ánh sáng.',galleryText:'Những tác phẩm chấm bán sắc và ánh sáng tạo từ ký tự. Tĩnh, có chủ đích.',studioTag:'MỘT CHÚT SÁNG TẠO',studioTitle:'Bức ảnh của bạn, bằng ký tự.',studioText:'Chuyển ảnh thành ASCII ngay trong trình duyệt. Tệp của bạn ở lại trên thiết bị.',choose:'Chọn hình ảnh',imageLimit:'PNG, JPEG, WebP hoặc GIF · tối đa 10 MB · chỉ khung hình đầu',gpuOn:'Bật hiệu ứng WebGPU',gpuOffButton:'Tắt hiệu ứng WebGPU',gpuOff:'Hiệu ứng tùy chọn đang tắt. Hiển thị tác phẩm tĩnh.',gpuLoading:'Đang khởi động WebGPU…',gpuActive:'Đã bật WebGPU. Hiệu ứng tạm dừng khi không hiển thị.',gpuUnavailable:'Không hỗ trợ WebGPU. Tiếp tục hiển thị tác phẩm tĩnh.',gpuReduced:'Hiệu ứng đã tắt vì chế độ giảm chuyển động đang bật.',columns:'Độ chi tiết',cellAspect:'Tỷ lệ ký tự',background:'Nền ảnh trong suốt',backgroundAuto:'Tự động',backgroundLight:'Sáng',backgroundDark:'Tối',showAscii:'Xem dạng ASCII',showImage:'Xem ảnh gốc',contrast:'Độ tương phản',invert:'Đảo sắc độ',download:'Tải tệp .txt',clear:'Xóa ảnh',modeLabel:'Phong cách',modeHalftone:'Chấm bán sắc / nền sáng',modeGlow:'Phát sáng / xanh sâu',modeClassic:'ASCII cổ điển',copy:'Sao chép ASCII',output:'KẾT QUẢ / ASCII',footer:'Một nơi yên tĩnh cho mọi thứ.',empty:'Không tìm thấy tệp mẫu. Hãy thử tìm từ khác.',items:'tệp mẫu',copied:'Đã sao chép.',copyError:'Không thể sao chép. Hãy chọn và sao chép văn bản thủ công.',imageError:'Không đọc được ảnh. Chọn ảnh được hỗ trợ tối đa 10 MB và 40 triệu điểm ảnh.',rendered:'Đã chuyển ảnh trên thiết bị.',sortUp:'Tên ↑',sortDown:'Tên ↓',star:'Đánh dấu',unstar:'Bỏ đánh dấu',switchLang:'Switch to English',light:'Chuyển sang giao diện sáng',dark:'Chuyển sang giao diện tối'}};
  const files=[['Brand assets','folder','2026-04-12','—','archive',false],['Field notes','folder','2026-04-10','—','archive',true],['Quiet mornings.jpg','image','2026-04-08','3.2 MB','inspiration',true],['Ideas & sketches.pdf','document','2026-04-04','1.8 MB','inspiration',false],['A place for things.txt','document','2026-03-28','12 KB','archive',false],['Studio references','folder','2026-03-25','—','inspiration',false],['Landscape 01.webp','image','2026-03-22','2.4 MB','inspiration',false],['Reading list.pdf','document','2026-03-18','624 KB','archive',false],['Little things.png','image','2026-03-11','1.1 MB','inspiration',false],['Project notes.md','document','2026-03-02','8 KB','archive',false],['Collected type.jpg','image','2026-02-26','4.0 MB','inspiration',false],['Archive index.txt','document','2026-02-17','4 KB','archive',false]].map(([name,type,date,size,collection,star])=>({name,type,date,size,collection,star}));
  const $=id=>document.getElementById(id); let lang='en',view='all',ascending=true,imageVersion=0,sample=null;
  const t=k=>text[lang][k]||k;
  function multiline(id,value){const target=$(id), [a,b]=value.split('\n');target.replaceChildren(document.createTextNode(a),document.createElement('br'));const em=document.createElement('em');em.textContent=b;target.append(em);}
  function render(){const query=$('search').value.trim().toLocaleLowerCase();const filtered=files.filter(f=>(view==='all'||view==='starred'&&f.star||view==='images'&&f.type==='image'||view==='documents'&&f.type==='document'||view===f.collection)&&f.name.toLocaleLowerCase().includes(query)).sort((a,b)=>ascending?a.name.localeCompare(b.name):b.name.localeCompare(a.name));const list=$('fileList');list.replaceChildren();if(!filtered.length){const p=document.createElement('p');p.className='empty';p.textContent=t('empty');list.append(p);}for(const f of filtered){const row=document.createElement('div');row.className='file-row';const name=document.createElement('div');name.className='file-name';const icon=document.createElement('span');icon.className='file-icon';icon.setAttribute('aria-hidden','true');icon.textContent=f.type==='folder'?'⌑':f.type==='image'?'▧':'▤';const label=document.createElement('span');label.textContent=f.name;name.append(icon,label);const type=document.createElement('span');type.className='type';const badge=document.createElement('span');badge.className='file-type';badge.textContent=f.type.toUpperCase();type.append(badge);const date=document.createElement('span');date.className='modified';date.textContent=f.date;const size=document.createElement('span');size.textContent=f.size;const star=document.createElement('button');star.className='star';star.type='button';star.textContent=f.star?'✳':'☆';star.setAttribute('aria-pressed',String(f.star));star.setAttribute('aria-label',`${t(f.star?'unstar':'star')}: ${f.name}`);star.dataset.fileName=f.name;star.onclick=()=>{f.star=!f.star;render();const next=[...list.querySelectorAll('.star')].find(button=>button.dataset.fileName===f.name);(next||document.querySelector('[data-view="'+view+'"]')).focus();};row.append(name,type,date,size,star);list.append(row);} $('fileCount').textContent=`${filtered.length} ${t('items')}`;$('sort').textContent=t(ascending?'sortUp':'sortDown');const key={all:'allFiles',starred:'starred',images:'images',documents:'documents',archive:'archive',inspiration:'inspiration'}[view];$('viewTitle').textContent=t(key);$('pathView').textContent=t(key).toLocaleUpperCase();document.querySelectorAll('[data-view]').forEach(b=>{const on=b.dataset.view===view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});}
  function translate(){document.documentElement.lang=lang;document.querySelectorAll('[data-i18n]').forEach(n=>{const key=n.dataset.i18n;if(key==='heading'||key==='heroTitle')multiline(n.id|| (key==='heading'?'heading-placeholder':'hero-title'),t(key));else n.textContent=t(key);});$('search').placeholder=t('search');$('language').textContent=lang==='en'?'VI':'EN';$('language').setAttribute('aria-label',t('switchLang'));$('theme').setAttribute('aria-label',t(document.documentElement.dataset.theme==='dark'?'light':'dark'));updateHeroButton();updateGpuLabels();render();}
  // Make headings addressable without inserting untrusted HTML.
  document.querySelector('h1').id='heading-placeholder';
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;render();}));$('search').addEventListener('input',render);$('sort').addEventListener('click',()=>{ascending=!ascending;render();});$('language').addEventListener('click',()=>{lang=lang==='en'?'vi':'en';translate();});$('theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';translate();});
  document.addEventListener('keydown',e=>{if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable){e.preventDefault();$('search').focus();}});
  const hero=document.querySelector('.hero');
  function updateHeroButton(){const ascii=hero.dataset.art==='ascii';$('heroStyle').textContent=t(ascii?'showImage':'showAscii');$('heroStyle').setAttribute('aria-pressed',String(ascii));}
  if(typeof window.KOVA_HERO_ART==='string'){$('ascii-art').textContent=window.KOVA_HERO_ART;hero.dataset.art='ascii';}
  $('heroStyle').addEventListener('click',()=>{hero.dataset.art=hero.dataset.art==='ascii'?'image':'ascii';updateHeroButton();});
  if(Array.isArray(window.KOVA_REFERENCE_STUDIES))window.KOVA_REFERENCE_STUDIES.slice(0,4).forEach((art,index)=>{$('reference-'+index).textContent=art;});
  // The visual effect is explicitly opt-in; the static artwork always remains.
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let gpuController=null,gpuPending=false,gpuVersion=0,gpuMessage='gpuOff';
  function updateGpuLabels(){ $('gpuToggle').textContent=t(gpuController||gpuPending?'gpuOffButton':'gpuOn');$('gpuToggle').setAttribute('aria-pressed',String(Boolean(gpuController)));$('gpuStatus').textContent=t(gpuMessage); }
  function stopGpu(message='gpuOff'){gpuVersion++;gpuPending=false;gpuController?.stop();gpuController=null;$('gpuCanvas').hidden=true;gpuMessage=message;updateGpuLabels();}
  $('gpuToggle').addEventListener('click',async()=>{
    if(gpuController||gpuPending){stopGpu();return;}
    if(motion.matches){stopGpu('gpuReduced');return;}
    const version=++gpuVersion;gpuPending=true;gpuMessage='gpuLoading';$('gpuCanvas').hidden=false;updateGpuLabels();
    try{
      const controller=await window.KovaWebGPU.create(window).start($('gpuCanvas'),error=>{console.warn('WebGPU effect stopped:',error?.message || 'device error');if(version===gpuVersion)stopGpu('gpuUnavailable');});
      if(version!==gpuVersion){controller.stop();return;}
      gpuPending=false;gpuController=controller;gpuMessage='gpuActive';updateGpuLabels();
    }catch(error){console.warn('WebGPU effect unavailable:',error?.message || 'initialization error');if(version===gpuVersion)stopGpu('gpuUnavailable');}
  });
  motion.addEventListener?.('change',event=>{if(event.matches&&(gpuController||gpuPending))stopGpu('gpuReduced');});
  // Original mathematical studies: no reference images or external assets are loaded.
  const landscape=[],current=[];
  for(let y=0;y<24;y++){
    let a='',b='';
    for(let x=0;x<70;x++){
      // Layered cloud banks and a distant ridge, represented as halftone ink.
      const cloud=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2)-(((y-cy)/ry)**2));
      const clouds=cloud(10,5,11,3.8)+cloud(23,4,8,3)+cloud(53,7,12,4)+cloud(63,5,7,3);
      const ridge=13+2*Math.sin(x/9)+1.1*Math.sin(x/3.8);
      const shade=Math.min(.96,Math.max(.025,.03+clouds*.27+(y>ridge?.38+(y-ridge)*.035:0)));
      const matrix=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
      const threshold=(matrix[y%4][x%4]+.5)/16;
      a+=shade>threshold?'•':' ';
      const dx=(x-35)/19,dy=(y-12)/10, r=Math.hypot(dx,dy);
      const ribbon=Math.abs(dy-0.48*Math.sin(dx*4)-0.12*Math.cos(dx*9));
      const strength=Math.max(0,1-r/1.8)*Math.max(0,1-ribbon*2.3);
      const noise=((x*37+y*23+x*y*3)%29)/29;
      b+=strength>noise*.9?' .:+xX#@'[Math.min(7,Math.floor(strength*8))]:' ';
    }
    landscape.push(a);current.push(b);
  }
  $('study-landscape').textContent=landscape.join('\n');$('study-current').textContent=current.join('\n');
  function renderImage(){
    const mode=$('artMode').value;
    document.querySelector('.studio-preview').dataset.mode=mode;
    if(!sample)return;
    // Downsample the cached small image, not the original file. Preserve the
    // corrected aspect ratio and never enlarge the sample for tall images.
    // The cached sample uses a 0.5 character aspect ratio. Adjust output
    // rows from it, capping both dimensions while retaining the ratio where possible.
    const aspect=Math.max(0.3,Math.min(0.8,Number($('cellAspect').value)/100 || 0.5));
    const rowScale=aspect/0.5;
    const width=Math.max(1,Math.min(sample.width,Number($('columns').value),Math.floor(120*sample.width/(sample.height*rowScale))));
    const height=Math.max(1,Math.min(120,Math.round(sample.height*width/sample.width*rowScale)));
    const pixels=new Uint8ClampedArray(width*height*4);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const sx=Math.min(sample.width-1,Math.floor((x+.5)*sample.width/width));
      const sy=Math.min(sample.height-1,Math.floor((y+.5)*sample.height/height));
      const from=(sy*sample.width+sx)*4, to=(y*width+x)*4;
      pixels.set(sample.pixels.subarray(from,from+4),to);
    }
    $('output').textContent=KovaAscii.render(pixels,width,height,mode,{contrast:Number($('contrast').value)/100,invert:$('invert').checked,background:$('background').value});
    $('copy').disabled=false;$('download').disabled=false;$('clear').disabled=false;
    $('studioStatus').textContent=t('rendered');
  }
  $('artMode').addEventListener('change',renderImage);
  $('background').addEventListener('change',renderImage);
  $('columns').addEventListener('input',()=>{$('columnsValue').value=$('columns').value;renderImage();});
  $('cellAspect').addEventListener('input',()=>{$('cellAspectValue').value=$('cellAspect').value+'%';renderImage();});
  $('contrast').addEventListener('input',()=>{$('contrastValue').value=$('contrast').value+'%';renderImage();});
  $('invert').addEventListener('change',renderImage);
  $('imageInput').addEventListener('change',async event=>{
    const version=++imageVersion,file=event.target.files?.[0];
    sample=null;$('copy').disabled=true;$('download').disabled=true;$('clear').disabled=true;$('output').textContent='';$('studioStatus').textContent='';
    if(!file)return;
    if(file.size>KovaImageGuard.MAX_BYTES||!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){$('studioStatus').textContent=t('imageError');return;}
    let bitmap;
    try{
      const bytes=new Uint8Array(await file.arrayBuffer());
      if(version!==imageVersion)return;
      const dimensions=KovaImageGuard.inspect(bytes,file.type);
      bitmap=await createImageBitmap(file);
      if(version!==imageVersion)return;
      if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>KovaImageGuard.MAX_PIXELS||bitmap.width*bitmap.height!==dimensions.width*dimensions.height)throw Error('image dimensions mismatch');
      // Character cells are approximately twice as tall as they are wide.
      const scale=Math.min(100/bitmap.width,120/(bitmap.height*0.5));
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale*0.5));
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      sample={width:canvas.width,height:canvas.height,pixels:ctx.getImageData(0,0,canvas.width,canvas.height).data};
      renderImage();
    }catch{if(version===imageVersion)$('studioStatus').textContent=t('imageError');}
    finally{bitmap?.close();}
  });
  $('clear').addEventListener('click',()=>{imageVersion++;sample=null;$('imageInput').value='';$('output').textContent='';$('copy').disabled=true;$('download').disabled=true;$('clear').disabled=true;$('studioStatus').textContent='';});
  $('download').addEventListener('click',()=>{if(!sample)return;const url=URL.createObjectURL(new Blob([$('output').textContent+'\n'],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='kova-ascii.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  $('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('output').textContent);$('studioStatus').textContent=t('copied');}catch{$('studioStatus').textContent=t('copyError');}});translate();
})();

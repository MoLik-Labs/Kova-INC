/* Original, opt-in WebGPU character-grid effect. No image pixels are uploaded. */
(function (root) {
  'use strict';
  const shader = `
struct Params { resolution: vec2f, time: f32, pad: f32 };
@group(0) @binding(0) var<uniform> params: Params;
@vertex fn vertex(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {
  var vertices = array<vec2f, 3>(vec2f(-1.0,-1.0), vec2f(3.0,-1.0), vec2f(-1.0,3.0));
  return vec4f(vertices[index], 0.0, 1.0);
}
@fragment fn fragment(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let uv = position.xy / params.resolution;
  let grid = vec2f(76.0, 38.0);
  let cell = floor(uv * grid);
  let p = fract(uv * grid) - vec2f(0.5);
  let phase = params.time * 0.12;
  let wave = sin(cell.x * 0.16 + phase) * 0.09 + cos(cell.x * 0.065 - phase) * 0.08;
  let band = exp(-abs(uv.y - 0.48 - wave) * 10.0);
  let vignette = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.8, 1.0, uv.x));
  let random = fract(sin(dot(cell, vec2f(12.9898,78.233))) * 43758.5453);
  let density = band * vignette * (0.45 + 0.55 * random);
  let dotshape = 1.0 - smoothstep(0.05, 0.17, length(p));
  let cross = max(1.0 - smoothstep(0.03,0.09,abs(p.x)), 1.0 - smoothstep(0.03,0.09,abs(p.y)));
  let glyph = select(dotshape, cross * step(max(abs(p.x),abs(p.y)),0.28), random > 0.72);
  let alpha = clamp(glyph * density * 0.5, 0.0, 0.5);
  return vec4f(vec3f(0.38, 0.83, 1.0) * alpha, alpha);
}`;
  function create(env) {
    async function start(canvas, onError = () => {}) {
      if (!env.isSecureContext || !env.navigator.gpu) throw new Error('unavailable');
      let device,context,buffer;
      try {
        const adapter = await env.navigator.gpu.requestAdapter({powerPreference:'low-power'});
        if (!adapter) throw new Error('unavailable');
        device = await adapter.requestDevice();
        context = canvas.getContext('webgpu');
        if (!context) throw new Error('unavailable');
        const format = env.navigator.gpu.getPreferredCanvasFormat();
        context.configure({device,format,alphaMode:'premultiplied'});
        const module = device.createShaderModule({code:shader});
        const pipeline = await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vertex'},fragment:{module,entryPoint:'fragment',targets:[{format}]},primitive:{topology:'triangle-list'}});
        buffer = device.createBuffer({size:16,usage:env.GPUBufferUsage.UNIFORM | env.GPUBufferUsage.COPY_DST});
        const bind = device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer}}]});
        let stopped=false,frame=0,last=-Infinity,visible=true,observer=null;
        const doc=env.document;
        function shouldRender(){return !stopped && !doc.hidden && visible;}
        function resize(){const ratio=Math.min(env.devicePixelRatio || 1,1.5);const width=Math.max(1,Math.min(1200,Math.round(canvas.clientWidth*ratio)));const height=Math.max(1,Math.min(800,Math.round(canvas.clientHeight*ratio)));if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;}
        function tick(time){
          frame=0;if(!shouldRender())return;
          try {
            if(time-last>=33){last=time;resize();device.queue.writeBuffer(buffer,0,new Float32Array([canvas.width,canvas.height,time/1000,0]));const encoder=device.createCommandEncoder();const pass=encoder.beginRenderPass({colorAttachments:[{view:context.getCurrentTexture().createView(),clearValue:{r:0,g:0,b:0,a:0},loadOp:'clear',storeOp:'store'}]});pass.setPipeline(pipeline);pass.setBindGroup(0,bind);pass.draw(3);pass.end();device.queue.submit([encoder.finish()]);}
            frame=env.requestAnimationFrame(tick);
          } catch(error){stop();onError(new Error('frame: '+(error?.message || 'unknown')));}
        }
        function sync(){if(shouldRender()){if(!frame)frame=env.requestAnimationFrame(tick);}else if(frame){env.cancelAnimationFrame(frame);frame=0;}}
        function stop(){if(stopped)return;stopped=true;if(frame)env.cancelAnimationFrame(frame);frame=0;doc.removeEventListener('visibilitychange',sync);observer?.disconnect();device.removeEventListener?.('uncapturederror',onGpuError);buffer.destroy();context.unconfigure?.();device.destroy();}
        function onGpuError(event){stop();onError(new Error('uncaptured: '+(event.error?.message || 'unknown')));}
        doc.addEventListener('visibilitychange',sync);
        device.addEventListener?.('uncapturederror',onGpuError);
        if(env.IntersectionObserver){visible=false;observer=new env.IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);sync();});observer.observe(canvas);}
        device.lost.then(info=>{if(!stopped){stop();onError(new Error('device lost ('+(info?.reason || 'unknown')+'): '+(info?.message || 'unknown')));}});
        sync();
        return {stop};
      } catch(error) {buffer?.destroy();context?.unconfigure?.();device?.destroy();throw error;}
    }
    return {start};
  }
  root.KovaWebGPU={create};
})(globalThis);

// Isolated, opt-in owner-scoped R2 experiment; not a complete Kova API.
// Do not bind production buckets. Writes are independently gated; shares and
// path-scoped grants are absent.
import {authenticateSession, sessionFromRequest} from './sessions.js';
const encoder = new TextEncoder();
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_UPLOAD_CHUNKS = 65536;
const headers = {'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const json = (status, value) => new Response(JSON.stringify(value), {status, headers:{...headers,'content-type':'application/json; charset=utf-8'}});
const fail = (status, message) => json(status, {error:message});
const segment = s => s && s !== '.' && s !== '..' && !/[\x00-\x1f\x7f\\]/.test(s);
function path(value) {
  if (typeof value !== 'string' || encoder.encode(value).length > 768) return false;
  return value.split('/').every(segment);
}
function validPrefix(value) {
  return typeof value === 'string' && (value === '' || path(value.endsWith('/') ? value.slice(0,-1) : value)) && encoder.encode(value).length <= 768;
}
function one(url, name, fallback) {
  const values=url.searchParams.getAll(name);
  return values.length === 0 ? fallback : values.length === 1 ? values[0] : null;
}
export async function ownerR2Request(request, env) {
  if (env?.KOVA_EXPERIMENTAL_V2 !== 'enabled' || env?.KOVA_EXPERIMENTAL_R2_V2 !== 'enabled') return fail(404,'Not found');
  const url=new URL(request.url), listing=url.pathname==='/v2/r2/objects', object=url.pathname==='/v2/r2/object';
  if (!listing && !object) return fail(404,'Not found');
  const upload=object && request.method === 'PUT';
  if (request.method !== 'GET' && !(object && request.method === 'HEAD') && !upload) return fail(405,'Method not allowed');
  if (upload && env.KOVA_EXPERIMENTAL_R2_WRITES !== 'enabled') return fail(403,'Writes are disabled');
  if (!env.DB || !env.R2) return fail(503,'Experimental backend is not configured');
  const token=sessionFromRequest(request, env);
  if (!token) return fail(401,'Unauthorized');
  let user;
  try { user=await authenticateSession(env.DB,token); } catch { return fail(503,'Experimental backend unavailable'); }
  if (!user) return fail(401,'Unauthorized');
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(user)) return fail(503,'Experimental backend unavailable');
  const root=`kova-users/${user}/`;
  try {
    if (listing) {
      const prefix=one(url,'prefix',''), cursor=one(url,'cursor','');
      if (!validPrefix(prefix) || typeof cursor !== 'string' || cursor.length>4096 || /[\x00-\x1f\x7f]/.test(cursor)) return fail(400,'Invalid request');
      const options={prefix:root+prefix,limit:100}; if (cursor) options.cursor=cursor;
      const result=await env.R2.list(options);
      if (!Array.isArray(result.objects) || (result.truncated && (typeof result.cursor !== 'string' || !result.cursor || result.cursor.length>4096))) throw Error('Invalid listing');
      const objects=result.objects.map(item=>{
        if (typeof item.key !== 'string' || !item.key.startsWith(root+prefix) || !path(item.key.slice(root.length)) || !Number.isSafeInteger(item.size) || item.size<0 || !(item.uploaded instanceof Date) || Number.isNaN(item.uploaded.getTime())) throw Error('Invalid listing');
        return {key:item.key.slice(root.length),size:item.size,uploaded:item.uploaded.toISOString()};
      });
      return json(200,{objects,cursor:result.truncated ? result.cursor : null});
    }
    const key=one(url,'key',null);
    if (!path(key)) return fail(400,'Invalid request');
    if (upload) {
      const lengthText=request.headers.get('content-length');
      if (!lengthText || !/^(0|[1-9][0-9]{0,7})$/.test(lengthText)) return fail(411,'Valid Content-Length required');
      const length=Number(lengthText);
      if (length>MAX_UPLOAD_BYTES) return fail(413,'Upload too large');
      if (!request.body && length!==0) return fail(400,'Invalid body length');
      // Grow a bounded buffer geometrically instead of retaining every stream
      // chunk. An attacker can split a small body into millions of chunks; a
      // chunk array would consume far more memory than Content-Length.
      let total=0, chunks=0, bytes=new Uint8Array(0);
      if (request.body) {
        const reader=request.body.getReader();
        try {
          while (true) {
            const {value,done}=await reader.read(); if (done) break;
            if (++chunks>MAX_UPLOAD_CHUNKS) { await reader.cancel().catch(()=>{}); return fail(413,'Upload is too fragmented'); }
            const next=total+value.byteLength;
            if (next>length || next>MAX_UPLOAD_BYTES) { await reader.cancel().catch(()=>{}); return fail(413,'Upload exceeds declared length or limit'); }
            if (next>bytes.length) {
              const larger=new Uint8Array(Math.min(length,Math.max(next,65536,bytes.length*2)));
              larger.set(bytes); bytes=larger;
            }
            bytes.set(value,total); total=next;
          }
        } finally { reader.releaseLock(); }
      }
      if (total!==length) return fail(400,'Invalid body length');
      // A revoked session or disabled account during upload must not start a
      // write. D1 and R2 are separate services: this does not cancel a write
      // that has already begun after the check.
      let stillActive;
      try { stillActive=await authenticateSession(env.DB,token); } catch { return fail(503,'Experimental backend unavailable'); }
      if (stillActive !== user) return fail(401,'Unauthorized');
      const result=await env.R2.put(root+key,bytes.subarray(0,total),{onlyIf:new Headers({'If-None-Match':'*'})});
      if (!result) return fail(409,'Object already exists');
      if (result.size !== total) throw Error('Invalid storage result');
      return json(201,{key,size:total});
    }
    const found=request.method === 'HEAD' ? await env.R2.head(root+key) : await env.R2.get(root+key);
    if (!found) return fail(404,'Not found');
    if (!Number.isSafeInteger(found.size) || found.size<0 || (request.method === 'GET' && !found.body)) throw Error('Invalid metadata');
    return new Response(request.method === 'HEAD' ? null : found.body, {status:200, headers:{...headers,'content-type':'application/octet-stream','content-disposition':'attachment','content-length':String(found.size)}});
  } catch { return fail(502,'Storage request failed'); }
}

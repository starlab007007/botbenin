import { foldText, matchVerdict } from './waouh-need-domain.ts';
export type EvidencePrice = {price:number;title?:string;source:string;url?:string;city?:string;layer:'unified'|'internal'|'radar'|'web';currency:'XOF';observed_at:string;evidence_kind:'owner_declared'|'source_quoted';source_ref?:string;expires_at?:string|null};
export function freshPriceEvidence(observed:unknown,expires:unknown=null,now=Date.now()):boolean {
 const at=Date.parse(String(observed||''));const end=expires==null?Infinity:Date.parse(String(expires));
 return Number.isFinite(at)&&at<=now&&now-at<=7*86400000&&end>now;
}
export function priceNeedMatches(input:{query:string;brand?:string|null;model?:string|null;city?:string|null},title:unknown,model?:unknown):boolean {
 const need=input.model?[input.brand,input.model].filter(Boolean).join(' '):input.query.replace(/\bbudget\b.*$/i,'').replace(/\bprix\s+(?:max|maximum|plafond)\b.*$/i,'');
 const accessory=/\b(coque|housse|chargeur|cable|adaptateur|miniature|moule|piece|accessoire)s?\b/i;
 if(accessory.test(String(title))&&!accessory.test(need))return false;
 const variant=(text:unknown)=>foldText(String(text).replace(/\+/g,' plus ')).split(' ').filter(w=>['ultra','pro','max','plus','mini','fe'].includes(w)).sort().join(':');
 if(/\b(samsung|galaxy|iphone|pixel|redmi|tecno|infinix|oppo|xiaomi)\b/i.test(need)&&variant(need)!==variant(title))return false;
 return matchVerdict(need,{subject:title,model,city:input.city},{place:input.city}).exact;
}
export function allowedPriceSource(raw:unknown):boolean {
 try{const u=new URL(String(raw));return u.protocol==='https:'&&['jumia.com','jumia.ci','jumia.sn','jumia.com.ng','coinafrique.com','jiji.ci','jiji.ng','jiji.com.gh','afrikrea.com','expat.com','facebook.com'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h));}catch{return false;}
}
export function quotedXofPrices(raw:unknown,explicitXof=false):number[] {
 const text=String(raw||'');const out:number[]=[];
 const amount='(?:\\d{1,3}(?:[ \\u00a0\\u202f.,]\\d{3})+|\\d+(?:[.,]\\d{1,2})?)';
 const currency='(?:XOF|F\\s*CFA|FCFA|CFA)';
 const regex=new RegExp('(?<![a-z0-9])('+amount+')\\s*('+currency+')(?![a-z])','gi');
 for(const m of text.matchAll(regex)){
  if(m[2].toUpperCase()!=='XOF'&&!explicitXof)continue;
  // Grouped thousands are accepted; decimal units are not silently multiplied.
  const token=m[1].replace(/[ \u00a0\u202f]/g,'');
  const grouped=/^\d{1,3}(?:[.,]\d{3})+$/.test(token);
  const n=Number(grouped?token.replace(/[.,]/g,''):token.replace(',','.'));
  if(Number.isFinite(n)&&n>0&&n<=50_000_000)out.push(n);
 }
 return [...new Set(out)];
}
export function selectEvidencePrices(samples:EvidencePrice[],now=Date.now()):EvidencePrice[]{
 const seen=new Set<string>();const unique=samples.filter(s=>{
  if(s.currency!=='XOF'||!Number.isFinite(s.price)||s.price<=0||s.price>50_000_000||!freshPriceEvidence(s.observed_at,s.expires_at,now))return false;
  const key=s.source_ref||s.url||[s.title?.toLowerCase().replace(/\W/g,''),s.city?.toLowerCase(),s.price].join(':');
  if(seen.has(key))return false;seen.add(key);return true;
 });
 // Flagging a sparse sample as a market outlier would invent a reference price.
 if(unique.length<4)return unique;
 const sorted=unique.map(s=>s.price).sort((a,b)=>a-b);
 const q=(p:number)=>{const at=(sorted.length-1)*p,lo=Math.floor(at),hi=Math.ceil(at);return sorted[lo]+(sorted[hi]-sorted[lo])*(at-lo)};const lo=q(.25),hi=q(.75),spread=hi-lo,median=q(.5);
 return unique.filter(s=>spread>0?s.price>=Math.max(0,lo-1.5*spread)&&s.price<=hi+1.5*spread:s.price>=median*.5&&s.price<=median*1.5);
}
export async function evidencePriceCacheKey(input:Record<string,unknown>):Promise<string>{
 const fields=['query','city','category','brand','model','article_id','askedPrice','askedCurrency','fastMode'];
 const data=JSON.stringify(fields.map(k=>[k,input[k]??null]));
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
 return 'price_evidence_v4:'+Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}

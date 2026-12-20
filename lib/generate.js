// PitchMint generation engine: Context.dev scrape -> pitch pack.
// Primary: Context.dev API (CONTEXT_DEV_API_KEY env, server-side only).
// Fallback: direct fetch + text extraction, clearly labelled in output.
const STOP = new Set("the a an and or of to in for on with your you our we is are be this that from at by it as".split(" "));
function clean(s){return (s||"").replace(/\s+/g," ").trim()}
function titleCase(s){return clean(s).replace(/\w\S*/g,t=>t[0].toUpperCase()+t.slice(1).toLowerCase())}
function domainOf(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch{return u}}
function brandOf(u,title){
  const d=domainOf(u).split(".")[0];
  if(title && title.length>2 && title.length<60 && !/home|welcome|index/i.test(title)) return titleCase(title.replace(/[|\-–—].*$/,""));
  return titleCase(d.replace(/[-_]/g," "));
}
async function scrapeContextDev(url){
  const key=process.env.CONTEXT_DEV_API_KEY;
  const headers={"Content-Type":"application/json"};
  if(key) headers.Authorization=`Bearer ${key}`;
  const r=await fetch("https://api.context.dev/v1/web/scrape",{method:"POST",headers,
    body:JSON.stringify({url,formats:{markdown:true},sharedParams:{mainContentOnly:true}})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(j.message||`Context.dev ${r.status}`);
  const md=j.markdown?.data||j.data?.markdown||"";
  if(!md) throw new Error("Context.dev returned no markdown");
  return {markdown:md,source:key?"context.dev (keyed)":"context.dev (keyless)"};
}
async function scrapeDirect(url){
  const r=await fetch(url,{headers:{"User-Agent":"PitchMint/1.0 (+https://pitchmint.vercel.app)"},redirect:"follow"});
  if(!r.ok) throw new Error(`Direct fetch ${r.status}`);
  const html=await r.text();
  const title=(html.match(/<title[^>]*>([^<]+)<\/title>/i)||[])[1]||"";
  const text=html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ")
    .replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&");
  return {markdown:`# ${clean(title)}\n\n${clean(text).slice(0,12000)}`,source:"direct fetch fallback (set CONTEXT_DEV_API_KEY for Context.dev)"};
}
function analyze(url,md){
  const lines=md.split("\n").map(clean).filter(Boolean);
  const h1=(md.match(/^#\s+(.+)$/m)||[])[1]||"";
  const headings=[...md.matchAll(/^#{1,3}\s+(.+)$/gm)].map(m=>clean(m[1])).slice(0,12);
  const words=md.split(/\s+/).filter(Boolean);
  const lower=md.toLowerCase();
  const ctas=["contact","book","call","quote","buy","shop","order","get started","sign up","subscribe","email","phone","tel"].filter(c=>lower.includes(c));
  const prices=[...md.matchAll(/(?:\$|€|£|kr\.?)\s?[\d][\d.,-]*/g)].map(m=>m[0]).slice(0,8);
  const freq={};
  for(const w of lower.replace(/[^a-z\s]/g," ").split(/\s+/)) if(w.length>3&&!STOP.has(w)) freq[w]=(freq[w]||0)+1;
  const keywords=Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,8).map(e=>e[0]);
  return {h1,headings,wordCount:words.length,ctas,prices,keywords,firstLines:lines.slice(0,6)};
}
function buildPack(url,scraped){
  const a=analyze(url,scraped.markdown);
  const brand=brandOf(url,a.h1);
  const domain=domainOf(url);
  const kw=a.keywords.slice(0,3).join(", ")||"your offer";
  const issues=[];
  if(a.wordCount>2500) issues.push({t:"Homepage tries to say everything at once",d:`About ${a.wordCount.toLocaleString()} words compete on one page. Visitors cannot tell what to buy first, so they buy nothing.`});
  if(a.wordCount<120) issues.push({t:"Almost no selling copy above the fold",d:`Only about ${a.wordCount} words of main content. There is no clear promise, proof, or next step for a first-time visitor.`});
  if(!a.ctas.length) issues.push({t:"No visible call to action",d:"No contact, booking, quote, or buy language was found in the main content. Interested visitors have nowhere obvious to go."});
  if(a.headings.length<3) issues.push({t:"Weak page structure for scanning and SEO",d:`Only ${a.headings.length} heading(s) detected. Search engines and busy humans both need a clear hierarchy.`});
  if(a.prices.length>4) issues.push({t:"Prices scattered without a buying path",d:`Prices like ${a.prices.slice(0,3).join(", ")} appear inline with no categories, filters, or checkout story around them.`});
  issues.push({t:"Trust signals are buried",d:"Reviews, guarantees, credentials, and contact details should sit next to the offer, not at the bottom of the page."});
  issues.push({t:"Mobile-first layout is missing",d:"Most first visits are on a phone. The redesign leads with one promise, one proof point, and one tap-to-act button."});
  const opportunities=issues.slice(0,5).map((x,i)=>({n:i+1,...x}));
  while(opportunities.length<5) opportunities.push({n:opportunities.length+1,t:"Add a lead magnet tied to the core offer",d:`A short guide or checklist around ${kw} captures visitors who are not ready to buy today.`});
  const concept={
    heroHeadline:`${brand}, made easy to buy from.`,
    heroSub:`Everything ${brand} does best, in one clear page: ${kw}. No hunting, no clutter, one obvious next step.`,
    primaryCta:a.ctas.includes("book")?"Book now":a.ctas.includes("shop")||a.ctas.includes("buy")?"Shop best sellers":"Get a quote",
    sections:["Hero: one promise + proof + CTA","Best sellers / core services with prices","Why choose us: trust, guarantee, reviews","How it works in 3 steps","FAQ + contact with tap-to-call"],
    palette:["#0B1220 ink","#F5C518 accent","#FFFFFF surface","#E8EDF5 muted"]
  };
  const emails={
    intro:`Subject: I mocked up a new homepage for ${brand}\n\nHi ${brand} team,\n\nI redesign websites for businesses like yours. Instead of sending a generic pitch, I built a quick concept for ${domain}: a cleaner homepage that leads with your strongest offer (${kw}), puts prices and trust signals where buyers look, and ends every section with one clear next step.\n\nHappy to send the before/after and the 5 conversion fixes behind it. Worth a look?\n\n[Your name]`,
    followUp:`Subject: Quick follow-up, ${brand} homepage concept\n\nHi again, just floating this up. The concept keeps your content and brand, it only fixes structure: one promise up top, best sellers with clear prices, proof next to the offer, and a mobile tap-to-act button.\n\nWant me to send the one-page version?\n\n[Your name]`
  };
  return {brand,domain,url,source:scraped.source,generatedAt:new Date().toISOString(),
    analysis:{wordCount:a.wordCount,headings:a.headings,ctasFound:a.ctas,pricesFound:a.prices,keywords:a.keywords},
    opportunities,concept,emails,
    disclaimer:"Sample pitch generated from public homepage content. Verify every claim before sending."};
}
async function generatePitch(url){
  if(!/^https?:\/\//i.test(url)) url="https://"+url;
  new URL(url);
  let scraped;
  try{ scraped=await scrapeContextDev(url); }
  catch(e){ scraped=await scrapeDirect(url); scraped.source+=` (Context.dev: ${e.message})`; }
  return buildPack(url,scraped);
}
module.exports={generatePitch,buildPack};

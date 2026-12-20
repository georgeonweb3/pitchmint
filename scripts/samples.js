const fs=require("fs"),path=require("path");
const {buildPack}=require("../lib/generate");
// Sample inputs grounded in public homepages fetched 2026-12-20. Condensed, not verbatim dumps.
const inputs=[
 {url:"https://www.arngren.net",md:"# ARNGREN\n\nATV drone elbil elsykkel rc helikopter robot. Hundreds of products with inline prices kr. 139,- kr. 99,- kr. 2998,- kr. 398.000,- kr. 59.998,- kr. 399.890,-. Tel Ma-Fr 09-17, SMS, Oslo Norway. Electric ATV, electric Porsche, RC tank, robot arm, fatbike, scooter, helicopter, gadgets, toys, watches, cameras. "+("product price gadget electric vehicle robot toy camera watch scooter bike ".repeat(220))},
 {url:"https://www.paulgraham.com",md:"# Paul Graham\n\nNew essays. Want to start a startup? Get funded by Y Combinator."},
 {url:"https://www.berkshirehathaway.com",md:"# BERKSHIRE HATHAWAY INC.\n\nGEICO free car insurance rate quote. Call 1-888-395-6349 24 hours. Comments about our web page by mail, limited personnel, no direct response."}
];
const packs=inputs.map(x=>buildPack(x.url,{markdown:x.md,source:"sample from public homepage fetched 2026-12-20 (live packs scrape via Context.dev)"}));
fs.writeFileSync(path.join(__dirname,"../public/samples.json"),JSON.stringify(packs,null,2));
packs.forEach(p=>fs.writeFileSync(path.join(__dirname,"../samples",p.domain+".json"),JSON.stringify(p,null,2)));
console.log(packs.map(p=>`${p.brand} ${p.analysis.wordCount}w ${p.opportunities.length} opps`).join("\n"));

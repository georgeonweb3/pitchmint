const {buildPack}=require("../lib/generate");
const p=buildPack("https://example-plumbing.com",{markdown:"# Example Plumbing\n\nEmergency plumbing repairs boiler installation. Call us. Prices $99 $149.",source:"test"});
console.assert(p.opportunities.length===5,"5 opps");
console.assert(p.emails.intro.includes("Example Plumbing"),"email brand");
console.assert(p.concept.primaryCta,"cta");
console.log("OK",p.brand,p.concept.heroHeadline);

const {generatePitch}=require("../lib/generate");
module.exports=async(req,res)=>{
  if(req.method!=="POST") return res.status(405).json({error:"POST only"});
  const url=(req.body&&req.body.url)||"";
  if(!url) return res.status(400).json({error:"url required"});
  try{ res.status(200).json(await generatePitch(url)); }
  catch(e){ res.status(422).json({error:e.message}); }
};

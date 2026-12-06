// ShopLedger AI server: a Cloudflare Worker that keeps your Anthropic API key private.
// Set two settings in Cloudflare: secret ANTHROPIC_API_KEY, and text ALLOWED_ORIGIN (your GitHub Pages address).
export default{async fetch(req,env){
const cors={"Access-Control-Allow-Origin":env.ALLOWED_ORIGIN||"*","Access-Control-Allow-Methods":"POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
if(req.method==="OPTIONS")return new Response(null,{headers:cors});
if(req.method!=="POST")return new Response("ShopLedger AI is running",{headers:cors});
if(env.ALLOWED_ORIGIN&&req.headers.get("Origin")!==env.ALLOWED_ORIGIN)return new Response("Forbidden",{status:403,headers:cors});
let b;try{b=await req.json()}catch(e){return new Response("Bad request",{status:400,headers:cors})}
const content=[...(b.images||[]).slice(0,4).map(i=>({type:"image",source:{type:"base64",media_type:i.t||"image/jpeg",data:i.d}})),{type:"text",text:String(b.prompt||"").slice(0,60000)}];
const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01","content-type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",max_tokens:4000,messages:[{role:"user",content}]})});
const j=await r.json(),h={...cors,"content-type":"application/json"};
if(!r.ok)return new Response(JSON.stringify({error:j}),{status:502,headers:h});
return new Response(JSON.stringify({text:(j.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("")}),{headers:h})}}

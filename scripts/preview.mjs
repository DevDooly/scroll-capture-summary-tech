// Local fixture for viewing the same routes and CSP as the deployed Worker.
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname} from "node:path";
import worker from "../worker.mjs";
const port = Number(process.env.PORT || 4173);
const origin = "http://127.0.0.1:"+port;
const mime={".html":"text/html", ".svg":"image/svg+xml", ".js":"text/javascript", ".css":"text/css"};
const env={ASSETS:{async fetch(req) {
  const path=new URL(req.url).pathname;
  const bytes=await readFile(new URL("../site"+path, import.meta.url));
  return new Response(bytes,{headers:{"content-type":mime[extname(path)]+"; charset=utf-8"}});
}}};
createServer(async (req,res) => {
  try {
    const result=await worker.fetch(new Request(origin+req.url,{method:req.method}),env);
    res.writeHead(result.status,Object.fromEntries(result.headers));
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch {res.writeHead(400);res.end();}
}).listen(port,"127.0.0.1",()=>console.log("Preview at "+origin));

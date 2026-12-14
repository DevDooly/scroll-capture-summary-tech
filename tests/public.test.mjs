import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import {catalog} from "../site/catalog.js";
import worker, {security} from "../worker.mjs";
import {parseLabels, compare} from "../scripts/check-catalog.mjs";

const publicDir=new URL("../site/",import.meta.url);
const files=readdirSync(publicDir);
const origin="https://example.invalid";
const request=(path,method="GET")=>new Request(origin+path,{method});
const assets={ASSETS:{async fetch(req) {
  assert.equal(req.headers.has("cookie"),false);
  const url=new URL(req.url);
  assert.equal(url.search,"");
  assert(files.includes(url.pathname.slice(1)));
  return new Response(url.pathname);
}}};

test("closed asset allowlist, no private endpoints or writes",async()=>{
  for(const path of ["/","/trade","/scalp","/research","/tech","/tech/"]) {
    const res=await worker.fetch(new Request(origin+path+"?ignored=1",{headers:{cookie:"ignored"}}),assets);
    assert.equal(res.status,200);
    assert.equal(await res.text(),"/index.html");
    assert.equal(res.headers.get("content-security-policy"),security["Content-Security-Policy"]);
    assert.equal(res.headers.get("set-cookie"),null);
  }
  for(const file of files) {
    const res=await worker.fetch(request("/"+file),assets);
    assert.equal(await res.text(),"/"+file);
  }
  for(const path of ["/api/tech","/api/trade","/api/items","/api/research","/api/backup","/login","/secret","/assets/file","/wrangler.jsonc","/worker.mjs","/.env"]) {
    assert.equal((await worker.fetch(request(path),{})).status,404);
  }
  for (const method of ["POST","PUT","DELETE","PATCH","OPTIONS"]) {
    for(const path of ["/tech","/trade","/api/tech","/api/trade","/"]) {
      assert.equal((await worker.fetch(request(path,method),{})).status,405);
    }
  }
});

test("no user input, network clients, private locations or stored data in static bundle",()=>{
  const blocked = /https?:\/\/(?!github\.com\/DevDooly\/scroll-capture-summary-tech\b|www\.w3\.org\/2000\/svg)|(?:\bfetch\s*\(|\bXMLHttpRequest\b|\bnew WebSocket\b|\bEventSource\b|sendBeacon|indexedDB|localStorage|sessionStorage|document\.cookie)|\/api\/|\b(?:127|10|192\.168)\.\d+\.\d+|\.pages\.dev|[\w.+-]+@[\w.-]+\.\w+|<form\b|type=["']password|(?:sk-|ghp_)[\w-]{20,}|BEGIN (?:RSA )?PRIVATE KEY/i;
  for(const file of files) {
    assert.match(file,/^[a-z]+[.](?:html|js|css|svg)$/);
    const content=readFileSync(new URL(file,publicDir),"utf8");
    assert.equal(blocked.test(content),false,file+" contains a disallowed reference");
  }
  assert.match(security["Content-Security-Policy"],/connect-src 'none'/);
  assert.match(security["Content-Security-Policy"],/form-action 'none'/);
});

test("the public catalog only has curated descriptions and known links",()=>{
  assert.equal(new Set(catalog.map(r=>r.id)).size,catalog.length);
  assert.ok(catalog.length > 20);
  for(const row of catalog) {
    assert.deepEqual(Object.keys(row).sort(),["group","id","name","role","target"]);
    assert.match(row.id,/^[a-z][a-z0-9-]*$/);
    assert.match(row.target,/^(?:\/(?:trade|scalp|research)?|doc[1-4])$/);
    assert.ok(row.name && row.group && row.role);
  }
});

test("catalog drift, duplicate IDs and schema changes, without evaluating input",()=>{
  const r=parseLabels('throw Error(); [{id:"one", group:"g", name:"Name", secret:"ignored"}, {id:"two", group:"g", name:"Two"}]');
  assert.deepEqual(r.get("one"),{group:"g",name:"Name"});
  assert.deepEqual(compare(r,[{id:"one",name:"Old",group:"g"},{id:"three"}]),{added:1,changed:1,removed:1});
  assert.throws(()=>parseLabels('id:"one", group:"g", name:"A", id:"one", group:"g", name:"B"'));
  assert.throws(()=>parseLabels('id:"one", group:"g", name:"A", id:"missing"'));
  assert.throws(()=>parseLabels(""));
});

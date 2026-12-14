// Compare only public technology labels. Never import or execute the upstream module.
// A non-zero exit signals drift or an unreadable source. No data is published here.
import {execFileSync} from "node:child_process";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {catalog} from "../site/catalog.js";

export function parseLabels(source) {
  const rows = new Map();
  const ids = source.match(/\bid\s*:/g) || [];
  for (const match of source.matchAll(/\bid:\s*"([a-z][a-z0-9-]{0,48})"\s*,\s*group:\s*"([^"\\\r\n]{1,64})"\s*,\s*name:\s*"([^"\\\r\n]{1,140})"/gu)) {
    const [,key,group,name]=match;
    if (rows.has(key)) throw new Error("Duplicate technology key");
    rows.set(key,{group,name});
  }
  if (!rows.size || rows.size !== ids.length || rows.size > 500) throw new Error("Catalog shape changed");
  return rows;
}

export function compare(rows, published=catalog) {
  const prior=new Map(published.map(row=>[row.id,row]));
  let added=0,changed=0,removed=0;
  for (const [id,next] of rows) {
    const entry=prior.get(id);
    if (!entry) added++;
    else if (entry.name!==next.name || entry.group!==next.group) changed++;
  }
  for (const id of prior.keys()) if (!rows.has(id)) removed++;
  return {added,changed,removed};
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  if (process.argv.length!==3) throw new Error("Usage: node scripts/check-catalog.mjs <source checkout>");
  const source=execFileSync("git",["-C",resolve(process.argv[2]),"show","refs/remotes/origin/main:lib/tech-catalog.js"],
    {encoding:"utf8",maxBuffer:256*1024,stdio:["ignore","pipe","ignore"],windowsHide:true});
  const result=compare(parseLabels(source));
  console.log(JSON.stringify(result));
  process.exitCode=Object.values(result).some(Boolean) ? 2 : 0;
}

import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const root=new URL("../",import.meta.url);
const boot=await readFile(new URL("js/theme-init.js",root),"utf8");
for(const [stored,system,expected] of [[null,true,"dark"],[null,false,"light"],['{"theme":"light"}',true,"light"],['{"theme":"dark"}',false,"dark"],['{"theme":"invalid"}',true,"dark"],['not-json',false,"light"]]){
  const documentElement={dataset:{}};
  const meta={setAttribute(k,v){this[k]=v;}};
  vm.runInNewContext(boot,{localStorage:{getItem:()=>stored},window:{matchMedia:()=>({matches:system})},document:{documentElement,querySelector:()=>meta}});
  assert.equal(documentElement.dataset.theme,expected);
  assert.equal(meta.content,expected==="dark"?"#11151b":"#f8fafc");
}
const html=await readFile(new URL("index.html",root),"utf8");
assert.ok(html.indexOf("theme-init.js")<html.indexOf("css/style.css"));
for(const mode of ["system","light","dark"])assert.ok(html.includes('name="theme" value="'+mode+'"'));
assert.ok(html.includes('id="theme-toggle"')&&html.includes("css/theme.css"));
console.log("PASS: theme first paint, stored preference and system fallback");

/* DOM/canvas stub test, not actual browser or layout verification. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},ctx=new Proxy({},{get:(o,k)=>o[k]||noop});
class Element{
 constructor(id='',value='',checked=false){Object.assign(this,{id,value,checked,hidden:false,width:800,height:350,children:[],dataset:{},style:{},classList:{toggle:noop}});this._html=''}
 set innerHTML(s){this._html=s;this.children=[];if(s.includes('<input'))for(const m of s.matchAll(/<input[^>]*>/g)){let el=new Element(m[0].match(/id="([^"]+)"/)?.[1]||'',m[0].match(/value="([^"]+)"/)?.[1]||'',m[0].includes('checked'));this.children.push(el);if(el.id)els[el.id]=el}if(this.id==='modes')for(const m of s.matchAll(/data-mode="([^"]+)"/g)){let el=new Element();el.dataset.mode=m[1];this.children.push(el)}}
 get innerHTML(){return this._html}
 querySelector(s){return this.children[0]}
 querySelectorAll(s){return s==='button'?this.children.filter(x=>x.dataset.mode):s==='input'?this.children:[]}
 append(x){this.children.push(x)}
 setAttribute(){} getContext(){return ctx} click(){this.onclick?.()}
}
const html=fs.readFileSync('index.html','utf8'),els={};for(const m of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g)){let [tag,id]=[m[1],m[2]],v=m[0].match(/\bvalue="([^"]+)"/)?.[1]||'';if(tag==='select'){let rest=html.slice(m.index+m[0].length);v=rest.match(/<option(?: value="([^"]+)")?>([^<]+)/)?.[1]||''}els[id]=new Element(id,v,m[0].includes('checked'))}
const doc={getElementById:id=>els[id],createElement:()=>new Element(),querySelectorAll:()=>els.modes.children};
const sandbox={Nuclear:require('./model.js'),document:doc,URL:{createObjectURL:()=>'',revokeObjectURL:noop},Blob:class{},setTimeout:noop,performance:{now:()=>0},requestAnimationFrame:fn=>fn(3000),console};vm.createContext(sandbox);vm.runInContext(fs.readFileSync('app.js','utf8'),sandbox);
for(const mode of ['gm','decay','stats','beta','distance']){
 els.modes.children.find(e=>e.dataset.mode===mode).click();
 els.background.click();assert.equal(els.rowCount.textContent,(mode==='stats'?100:10)+' observations');
 els.sweep.click();assert.notEqual(els.rowCount.textContent,(mode==='stats'?100:10)+' observations');
 els.fit.click();assert(!els.result.innerHTML.includes('Collect observations'));
 els.blind.checked=true;els.blind.onchange();assert(els.modelSettings.hidden);els.blind.checked=false;els.blind.onchange();
 els.run.click();assert.equal(els.runState.textContent,'Gate complete');
 els.csv.click();els.report.click();els.clear.click();assert.equal(els.rowCount.textContent,'0 observations');els.reset.click();assert.equal(els.runState.textContent,'Ready');
 console.log(mode,'runtime checks passed');
}
console.log('All five experiment controls pass DOM-stub checks.');

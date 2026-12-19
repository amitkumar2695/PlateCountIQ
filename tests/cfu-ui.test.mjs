import {readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const dir=resolve(process.argv[2]||'.');
const script=readFileSync(resolve(dir,'cfu-ui.js'),'utf8');
class Target{
 constructor(id=''){this.id=id;this.listeners={};this.hidden=id==='cfu-feedback-popup';this.checked=false;this.value='';this.open=false;this.href='';}
 addEventListener(n,f){(this.listeners[n]??=[]).push(f)}
 emit(n,obj={}){for(const f of this.listeners[n]??[])f(obj)}
 querySelectorAll(){return []}
 getAttribute(n){return this[n]}
 showModal(){this.open=true}
 close(){this.open=false}
 scrollIntoView(){this.scrolled=true}
}
function harness(persist={}){
 const doc=new Target();doc.querySelectorAll=()=>[];const window=new Target();const els=new Map();const get=id=>{if(!els.has(id))els.set(id,new Target(id));return els.get(id)};doc.getElementById=get;
 get('cfu-feedback-open').href='https://github.com/amitkumar2695/PlateCountIQ/issues/new';
 vm.runInNewContext(script,{document:doc,window,location:{pathname:"/PlateCountIQ/"},localStorage:{getItem:k=>persist[k],setItem:(k,v)=>persist[k]=v},URLSearchParams,encodeURIComponent,setTimeout:f=>{f();return 1},clearTimeout:()=>{}});
 return {get,window,doc,persist};
}
for(const format of ['PNG','Excel','PDF'])test('post-export prompt for '+format,()=>{
 const {get,window}=harness();window.emit('cfucounter:export',{detail:format});assert.equal(get('cfu-feedback-popup').hidden,false);assert.match(get('cfu-feedback-message').textContent,new RegExp(format));
 assert.match(decodeURIComponent(get('cfu-feedback-open').href),new RegExp(format));get('cfu-rating').value='Easy';get('cfu-rating').emit('change');assert.match(get('cfu-feedback-open').href,/Easy/);get('cfu-later').emit('click');assert.equal(get('cfu-feedback-popup').hidden,true);
});
test('dismiss and opt-out persist and may be reversed',()=>{
 let {get,window,persist}=harness();window.emit('cfucounter:export',{detail:'PNG'});get('cfu-no-more').checked=true;get('cfu-no-more').emit('change');assert.equal(get('cfu-feedback-popup').hidden,true);({get,window}=harness(persist));window.emit('cfucounter:export',{detail:'Excel'});assert.equal(get('cfu-feedback-popup').hidden,true);get('cfu-feedback-enabled').checked=true;get('cfu-feedback-enabled').emit('change');window.emit('cfucounter:export',{detail:'PDF'});assert.equal(get('cfu-feedback-popup').hidden,false);
});
test('unrecognized format ignored and about opens',()=>{let {get,window}=harness();window.emit('cfucounter:export',{detail:'backup'});assert.equal(get('cfu-feedback-popup').hidden,true);window.emit('cfucounter:about',{detail:'privacy'});assert.equal(get('cfu-about').open,true);assert.equal(get('cfu-privacy').scrolled,true);});
test('compiled report hooks, privacy and offline pre-cache contract',()=>{
 const bundle=readFileSync(resolve(dir,'assets',readdirSync(resolve(dir,'assets')).find(f=>/^index-.*\.js$/.test(f))),'utf8');
 for(const format of ['PNG','Excel','PDF'])assert.ok(bundle.includes('detail:`'+format+'`'));
 assert.equal((bundle.match(/cfucounter:export/g)||[]).length,3);assert.ok(bundle.includes('indexedDB.open(`plate-review-03`,3)'));
 const html=readFileSync(resolve(dir,'index.html'),'utf8');assert.ok(html.includes('Privacy Policy'));assert.ok(html.includes('Terms of Use'));assert.ok(html.includes('Intended Use'));assert.ok(html.includes('Software Licensing'));assert.ok(!/donat|support CFUCounter|cfu-support/i.test(html));assert.ok(!bundle.includes('cfucounter:support'));assert.ok(html.includes('connect-src \'self\''));
 const sw=readFileSync(resolve(dir,'sw.js'),'utf8');let paths=JSON.parse(sw.match(/,files=(\[.*?\])\.map/)[1]);const manifest=JSON.parse(readFileSync(resolve(dir,'manifest.webmanifest'),'utf8'));assert.equal(manifest.name,'PlateCountIQ');assert.equal(manifest.short_name,'PlateCountIQ');assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');for(const p of paths){assert.ok(!p.startsWith('/'));assert.ok(readFileSync(resolve(dir,p)).length>0)}assert.ok(!bundle.includes('/ColonyCounter/'));assert.ok(html.includes('PlateCountIQ')); assert.ok(paths.some(p=>p.endsWith('cfu-ui.js')));assert.ok(paths.some(p=>p.endsWith('cfu-ui.css')));
});

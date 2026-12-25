const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const {webcrypto}=require('node:crypto');
const source=fs.readFileSync('tests/fixtures/checkout/app.js','utf8');
const memory=new Map();
function setup(file){
  const html=fs.readFileSync(file,'utf8');let events=0;
  function el(){return {children:[],textContent:'',handlers:{},append(...a){this.children.push(...a);},replaceChildren(){this.children=[];},addEventListener(k,v){this.handlers[k]=v;},showModal(){this.open=true;},close(){this.open=false;},scrollIntoView(){events++;}};}
  const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>['#'+m[1],el()]));
  const buttons=[...html.matchAll(/data-plan="([^"]+)"/g)].map(m=>Object.assign(el(),{dataset:{plan:m[1]}}));
  const document={querySelector(k){assert.ok(elements[k],k);return elements[k];},querySelectorAll(k){assert.equal(k,'[data-plan]');return buttons;},createElement:el};
  vm.runInNewContext(source,{document,crypto:webcrypto,localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}});
  return {elements,buttons,scrolled:()=>events};
}
for(const [file,outcomes] of [['tests/fixtures/checkout/production.html',['Paid (demo)','Pending (demo)','Not paid (demo)']],['tests/fixtures/checkout/podcast.html',['Paid (demo)','Paid (demo)','Paid (demo)','Pending (demo)','Not paid (demo)']]]){
 const doc=setup(file);assert.equal(doc.buttons.length,outcomes.length);
 for(const [i,b] of doc.buttons.entries()){
  b.handlers.click();assert.ok(doc.elements['#checkout'].open);assert.ok(doc.elements['#summary'].textContent);
  doc.elements['#outcome'].value=outcomes[i];doc.elements['#checkoutForm'].handlers.submit({preventDefault(){}});
  assert.equal(doc.elements['#checkout'].open,false);
  assert.ok(doc.elements['#orders'].children[0].children[1].textContent.includes(outcomes[i]));
 }
 assert.equal(doc.scrolled(),outcomes.length);
}
const history=setup('tests/fixtures/checkout/podcast.html').elements['#orders'].children;assert.equal(history.length,8);
assert.equal(history.find(card=>card.children[0].textContent.includes('Episode Pilot')).children.length,2);
assert.equal(history.find(card=>card.children[0].textContent.includes('Weekly Post-Production')).children.length,3);
const doc=setup('tests/fixtures/checkout/production.html');doc.elements['#reset'].handlers.click();assert.ok(doc.elements['#reset'].hidden);assert.match(doc.elements['#orders'].children[0].textContent,/No test orders/);
console.log('Passed: 8 packages, success/pending/failure, local portal reload, and reset.');

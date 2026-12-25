const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
for (const [page,packages] of [['index',0],['production',3],['podcast',5]]) {
  test(page+' accepts inquiries without checkout',()=>{
    const html=fs.readFileSync(page+'.html','utf8');
    assert.match(html,/href="#contact">Contact/);
    assert.match(html,/id="contact"/);
    assert.match(html,/href="mailto:keyframestudio27@gmail\.com\?subject=/);
    assert.equal((html.match(/class="inquiry"/g)||[]).length,packages);
    assert.doesNotMatch(html,/data-plan=|app\.js|id="checkout"|id="orders"|noindex|Private review copy|Client portal|\bdemo\b|\(demo\)|Preview membership/i);
    const ids=new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
    for(const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(m[1]),m[1]);
  });
}

// Content, SEO, accessibility and honesty checks for the static site at the repository root.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const SITE='https://nategoit.github.io/Keyframe';
const EMAIL='keyframestudio27@gmail.com';
const read=f=>fs.readFileSync(f,'utf8');
const pages={index:'/',podcast:'/podcast.html',production:'/production.html'};
const text=html=>html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ');
const siteFiles=()=>{
  const files=['index.html','podcast.html','production.html','style.css','site.js','home.js','robots.txt','sitemap.xml','keyframe-icon.svg','keyframe-mark.svg','sound.svg','space.svg'];
  for(const f of fs.readdirSync('media')) files.push(path.join('media',f));
  return files;
};
const localTarget=href=>{
  const clean=href.replace(/^\.\//,'').split('#')[0];
  return clean===''?'.':clean;
};

test('no stale BEBA Visuals branding anywhere in the deployable site',()=>{
  for(const f of siteFiles()){
    if(!/\.(html|css|js|svg|xml|txt|vtt)$/.test(f))continue;
    assert.doesNotMatch(read(f),/beba/i,f);
  }
});

for(const [page,route] of Object.entries(pages)){
  test(page+' has unique SEO and sharing metadata',()=>{
    const html=read(page+'.html');
    assert.match(html,/<html lang="en">/);
    assert.match(html,/<title>[^<]*Keyframe Studio[^<]*<\/title>/);
    assert.match(html,/<meta name="description" content="[^"]{60,}">/);
    assert.ok(html.includes('<link rel="canonical" href="'+SITE+route+'">'),'canonical');
    assert.ok(html.includes('<meta property="og:url" content="'+SITE+route+'">'),'og:url');
    assert.ok(html.includes('<meta property="og:image" content="'+SITE+'/og-image.png">'),'og:image');
    assert.ok(html.includes('<meta name="twitter:image" content="'+SITE+'/og-image.png">'),'twitter:image');
    for(const p of ['og:title','og:description','og:image','og:type'])assert.match(html,new RegExp('property="'+p+'" content="[^"]+"'),p);
    assert.match(html,/name="twitter:card" content="summary_large_image"/);
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'exactly one h1');
    assert.match(html,/class="skip" href="#main"/);
    assert.doesNotMatch(html,/chatgpt\.site/);
  });
  test(page+' links, assets and inquiry routes resolve',()=>{
    const html=read(page+'.html');
    assert.doesNotMatch(html,/<form/i,'no static form that could drop messages');
    for(const m of html.matchAll(/(?:href|src|poster)="([^"#:]+)(?:#[^"]*)?"/g)){
      assert.doesNotMatch(m[1],/^\//,'root-relative path '+m[1]);
      assert.ok(fs.existsSync(localTarget(m[1])),m[1]);
    }
    for(const m of html.matchAll(/href="mailto:([^"?]+)/g)) assert.equal(m[1],EMAIL);
    assert.match(html,new RegExp('data-copy="'+EMAIL+'"'),'copyable email button');
    assert.match(html,/role="status" aria-live="polite"/,'accessible copy confirmation');
    assert.doesNotMatch(html,/unlimited|autoplay(?!=1)|guarantee/i);
    assert.match(html,/href="\.\/"/);
    assert.match(html,/href="\.\/podcast\.html"/);
    assert.match(html,/href="\.\/production\.html"/);
  });
}

test('home separates the two services and keeps the keyboard timeline',()=>{
  const html=read('index.html'),t=text(html);
  assert.match(t,/Priced in USD/);assert.match(t,/Priced in ETB/);
  assert.match(html,/href="\.\/podcast\.html#pilot"/);assert.match(html,/href="\.\/production\.html#plans"/);
  for(const id of ['scrub','stage','step-title','step-copy','step-link','process'])assert.match(html,new RegExp('id="'+id+'"'));
  assert.match(html,/data-service="local"/);assert.match(html,/data-service="remote"/);
  assert.match(html,/7PD_lHwv7UU/);assert.match(html,/Bllj67UtjWQ/);
});

test('podcast page: Dejaf long-form proof and captioned samples sit above the packages',()=>{
  const html=read('podcast.html'),t=text(html);
  assert.ok(html.includes('https://youtu.be/7PD_lHwv7UU?si=TmZ1OOgMZOVIEZEY'));
  assert.ok(html.includes('https://youtu.be/Bllj67UtjWQ?si=k7u8rfy43KAV7qt9'));
  assert.match(t,/Rophnan/);assert.match(t,/Alemayehu Wase/);
  const plans=html.indexOf('id="plans"');
  assert.ok(html.indexOf('7PD_lHwv7UU')<plans&&html.indexOf('<video')<plans,'proof before packages');
  const videos=[...html.matchAll(/<video([^>]*)>([\s\S]*?)<\/video>/g)];
  assert.equal(videos.length,2);
  for(const [,attrs,inner] of videos){
    assert.match(attrs,/ controls/);assert.match(attrs,/preload="none"/);assert.match(attrs,/poster="\.\/media\/[a-z-]+\.jpg"/);
    assert.doesNotMatch(attrs,/autoplay/);assert.match(attrs,/width="\d+" height="\d+"/);
    const vtt=inner.match(/<track kind="captions"[^>]*src="(\.\/media\/[a-z-]+\.vtt)"/);assert.ok(vtt,'captions track');
    assert.match(read(localTarget(vtt[1])),/^WEBVTT/);
  }
  assert.match(t,/Amharic audio with English captions/);assert.match(t,/editing demonstrations, not testimonials/);
});

test('podcast pricing is exact, in USD, with the paid pilot as the entry point',()=>{
  const t=text(read('podcast.html'));
  for(const s of ['Episode Pilot','$250','per episode','Weekly Post-Production','$900','20 clips','$350','60 clips','$850','120 clips','$1,500','per 30 days'])assert.ok(t.includes(s),s);
  assert.doesNotMatch(t,/ETB|birr/i);
  assert.match(t,/Nothing renews automatically/);
  assert.match(read('podcast.html'),/id="pilot"/);
  assert.match(read('podcast.html'),/<pre id="pilot-template">/);
  assert.ok((read('podcast.html').match(/<details>/g)||[]).length>=4,'short FAQ');
});

test('production page is real estate only, priced in ETB, with labelled illustration',()=>{
  const html=read('production.html'),t=text(html);
  for(const s of ['Property Photos','ETB 7,500','Cinematic Walkthrough','ETB 15,000','Listing Launch','ETB 25,000','quoted separately'])assert.ok(t.includes(s),s);
  assert.doesNotMatch(t,/\$\d|USD/);
  assert.doesNotMatch(t,/wedding|catering|event|commercial shoot/i);
  for(const who of ['agents','brokers','developers','property companies'])assert.match(t,new RegExp(who,'i'));
  assert.match(html,/src="\.\/space\.svg"[^>]*>\s*<figcaption class="art-label">Illustration/);
  assert.doesNotMatch(html,/<video|youtu/,'no fake property portfolio');
});

test('sitemap and robots point at the canonical site',()=>{
  const sm=read('sitemap.xml');
  for(const r of Object.values(pages))assert.ok(sm.includes('<loc>'+SITE+r+'</loc>'),r);
  assert.match(read('robots.txt'),new RegExp('Sitemap: '+SITE.replace(/\./g,'\\.')+'/sitemap\\.xml'));
  assert.ok(fs.existsSync('og-image.png'));
  assert.ok(fs.existsSync('.nojekyll'));
  assert.doesNotMatch(sm,/chatgpt\.site/);
  assert.doesNotMatch(read('robots.txt'),/chatgpt\.site/);
});

test('shared CSS respects reduced motion and shows focus',()=>{
  const css=read('style.css');
  assert.match(css,/:focus-visible\{outline:3px solid/);
  assert.match(css,/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*\.reveal\{animation/);
  assert.doesNotMatch(css.replace(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*?\n\}\n/,''),/animation:rise/);
});

test('home.js uses GitHub Pages relative routes and keeps the plans redirect',()=>{
  const js=read('home.js');
  assert.match(js,/href:'\.\/production\.html'/);
  assert.match(js,/href:'\.\/podcast\.html'/);
  assert.match(js,/location\.replace\('\.\/production\.html'\+legacy\[location\.hash\]\)/);
  assert.match(js,/'#plans':'#plans'/);
  assert.doesNotMatch(js,/location\.replace\('\//);
});

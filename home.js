const scenes={
local:{href:'./production.html',label:'Explore Addis real estate',steps:[['Plan','Plan the shoot','Tell us about your property, its location and the listing assets you need.'],['Shoot','Capture the details','We photograph and film the property in Addis Ababa, from walkthroughs to vertical listing reels.'],['Deliver','Get cuts ready to share','Review the edit, then get the agreed versions for listings and social.']]},
remote:{href:'./podcast.html',label:'Explore podcast editing',steps:[['Upload','Share your recording','Send your original camera and audio files and tell us who you want to reach.'],['Edit','Shape the episode and clips','We cut the full episode and pull standalone moments for captioned vertical clips.'],['Approve','Review before anything goes out','Give feedback on the cut. We deliver the agreed files for you to publish.']]}
};
const scrub=document.querySelector('#scrub'), serviceButtons=[...document.querySelectorAll('[data-service]')], ticks=[...document.querySelectorAll('[data-step]')], panel=document.querySelector('.timeline'), copy=document.querySelector('.timeline-copy'), title=document.querySelector('#step-title'), detail=document.querySelector('#step-copy'), stage=document.querySelector('#stage'), link=document.querySelector('#step-link');
let service='local',last='';
function draw(){
 const n=Number(scrub.value), group=scenes[service], [,heading,detailText]=group.steps[n-1];
 if(last===service+n)return;
 last=service+n;
 panel.classList.toggle('remote-mode',service==='remote');
 serviceButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.service===service)));
 ticks.forEach((btn,i)=>{btn.textContent=group.steps[i][0];btn.setAttribute('aria-pressed',String(i+1===n));});
 stage.textContent=n+' / 3';scrub.setAttribute('aria-valuetext',n+' of 3: '+heading);
 title.textContent=heading;detail.textContent=detailText;link.href=group.href;link.textContent=group.label;
 copy.classList.remove('changed');void copy.offsetWidth;copy.classList.add('changed');
}
serviceButtons.forEach(btn=>btn.addEventListener('click',()=>{if(service===btn.dataset.service)return;service=btn.dataset.service;scrub.value='1';draw();}));
ticks.forEach(btn=>btn.addEventListener('click',()=>{scrub.value=btn.dataset.step;draw();}));
scrub.addEventListener('input',draw);
draw();
addEventListener('pageshow',()=>requestAnimationFrame(draw));
const legacy={'#work':'#work','#plans':'#plans','#portal':'#contact'};
if(Object.hasOwn(legacy,location.hash)) location.replace('./production.html'+legacy[location.hash]);

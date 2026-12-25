// Keyframe Studio: shared progressive enhancements (copy-to-clipboard, click-to-load YouTube).
(function(){
  'use strict';
  function fallbackCopy(text){
    var ta=document.createElement('textarea');
    ta.value=text;ta.setAttribute('readonly','');
    ta.style.position='fixed';ta.style.top='0';ta.style.left='0';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();
    var ok=false;try{ok=document.execCommand('copy');}catch(e){ok=false;}
    document.body.removeChild(ta);return ok;
  }
  function copyText(text){
    if(navigator.clipboard&&window.isSecureContext){
      return navigator.clipboard.writeText(text).then(function(){return true;},function(){return fallbackCopy(text);});
    }
    return Promise.resolve(fallbackCopy(text));
  }
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    var source=btn.getAttribute('data-copy');
    var status=document.getElementById(btn.getAttribute('data-status'));
    var label=btn.textContent;var timer;
    btn.hidden=false;
    btn.addEventListener('click',function(){
      var isRef=source.charAt(0)==='#';
      var text=isRef?(document.querySelector(source)||{}).textContent||'':source;
      copyText(text).then(function(ok){
        if(status) status.textContent=ok?(isRef?'Template copied to your clipboard.':'Email address copied: '+text):'Copy didn’t work here. Select the text and copy it manually.';
        if(ok){btn.textContent='Copied ✓';clearTimeout(timer);timer=setTimeout(function(){btn.textContent=label;},2200);}
      });
    });
  });
  document.querySelectorAll('.yt[data-yt]').forEach(function(box){
    var link=box.querySelector('.yt-link');if(!link)return;
    link.addEventListener('click',function(ev){
      if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button===1)return;
      ev.preventDefault();
      var f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(box.getAttribute('data-yt'))+'?autoplay=1&rel=0';
      f.title=box.getAttribute('data-title')||'YouTube video player';
      f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.referrerPolicy='strict-origin-when-cross-origin';
      f.allowFullscreen=true;
      box.replaceChildren(f);f.focus();
    });
  });
})();

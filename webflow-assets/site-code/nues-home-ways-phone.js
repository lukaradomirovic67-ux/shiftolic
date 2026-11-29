(function(){var s=document.createElement('style');s.textContent='@media (max-width:767px){.home-ways_panel .arrow-link_icon{border-color:rgba(255,255,255,.5);color:#fff}.home-ways_panel [data-ways-in],.home-ways_panel .ways-line-in{opacity:1!important;transform:none!important;filter:none!important;transition:none!important}.home-ways_panel[data-active="false"]{transition:visibility 0s linear 1.1s!important}.home-ways_panel{transform-origin:50% 50%}}';document.head.appendChild(s);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var mq=matchMedia('(max-width:767px)');
function init(){var root=document.querySelector('[data-ways]');if(!root||!root.animate)return;var ps=[].slice.call(root.querySelectorAll('.home-ways_panel')),card=root.querySelector('.home-ways_card'),prev=null;
function on(){var c=null;ps.forEach(function(p){if(p.getAttribute('data-active')==='true')c=p});return c}
function stop(p){if(p){(p._wa||[]).forEach(function(a){a.cancel()});p._wa=[]}}
prev=on();new MutationObserver(function(){var cur=on();if(!cur||cur===prev)return;var old=prev;prev=cur;stop(cur);stop(old);if(!mq.matches||!card)return;
var w=card.offsetWidth,h=card.offsetHeight,out='translate('+(w*1.04)+'px,'+(-h*.06)+'px) rotate(8deg)',back='translate('+(-w*.0534)+'px,'+(-h*.0243)+'px) rotate(-2.95deg) scale(.946,.982)';
cur._wa.push(cur.animate([{transform:out,opacity:0},{transform:out,opacity:0,offset:.45},{transform:out,opacity:1,offset:.45,easing:'cubic-bezier(.55,0,.15,1)'},{transform:'none',opacity:1}],{duration:1100}));
if(old)old._wa.push(old.animate([{transform:'none',opacity:1,easing:'cubic-bezier(.22,1,.36,1)'},{transform:back,opacity:1,offset:.55},{transform:back,opacity:0}],{duration:600,delay:150,fill:'forwards'}))}).observe(root,{subtree:true,attributes:true,attributeFilter:['data-active']})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()})();

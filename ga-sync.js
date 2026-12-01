(function(){try{
var KEYS=['quranLastPos','quranReadStreak','quranChapterCounts114'],TS='gaSyncTs',LS=window.localStorage;
var HOSTS={'godalone.in':1,'quran.godalone.in':1,'kadavulmattum.org':1,'ekkhuda.org':1};
function norm(h){return String(h).replace(/^www\./,'')}
function valid(k,v){try{var j=JSON.parse(v);
if(k==='quranLastPos')return !!(j&&j.s>=1&&j.s<=114&&j.a>=0&&j.a<=300);
if(k==='quranReadStreak')return !!(j&&typeof j.count==='number'&&typeof j.last==='string'&&j.last.length<14);
if(k==='quranChapterCounts114')return Array.isArray(j)&&j.length===114;}catch(e){}return false}
function enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function dec(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return JSON.parse(decodeURIComponent(escape(atob(s))))}
function bundle(){var k={};KEYS.forEach(function(n){var v=LS.getItem(n);if(v!==null&&valid(n,v))k[n]=v});return {ts:+LS.getItem(TS)||0,k:k}}
var os=Storage.prototype.setItem;
if(location.hash.indexOf('#gp=')===0){try{var inc=dec(location.hash.slice(4));
if(inc&&inc.k&&typeof inc.ts==='number'&&inc.ts<=Date.now()+86400000){var loc=+LS.getItem(TS)||0;
if(inc.ts>loc||!LS.getItem('quranLastPos')){KEYS.forEach(function(n){if(typeof inc.k[n]==='string'&&valid(n,inc.k[n]))os.call(LS,n,inc.k[n])});os.call(LS,TS,String(inc.ts))}}}catch(e){}
try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
if(/[?&]continue=1/.test(location.search)&&/^\/quran\/?$/.test(location.pathname)){try{var p=JSON.parse(LS.getItem('quranLastPos'));if(p&&p.s>=1&&p.s<=114&&p.a>=1){history.replaceState(null,'','/quran/#/'+p.s+'/'+p.a)}}catch(e){}}
if(!LS.getItem(TS)&&LS.getItem('quranLastPos')){os.call(LS,TS,String(Date.now()))}
Storage.prototype.setItem=function(k,v){os.call(this,k,v);try{if(this===LS&&KEYS.indexOf(k)>-1)os.call(this,TS,String(Date.now()))}catch(e){}};
function tag(e){try{var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;var u=new URL(a.href,location.href);var uh=norm(u.hostname);
if(!HOSTS[uh]||uh===norm(location.hostname))return;if(u.hash&&u.hash.length>1&&u.hash.indexOf('#gp=')!==0)return;
var b=bundle();if(!b.k.quranLastPos)return;u.hash='gp='+enc(b);a.href=u.href}catch(x){}}
['mousedown','touchstart','keydown','contextmenu'].forEach(function(ev){document.addEventListener(ev,tag,true)});
}catch(e){}})();

(function(){try{document.addEventListener('DOMContentLoaded',function(){var r=document.getElementById('root');if(!r||document.querySelector('.ga-skip'))return;var st=document.createElement('style');st.textContent='.ga-skip{position:absolute;left:10px;top:-80px;z-index:100000;background:#E5B94E;color:#10193A;padding:12px 18px;border-radius:10px;font-weight:700;font-size:15px;text-decoration:none}.ga-skip:focus{top:10px;outline:3px solid #10193A}';document.head.appendChild(st);var a=document.createElement('a');a.className='ga-skip';a.href='#root';a.textContent='Skip to main content';document.body.insertBefore(a,document.body.firstChild);r.setAttribute('tabindex','-1')})}catch(e){}})();

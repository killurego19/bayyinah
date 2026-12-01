/* offline-audio.js v1 (22 Nov 2026): friendly message when audio is pressed while offline.
   Does not change app.js. Hooks HTMLMediaElement.play and audio error events. */
(function(){
  if(window.__offlineAudio)return;window.__offlineAudio=1;
  var LINES=["You are offline. Reading works, but audio needs internet.", "\u0b87\u0ba3\u0bc8\u0baf\u0bae\u0bcd \u0b87\u0bb2\u0bcd\u0bb2\u0bc8. \u0bb5\u0bbe\u0b9a\u0bbf\u0b95\u0bcd\u0b95\u0bb2\u0bbe\u0bae\u0bcd; \u0b92\u0bb2\u0bbf\u0b95\u0bcd\u0b95\u0bc1 \u0b87\u0ba3\u0bc8\u0baf\u0bae\u0bcd \u0ba4\u0bc7\u0bb5\u0bc8.", "\u0907\u0902\u091f\u0930\u0928\u0947\u091f \u0928\u0939\u0940\u0902 \u0939\u0948\u0964 \u092a\u0922\u093c \u0938\u0915\u0924\u0947 \u0939\u0948\u0902; \u0911\u0921\u093f\u092f\u094b \u0915\u0947 \u0932\u093f\u090f \u0907\u0902\u091f\u0930\u0928\u0947\u091f \u091a\u093e\u0939\u093f\u090f\u0964"];
  var lastShow=0,lastGesture=0,el=null,timer=null;
  function offline(){return navigator.onLine===false}
  function gesture(){lastGesture=Date.now()}
  ["pointerdown","touchstart","click","keydown"].forEach(function(t){document.addEventListener(t,gesture,true)});
  function build(){
    el=document.createElement("div");el.id="oa-toast";
    el.setAttribute("role","status");el.setAttribute("aria-live","polite");
    el.style.cssText="position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:100000;max-width:min(92vw,420px);box-sizing:border-box;padding:10px 16px;border-radius:14px;background:#0b1a2e;color:#f3e3b0;border:1px solid #d4af5a;box-shadow:0 6px 24px rgba(0,0,0,.35);text-align:center;font:600 14px/1.5 system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s";
    LINES.forEach(function(t,i){var d=document.createElement("div");d.textContent=t;if(i>0){d.style.cssText="font-weight:500;font-size:13px;opacity:.9;margin-top:2px"}el.appendChild(d)});
    document.body.appendChild(el);
  }
  function show(){
    var now=Date.now();if(now-lastShow<5000)return;lastShow=now;
    if(!document.body)return;if(!el)build();
    el.style.opacity="1";clearTimeout(timer);
    timer=setTimeout(function(){el.style.opacity="0"},6500);
  }
  var origPlay=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
    try{
      if(offline()&&Date.now()-lastGesture<8000){
        var s=this.currentSrc||this.src||"";
        if(/^https?:/i.test(s))show();
      }
    }catch(e){}
    return origPlay.apply(this,arguments);
  };
  document.addEventListener("error",function(e){
    try{
      var t=e.target;
      if(t&&t.tagName==="AUDIO"&&offline()&&Date.now()-lastGesture<30000)show();
    }catch(x){}
  },true);
  window.addEventListener("offline",function(){if(Date.now()-lastGesture<30000)show()});
})();

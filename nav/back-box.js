(function(){
  if(window.__cwBackBox)return;window.__cwBackBox=1;
  var st=document.createElement('style');
  st.textContent='html body .cw-bk8{border-radius:8px!important}'
    +'html body .cw-bk8.cw-bk8-new{border:1.5px solid #1F699E!important;background:#fff!important;color:#1F699E!important;font-size:14px!important;font-weight:700!important;line-height:1.3!important;padding:7px 16px!important;width:auto!important;height:auto!important;min-height:36px!important;box-sizing:border-box!important;text-decoration:none!important;cursor:pointer}';
  (document.head||document.documentElement).appendChild(st);
  function clear(c){return !c||c==='transparent'||/,\s*0\)$/.test(c);}
  function mark(el){
    if(el.classList.contains('cw-bk8'))return;
    var text=(el.textContent||'').replace(/^[\s\u2190\u2039<]+/,'').trim();
    var arrow=el.tagName==='BUTTON'&&!text&&el.getAttribute('aria-label')==='Back';
    if(!arrow&&!/^Back( to .{1,30})?$/.test(text))return;
    if(el.closest('nav[aria-label="Breadcrumb"],.crumbs,.breadcrumbs'))return;
    if(text!=='Back'&&el.closest('p,li'))return;
    if(el.parentNode&&el.parentNode.querySelectorAll(':scope>button').length>3)return;
    if(/(^|\s)(chip|pill|opt|wchip)(\s|$)/.test(el.className)||el.hasAttribute('aria-pressed'))return;
    var cs=getComputedStyle(el);
    var boxed=(parseFloat(cs.borderTopWidth)>0&&cs.borderTopStyle!=='none'&&!clear(cs.borderTopColor))||!clear(cs.backgroundColor);
    if(arrow){el.textContent='Back';boxed=false;}
    el.classList.add('cw-bk8');
    if(!boxed){el.classList.add('cw-bk8-new');if(cs.display==='inline')el.style.display='inline-block';}
  }
  var waiting=false;
  function scan(){waiting=false;var list=document.querySelectorAll('a,button');for(var i=0;i<list.length;i++)mark(list[i]);}
  function soon(){if(!waiting){waiting=true;setTimeout(scan,30);}}
  function start(){scan();new MutationObserver(soon).observe(document.body,{childList:true,subtree:true});}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

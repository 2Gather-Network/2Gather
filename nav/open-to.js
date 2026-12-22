/* Creating.Works shared piece: Open to work opportunities (Paid, Unpaid, Exchange). Appear-owned. Words come from reference-data lists paidHow, unpaidWorkTypes and exchangeWay. */
(function(){
  'use strict';
  if(window.CWOpenTo) return;
  var CSS='.cwot{font-family:inherit;color:#1A2E42;}'
    +'.cwot .cwot-q{font-size:16px;font-weight:700;margin:18px 0 4px;color:#1A2E42;}'
    +'.cwot .cwot-q:first-child{margin-top:0;}'
    +'.cwot .cwot-h{font-size:13.5px;line-height:1.5;color:#5B6B7D;margin:0 0 10px;}'
    +'.cwot .cwot-p{display:flex;flex-wrap:wrap;gap:8px;}'
    +'.cwot .cwot-c{font:inherit;font-size:14px;font-weight:600;background:#fff;color:#1A2E42;border:1.5px solid #DDE4EE;border-radius:22px;padding:8px 16px;cursor:pointer;user-select:none;}'
    +'.cwot .cwot-c.on{background:#1F699E;color:#fff;border-color:#1F699E;}'
    +'.cwot .cwot-c.oth{color:#1F699E;font-weight:600;border-color:#17598A;}'
    +'.cwot .cwot-c.oth.on{color:#fff;border-color:#1F699E;}'
    +'.cwot .cwot-sub{margin:14px 0 0;padding:0 0 0 14px;border-left:3px solid #C9DFF3;}'
    +'.cwot .cwot-l{font-size:13.5px;font-weight:600;margin:14px 0 6px;}'
    +'.cwot .cwot-in{width:100%;box-sizing:border-box;min-height:38px;border:1.5px solid #DDE4EE;border-radius:12px;padding:8px 16px;font:inherit;font-size:14px;font-weight:600;color:#1A2E42;background:#fff;}'
    +'.cwot .cwot-in:focus{outline:0;box-shadow:0 0 0 3px rgba(31,105,158,.18);border-color:#1F699E;}'
    +'.cwot .cwot-n{font-size:13.5px;color:#5B6B7D;margin:6px 0 0;}'
    +'.cwot .cwot-up{font-size:14px;font-weight:700;color:#1F699E;animation:cwotb 1.6s ease-in-out infinite;}'
    +'@keyframes cwotb{0%,100%{opacity:.45}50%{opacity:1}}'
    +'.cwot .cwot-f{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:18px;}'
    +'.cwot .cwot-s{margin-right:auto;font-size:13.5px;font-weight:700;color:#1F699E;}'
    +'.cwot .cwot-b{font:inherit;font-size:14px;font-weight:700;min-height:36px;padding:0 18px;border-radius:18px;cursor:pointer;border:1.5px solid #1F699E;background:transparent;color:#1F699E;}'
    +'.cwot .cwot-b.solid{background:#1F699E;color:#fff;}';
  var KINDS=['Paid','Unpaid','Exchange'];
  var FALLBACK={ paid:['Hourly','Salary','Per project','On call','Commission','Equity','Fractional','Donations'], exch:['Gift','Trade','Time banks','Care cooperatives','Repair cafés','Skill shares'], unpaid:['Mentor','Advisor','Board member','Tutor','Volunteer','Intern','Host a job shadow'] };
  var OLDEX={'Time bank':'Time banks','Care rotation':'Care cooperatives','Repair':'Repair cafés','Skill share':'Skill shares'};
  function css(){ if(document.getElementById('cwot-css')) return; var s=document.createElement('style'); s.id='cwot-css'; s.textContent=CSS; document.head.appendChild(s); }
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function list(v){ return (typeof v==='string'?v.split('|'):(v||[])).map(function(x){ return String(x||'').split(':')[0].trim(); }).filter(Boolean); }
  function lc(x){ return String(x).toLowerCase(); }
  function has(arr,w){ return arr.some(function(x){ return lc(x)===lc(w); }); }
  function arr(rd,k,d){ return Array.isArray(rd&&rd[k])&&rd[k].length?rd[k].map(function(x){ return String(x).trim(); }).filter(Boolean):d; }
  var _rd=null;
  function lists(gs){ if(_rd) return _rd; _rd=fetch(gs+'?action=getReferenceData',{referrerPolicy:'no-referrer'}).then(function(r){ return r.json(); }).then(function(rd){ return rd&&typeof rd==='object'?rd:{}; }).catch(function(){ _rd=null; return {}; }); return _rd; }

  /* opts: host, raw (the person's saved answers), gs, onSave(values)->Promise(bool), onDone(), onCancel() */
  function open(o){
    css();
    var host=o.host, raw=o.raw||{};
    host.innerHTML=''; var root=el('div','cwot'); host.appendChild(root);
    var up=el('div','cwot-up','Updating...'); root.appendChild(up);
    return lists(o.gs).then(function(rd){
      root.removeChild(up);
      var PAID=arr(rd,'paidHow',FALLBACK.paid), EXCH=arr(rd,'exchangeWay',FALLBACK.exch), UNP=arr(rd,'unpaidWorkTypes',FALLBACK.unpaid);
      var savedKinds=list(raw.workKinds), keep=savedKinds.filter(function(k){ return !has(KINDS,k); });
      var paid={}, unp={}, exc={}, oth=[], kinds={};
      list(raw.paidHow).forEach(function(w){ paid[w]=true; });
      list(raw.unpaidHow).forEach(function(w){ var n=OLDEX[w]||w; if(has(EXCH,n)){ exc[EXCH.filter(function(x){ return lc(x)===lc(n); })[0]]=true; } else { unp[w]=true; } });
      list(raw.exchangeOther).forEach(function(w){ if(oth.indexOf(w)<0) oth.push(w); });
      list(raw.openToUnpaidWork).forEach(function(w){ unp[w]=true; });
      savedKinds.forEach(function(k){ if(has(KINDS,k)) kinds[KINDS.filter(function(x){ return lc(x)===lc(k); })[0]]=true; });
      if(Object.keys(paid).length||list(raw.openToPaidWork).length) kinds.Paid=true;
      if(Object.keys(unp).length) kinds.Unpaid=true;
      if(Object.keys(exc).length||oth.length) kinds.Exchange=true;
      var det={}; String(raw.paidHow||'').split('|').concat(String(raw.unpaidHow||'').split('|')).forEach(function(e){ e=String(e||'').trim(); if(e.indexOf(':')>0) det[lc(e.split(':')[0].trim())]=e; });
      var otherOn=oth.length>0, dirty=false, busy=false;
      var q1=el('div','cwot-q','What kind of work are you open to?'); var h1=el('div','cwot-h','Pick as many as fit.');
      var kp=el('div','cwot-p'), sub=el('div'), foot=el('div','cwot-f');
      root.appendChild(q1); root.appendChild(h1); root.appendChild(kp); root.appendChild(sub); root.appendChild(foot);
      function pill(label,on,fn,cls){ var b=el('button','cwot-c'+(on?' on':'')+(cls?' '+cls:''),label); b.type='button'; b.setAttribute('aria-pressed',on?'true':'false'); b.addEventListener('click',function(){ dirty=true; fn(); paint(); }); return b; }
      function words(map,base,extra){ var l=base.slice(); Object.keys(map).forEach(function(w){ if(map[w]&&!has(l,w)) l.push(w); }); return l; }
      function group(title,hint,map,base,withOther){
        var box=el('div','cwot-sub'); box.appendChild(el('div','cwot-q',title)); box.appendChild(el('div','cwot-h',hint));
        var p=el('div','cwot-p'); box.appendChild(p);
        words(map,base).forEach(function(w){ p.appendChild(pill(w,!!map[w],function(){ map[w]=!map[w]; })); });
        if(withOther){
          oth.forEach(function(w){ p.appendChild(pill(w,true,function(){ oth.splice(oth.indexOf(w),1); if(!oth.length) otherOn=false; })); });
          p.appendChild(pill('+ Other',otherOn,function(){ otherOn=!otherOn; }, 'oth'));
          if(otherOn){
            box.appendChild(el('div','cwot-l','Your own words'));
            var i=el('input','cwot-in'); i.type='text'; i.maxLength=80; i.setAttribute('aria-label','Your own words'); box.appendChild(i);
            var add=function(){ var v=String(i.value||'').trim(); if(!v) return; if(has(EXCH,v)){ exc[EXCH.filter(function(x){ return lc(x)===lc(v); })[0]]=true; } else if(!has(oth,v)&&oth.length<30){ oth.push(v); } dirty=true; paint(); };
            i.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); add(); } });
            i.addEventListener('blur',function(){ if(String(i.value||'').trim()) add(); });
            box.appendChild(el('p','cwot-n','Only you see this until you confirm it.'));
            setTimeout(function(){ try{ i.focus(); }catch(e){} },0);
          }
        }
        return box;
      }
      function paint(){
        kp.innerHTML=''; sub.innerHTML=''; foot.innerHTML='';
        KINDS.forEach(function(k){ kp.appendChild(pill(k,!!kinds[k],function(){ kinds[k]=!kinds[k]; })); });
        if(kinds.Paid) sub.appendChild(group('How do you prefer being paid?','Pick as many as fit.',paid,PAID,false));
        if(kinds.Unpaid) sub.appendChild(group('What kind of unpaid work?','Pick as many as fit.',unp,UNP,false));
        if(kinds.Exchange) sub.appendChild(group('What kind of exchange?','Pick as many as fit.',exc,EXCH,true));
        var st=el('span','cwot-s',busy?'Updating...':''); st.setAttribute('role','status'); foot.appendChild(st);
        if(!busy){
          var c=el('button','cwot-b','Cancel'); c.type='button'; c.addEventListener('click',function(){ if(o.onCancel) o.onCancel(); }); foot.appendChild(c);
          var d=el('button','cwot-b solid','Done'); d.type='button'; d.addEventListener('click',done); foot.appendChild(d);
        }
      }
      function on(m){ return Object.keys(m).filter(function(k){ return m[k]; }).map(function(w){ return det[lc(w)]||w; }); }
      function values(){
        var k=KINDS.filter(function(x){ return kinds[x]; });
        return {
          workKinds: keep.concat(k),
          paidHow: kinds.Paid?on(paid):[],
          unpaidHow: (kinds.Unpaid?on(unp):[]).concat(kinds.Exchange?on(exc):[]),
          exchangeOther: kinds.Exchange?oth.slice():[]
        };
      }
      function done(){
        if(!dirty){ if(o.onDone) o.onDone(null); return; }
        busy=true; paint();
        Promise.resolve(o.onSave?o.onSave(values()):true).then(function(ok){
          busy=false;
          if(ok){ if(o.onDone) o.onDone(values()); } else { paint(); var s=foot.querySelector('.cwot-s'); if(s) s.textContent='This did not save. Try Done again.'; }
        },function(){ busy=false; paint(); var s=foot.querySelector('.cwot-s'); if(s) s.textContent='This did not save. Try Done again.'; });
      }
      paint();
      return { values: values };
    });
  }
  /* Saves only the fields that changed, each as the person's complete list with replaceFields naming them so removals stick (ArangoDB's work-answer guard, 22 Dec), through the same saveIntro the profile already uses. Resolves true when the server says ok. */
  function save(o,v){
    var raw=o.raw||{}, f=['workKinds','paidHow','unpaidHow','exchangeOther'], qs=[], rf=[];
    f.forEach(function(k){ var now=(v[k]||[]).join('|'), was=String(raw[k]||'').split('|').map(function(x){ return x.trim(); }).filter(Boolean).join('|'); if(now!==was){ qs.push(k+'='+encodeURIComponent(now)); rf.push(k); } });
    if(!qs.length) return Promise.resolve(true);
    var pp=(window.CW&&CW.passParam)?CW.passParam():'';
    return fetch(o.gs+'?action=saveIntro&appearId='+encodeURIComponent(o.id)+pp+'&'+qs.join('&')+'&replaceFields='+rf.join(',')).then(function(r){ return r.json(); }).then(function(j){
      var ok=!!(j&&j.status==='ok'); if(ok){ f.forEach(function(k){ raw[k]=(v[k]||[]).join('|'); }); } return ok; }).catch(function(){ return false; });
  }
  window.CWOpenTo={open:open,save:save};
})();

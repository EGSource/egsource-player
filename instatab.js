(function(){
var d=document.querySelector('[data-egtab]');
if(!d)return;
(function injectCSS(){
  var id='egtab-css';
  if(document.getElementById(id))return;
  var s=document.createElement('style');
  s.id=id;
  s.textContent='.eg-section-header{font-weight:700!important;font-size:.82rem!important;letter-spacing:.1em;text-transform:uppercase;color:#e8e4dc!important;margin-top:14px;margin-bottom:4px;padding-top:4px;white-space:normal;display:block!important}.eg-tab-line{white-space:pre!important;display:block!important}.eg-blank{display:block;height:.3em}.eg-nav{display:flex!important;flex-wrap:wrap;gap:6px;padding:10px 0 8px;border-bottom:1px solid #333;margin-bottom:10px}.eg-nav-btn{font-size:.72rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;padding:4px 10px;border-radius:20px;border:1px solid #333;background:transparent;color:#777;cursor:pointer;white-space:nowrap;transition:all .15s}.eg-nav-btn:hover{border-color:#22ffde;color:#111;background:#22ffde}.eg-output{overflow-y:auto!important;overflow-x:auto}.eg-status{margin:-4px 0 8px!important;min-height:0!important}@media (max-width:640px){.egc{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 10px!important;align-items:end}.egc>.egcg:first-child{grid-column:1/-1}.egc .egcg,.egc .eg-orig-key-wrap{min-width:0;margin-left:0!important}.egc .eg-select{min-width:0!important;width:100%!important;padding-left:9px!important;padding-right:22px!important;background-position:right 7px center!important}.egc label{font-size:.72rem!important;white-space:nowrap}.eg-orig-key-val{padding:7px 6px!important}.eg-cap-badge{display:none!important}.eg-tab-label{font-size:.8rem!important}.eg-nav{flex-wrap:nowrap!important;overflow-x:auto!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:10px!important}.eg-nav::-webkit-scrollbar{display:none}.eg-nav button{flex:0 0 auto}.eg-output{padding:12px!important}}';
  (document.head||document.documentElement||d.parentNode).appendChild(s);
})();
var C=JSON.parse(decodeURIComponent(escape(atob(d.getAttribute('data-egtab')))));
var CS=C.CS||{};
var SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
var FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
var TC={'h':1,'p':1,'/':1,'\\':1,'~':1,'r':1,'x':1,'X':1,'^':1};
var AK=['A','Bb','B','C','Db','D','Eb','E','F','F#','G','Ab'];
function nti(n){var i=SH.indexOf(n);return i<0?FL.indexOf(n):i;}
function isTS(s){return/^[-0-9hpb\/\\~rxX^]*$/.test(s.trim());}
function splitBars(content){
  var segs=content.split('|'),aS=segs.length;
  for(var i=segs.length-1;i>=0;i--){if(segs[i]==='')continue;if(!isTS(segs[i]))aS=i;else break;}
  var ts=segs.slice(0,aS);
  if(aS<segs.length&&ts.length&&ts[ts.length-1]!=='')ts.push('');
  var ap=segs.slice(aS),an=ap.length?' '+ap.filter(function(s){return s;}).join('|').trim():'';
  return{tabSegs:ts,annotation:an};
}
function tok(c){
  if(!c)return[];
  c=c.replace(/[\u2013\u2014\u2015\u2212]/g,'-');
  var t=[],i=0;
  while(i<c.length){var ch=c[i];
    if(ch>='0'&&ch<='9'){var j=i+1;while(j<c.length&&c[j]>='0'&&c[j]<='9')j++;t.push({tp:'f',v:parseInt(c.slice(i,j)),r:c.slice(i,j),ow:j-i,pos:i});i=j;}
    else if(TC[ch]){t.push({tp:'t',r:ch,ow:1,pos:i});i++;}
    else{var j=i+1;while(j<c.length&&!(c[j]>='0'&&c[j]<='9')&&!TC[c[j]])j++;t.push({tp:'d',r:c.slice(i,j),ow:j-i,pos:i});i=j;}
  }return t;
}
function clamp(f){return Math.max(0,Math.min(21,f));}
function transposeBar(segs,sNames,st,tkP,uC,sh){
  if(segs.every(function(s){return !s;}))return segs.map(function(s){return s||'';});
  var parsed=segs.map(function(seg,si){var tks=tok(seg||'');var pos=0;tks.forEach(function(tk){tk.pos=pos;pos+=tk.r.length;});return{seg:seg||'',tks:tks,sn:sNames[si],si:si};});
  var colMap={},nNV={},occ={},done={},techMove={},extra=[],rel={};
  parsed.forEach(function(p,si){p.tks.forEach(function(tk,tki){if(tk.tp!=='f')return;if(!colMap[tk.pos])colMap[tk.pos]=[];colMap[tk.pos].push({si:si,tki:tki,v:tk.v,sn:p.sn,ow:tk.ow,pos:tk.pos});});});
  var SO2=['e','b','G','D','A','E'];
  var OA2={E:4,A:9,D:14,G:19,b:23,e:28};
  var SP2={E:4,A:9,D:2,G:7,b:11,e:4};
  function keepOpen(sn){return tkP!=null&&uC!=null&&((SP2[sn]+uC)%12+12)%12===((tkP%12)+12)%12;}
  function md(n){return((n%12)+12)%12;}
  function freeAt(tsi,pos){return !occ[tsi+','+pos]&&!(colMap[pos]&&colMap[pos].some(function(e2){return e2.si===tsi&&!rel[tsi+','+pos];}));}
  // 1) Linked notes (hammer-ons, pull-offs, bends, slides, vibrato) move together as one unit
  if(!sh)parsed.forEach(function(p,si){
    var t=p.tks,i=0;
    while(i<t.length){
      if(t[i].tp!=='f'){i++;continue;}
      var fs=[i],ts=[],j=i+1;
      while(j<t.length&&t[j].tp==='t'&&t[j].r!=='x'&&t[j].r!=='X'){ts.push(j);j++;if(j<t.length&&t[j].tp==='f'){fs.push(j);j++;}}
      if(ts.length){
        var nf=fs.map(function(k){return t[k].v+st;}),ok=nf.every(function(f){return f>=0&&f<=21;});
        if(ok){fs.forEach(function(k,n){nNV[si+','+k]={fret:nf[n],targetSi:null};done[si+','+k]=1;});}
        else{
          var dir=nf.some(function(f){return f<0;})?1:-1,ai=SO2.indexOf(p.sn)+dir,moved=false;
          if(ai>=0&&ai<SO2.length){
            var dn=SO2[ai],tsi=sNames.indexOf(dn);
            if(tsi>=0){
              var mf=fs.map(function(k){return OA2[p.sn]+t[k].v+st-OA2[dn];});
              if(mf.every(function(f){return f>=0&&f<=21;})&&fs.every(function(k){return freeAt(tsi,t[k].pos);})){
                fs.forEach(function(k,n){nNV[si+','+k]={fret:mf[n],targetSi:tsi,rerouted:true};occ[tsi+','+t[k].pos]=1;done[si+','+k]=1;rel[si+','+t[k].pos]=1;});
                ts.forEach(function(k){techMove[si+','+k]=tsi;});moved=true;
              }
            }
          }
          if(!moved){ts.forEach(function(k){techMove[si+','+k]=-1;});}
        }
      }
      i=j;
    }
  });
  // 2) Re-voice an open-position strum (3+ notes struck together) as the matching open chord in the new key
  function chordRoot(pcs,bassPc){
    var best=null,bs=-99;
    pcs.forEach(function(r){
      var iv=pcs.map(function(q){return md(q-r);}),s=0;
      if(iv.indexOf(3)>=0||iv.indexOf(4)>=0)s+=3;
      if(iv.indexOf(7)>=0)s+=2;
      if(r===bassPc)s+=2;
      iv.forEach(function(x){if(x===1||x===6||x===8)s-=4;});
      if(s>bs){bs=s;best=r;}
    });
    return best;
  }
  function revoice(ents){
    var bass=null;ents.forEach(function(e){var a=OA2[e.sn]+e.v;if(!bass||a<bass.a)bass={a:a,e:e};});
    var pcs=[];ents.forEach(function(e){var q=md(OA2[e.sn]+e.v);if(pcs.indexOf(q)<0)pcs.push(q);});
    var bp=md(bass.a),root=chordRoot(pcs,bp),tR=md(root+st),tP=pcs.map(function(q){return md(q+st);});
    var bIdx=SO2.indexOf(bass.e.sn),nb=bIdx,bf=null;
    if(bp===root){
      var order=[bIdx,bIdx+1,bIdx+2,bIdx-1,bIdx-2];
      for(var o=0;o<order.length&&bf===null;o++){
        var ix=order[o];if(ix<0||ix>5||sNames.indexOf(SO2[ix])<0)continue;
        for(var f=0;f<=4;f++)if(md(OA2[SO2[ix]]+f)===tR){nb=ix;bf=f;break;}
      }
      if(bf===null)return null;
    }
    var tgt={},strs=[nb];
    ents.forEach(function(e){
      var ix=SO2.indexOf(e.sn),t=(e===bass.e)?nb:ix;
      if(t>nb||(t===nb&&e!==bass.e)){tgt[e.si+','+e.tki]=-1;return;}
      tgt[e.si+','+e.tki]=t;if(strs.indexOf(t)<0)strs.push(t);
    });
    var filler=(bf!==null&&bIdx<nb&&strs.indexOf(bIdx)<0)?bIdx:-1;
    if(filler>=0)strs.push(filler);
    var role={};ents.forEach(function(e){var t=tgt[e.si+','+e.tki];if(t>=0)role[t]=md(OA2[e.sn]+e.v+st);});
    var opts=strs.map(function(s){
      if(s===nb&&bf!==null)return[bf];
      var o=[];for(var f=0;f<=4;f++)if(tP.indexOf(md(OA2[SO2[s]]+f))>=0)o.push(f);
      if(s===filler)o.push(null);
      return o;
    });
    if(opts.some(function(o){return !o.length;}))return null;
    var third=[md(tR+3),md(tR+4)].filter(function(q){return tP.indexOf(q)>=0;})[0],fifth=md(tR+7);
    var best=null,bsc=-1e9,cur=[];
    (function walk(k){
      if(k<strs.length){for(var q=0;q<opts[k].length;q++){cur[k]=opts[k][q];walk(k+1);}return;}
      var fr=[],cov={},sc=0,bassA=OA2[SO2[nb]]+cur[0],okLow=true;
      for(var n=0;n<strs.length;n++){
        var f=cur[n];if(f===null)continue;
        var a=OA2[SO2[strs[n]]]+f;if(n>0&&a<=bassA)okLow=false;
        if(f>0)fr.push(f);else sc+=2;
        cov[md(a)]=1;sc-=f*0.5;if(role[strs[n]]===md(a))sc+=2;if(strs[n]===filler)sc+=1;
      }
      if(!okLow||fr.length>4)return;
      if(fr.length&&Math.max.apply(null,fr)-Math.min.apply(null,fr)>3)return;
      tP.forEach(function(q){if(cov[q])sc+=(q===tR?10:q===third?8:q===fifth?6:5);});
      if(sc>bsc){bsc=sc;best=cur.slice();}
    })(0);
    if(!best)return null;
    var fret={};strs.forEach(function(s,n){fret[s]=best[n];});
    return{tgt:tgt,fret:fret,filler:filler};
  }
  Object.keys(colMap).map(Number).sort(function(a,b){return a-b;}).forEach(function(pos){
    if(sh)return;
    var ents=colMap[pos];
    if(ents.length>=3&&!ents.some(function(e){return done[e.si+','+e.tki];})&&ents.every(function(e){return e.v<=5;})){
      var fails=ents.some(function(e){var sf=e.v+st;return e.v===0||sf<0||sf>21;});
      var rv=fails?revoice(ents):null;
      if(rv){
        ents.forEach(function(e){
          var k=e.si+','+e.tki,t=rv.tgt[k];done[k]=1;
          if(t<0||rv.fret[t]===null){nNV[k]=null;return;}
          var tsi=sNames.indexOf(SO2[t]);
          if(tsi===e.si)nNV[k]={fret:rv.fret[t],targetSi:null};
          else{nNV[k]={fret:rv.fret[t],targetSi:tsi,rerouted:true};occ[tsi+','+pos]=1;}
        });
        if(rv.filler>=0&&rv.fret[rv.filler]!==null)extra.push({si:sNames.indexOf(SO2[rv.filler]),pos:pos,fret:rv.fret[rv.filler]});
        return;
      }
    }
  });
  // 3a) If part of a line can't stay on its string, move that string's whole line to the neighbour string together
  if(!sh)parsed.slice().sort(function(x,y){return SO2.indexOf(y.sn)-SO2.indexOf(x.sn);}).forEach(function(p){var si=p.si;
    var own=[];p.tks.forEach(function(tk,tki){if(tk.tp==='f'&&!done[si+','+tki])own.push({tk:tk,tki:tki});});
    if(own.length<2)return;
    var sf=own.map(function(o){return o.tk.v+st;});
    if(own.some(function(o){return o.tk.v===0;}))return;
    if(own.some(function(o){return colMap[o.tk.pos].length>1;}))return;
    var out=sf.filter(function(f){return f<0||f>21;}).length;if(!out||out===own.length)return;
    var fromIdx=SO2.indexOf(p.sn),dir=sf.some(function(f){return f<0;})?1:-1,ix=fromIdx+dir;if(ix<0||ix>5)return;
    var dn=SO2[ix],tsi=sNames.indexOf(dn);if(tsi<0)return;
    var nf=own.map(function(o){return OA2[p.sn]+o.tk.v+st-OA2[dn];});
    if(!nf.every(function(f){return f>=0&&f<=21;})||!own.every(function(o){return freeAt(tsi,o.tk.pos);}))return;
    own.forEach(function(o,n){nNV[si+','+o.tki]={fret:nf[n],targetSi:tsi,rerouted:true};occ[tsi+','+o.tk.pos]=1;done[si+','+o.tki]=1;rel[si+','+o.tk.pos]=1;});
    p.tks.forEach(function(tk,tki){if(tk.tp==='t'&&techMove[si+','+tki]==null)techMove[si+','+tki]=tsi;});
  });
  // 3) Everything else: note-by-note (every note gets a home near the notes around it)
  var lastF=null;
  Object.keys(colMap).map(Number).sort(function(a,b){return a-b;}).forEach(function(pos){
    var entries=colMap[pos].slice().sort(function(a,b){return SO2.indexOf(b.sn)-SO2.indexOf(a.sn);});
    entries.forEach(function(e){
      if(done[e.si+','+e.tki])return;
      var abs=OA2[e.sn]+e.v,tAbs=abs+st,sameFret=tAbs-OA2[e.sn],lone=colMap[pos].length===1;
      if(e.v===0){
        if(keepOpen(e.sn)){nNV[e.si+','+e.tki]={fret:0,targetSi:null};return;}
        if(!lone){nNV[e.si+','+e.tki]=null;rel[e.si+','+pos]=1;return;}
      }
      if(sameFret>=0&&sameFret<=21){nNV[e.si+','+e.tki]={fret:sameFret,targetSi:null};return;}
      var fromIdx=SO2.indexOf(e.sn),dir=sameFret<0?1:-1,adjIdx=fromIdx+dir,placed=false;
      if(adjIdx>=0&&adjIdx<SO2.length){var newSn=SO2[adjIdx],newFret=tAbs-OA2[newSn];if(newFret>=0&&newFret<=21){var tsi=sNames.indexOf(newSn);if(tsi>=0&&freeAt(tsi,pos)){nNV[e.si+','+e.tki]={fret:newFret,targetSi:tsi,rerouted:true};occ[tsi+','+pos]=1;rel[e.si+','+pos]=1;placed=true;}}}
      if(!placed&&lone){
        var oa=tAbs+(sameFret<0?12:-12),bestC=null;
        [fromIdx,fromIdx-1,fromIdx+1].forEach(function(ix){
          if(ix<0||ix>5)return;var sn2=SO2[ix],tsi2=sNames.indexOf(sn2),f2=oa-OA2[sn2];
          if(tsi2<0||f2<0||f2>21||(tsi2!==e.si&&!freeAt(tsi2,pos)))return;
          if(!bestC||f2<bestC.f)bestC={f:f2,tsi:tsi2};
        });
        if(bestC){
          if(bestC.tsi===e.si)nNV[e.si+','+e.tki]={fret:bestC.f,targetSi:null};
          else{nNV[e.si+','+e.tki]={fret:bestC.f,targetSi:bestC.tsi,rerouted:true};occ[bestC.tsi+','+pos]=1;}
          placed=true;
        }
      }
      if(!placed){
        var ref=null;colMap[pos].forEach(function(o2){var v2=nNV[o2.si+','+o2.tki];if(v2&&v2.fret>0)ref=v2.fret;});
        if(ref===null&&lastF!==null)ref=lastF;if(ref===null)ref=Math.max(0,Math.min(12,sameFret));
        var bestP=null;
        SO2.forEach(function(sn3,ix3){var tsi3=sNames.indexOf(sn3);if(tsi3<0||(tsi3!==e.si&&!freeAt(tsi3,pos)))return;[0,12,-12,24,-24].forEach(function(o3){var f3=tAbs+o3-OA2[sn3];if(f3<0||f3>21)return;var c3=Math.abs(f3-ref)+2*Math.abs(ix3-fromIdx)+(o3?3:0);if(!bestP||c3<bestP.c)bestP={c:c3,f:f3,tsi:tsi3};});});
        if(bestP){if(bestP.tsi===e.si)nNV[e.si+','+e.tki]={fret:bestP.f,targetSi:null};else{nNV[e.si+','+e.tki]={fret:bestP.f,targetSi:bestP.tsi,rerouted:true};occ[bestP.tsi+','+pos]=1;}placed=true;}
        else nNV[e.si+','+e.tki]=null;
      }
      var fv=nNV[e.si+','+e.tki];if(fv&&fv.fret>0)lastF=fv.fret;
    });
  });
  var injected={};
  parsed.forEach(function(p,si){p.tks.forEach(function(tk,tki){if(tk.tp!=='f')return;var val=nNV[si+','+tki];if(val&&val.rerouted&&val.targetSi!=null){if(!injected[val.targetSi])injected[val.targetSi]=[];injected[val.targetSi].push({pos:tk.pos,fret:val.fret,origW:tk.ow});}});});
  extra.forEach(function(x){if(!injected[x.si])injected[x.si]=[];injected[x.si].push({pos:x.pos,fret:x.fret,origW:1});});
  var pl=sNames.map(function(){return[];});
  if(sh&&sh.dr){
    parsed.forEach(function(p,si){var mt=sh.dr.DT[p.sn]||sh.dr.MT[p.sn];p.tks.forEach(function(tk){
      if(tk.tp==='f'){var q=sh.dr.idx[sh.b+','+p.sn+','+tk.pos];if(!q)return;var nf=String(q.f);pl[sNames.indexOf(q.dn)].push({pos:tk.pos,txt:nf,ow:tk.ow,nw:nf.length,t:false});}
      else if(tk.tp==='t'&&mt)pl[sNames.indexOf(mt)].push({pos:tk.pos,txt:tk.r,ow:1,nw:1,t:true});
    });});
  }else if(sh){
    parsed.forEach(function(p,si){var dn=SO2[SO2.indexOf(p.sn)-sh.k],tsi=sNames.indexOf(dn);p.tks.forEach(function(tk){
      if(tk.tp==='f'){var nf=String(OA2[p.sn]+tk.v+sh.d-OA2[dn]);pl[tsi].push({pos:tk.pos,txt:nf,ow:tk.ow,nw:nf.length,t:false});}
      else if(tk.tp==='t')pl[tsi].push({pos:tk.pos,txt:tk.r,ow:1,nw:1,t:true});
    });});
  }else{
    parsed.forEach(function(p,si){p.tks.forEach(function(tk,tki){
      if(tk.tp==='f'){var val=nNV[si+','+tki];if(val&&!val.rerouted){var nf=String(val.fret);pl[si].push({pos:tk.pos,txt:nf,ow:tk.ow,nw:nf.length,t:false});}else pl[si].push({pos:tk.pos,txt:null,ow:tk.ow,nw:1,t:false});}
      else if(tk.tp==='t'){var mv=techMove[si+','+tki];if(mv===-1)return;pl[mv!=null?mv:si].push({pos:tk.pos,txt:tk.r,ow:1,nw:1,t:true});}
    });});
    Object.keys(injected).forEach(function(k){injected[k].forEach(function(inj){var nf=String(inj.fret);pl[+k].push({pos:inj.pos,txt:nf,ow:inj.origW,nw:nf.length,t:false});});});
  }
  var ev={};
  function addEv(pos,ow,nw,si,isT){var e=ev[pos];if(!e)e=ev[pos]={ow:0,nw:0,fs:{},ts:{}};if(ow>e.ow)e.ow=ow;if(nw>e.nw)e.nw=nw;if(isT)e.ts[si]=1;else e.fs[si]=1;}
  pl.forEach(function(list,si){list.forEach(function(x){addEv(x.pos,x.ow,x.nw,si,x.t);});});
  var L=0;parsed.forEach(function(p){if(p.seg.length>L)L=p.seg.length;});
  var evPos=Object.keys(ev).map(Number).sort(function(a,b){return a-b;});
  var NP={},newLen=L;
  if(evPos.length){
    NP[evPos[0]]=evPos[0];
    for(var k=0;k<evPos.length;k++){
      var P=evPos[k],last=k+1>=evPos.length,nxt=last?L:evPos[k+1];
      var g=nxt-P,e=ev[P],sep=g-e.ow,ng;
      var linked=false;
      if(!last){var nt=ev[nxt].ts;Object.keys(e.fs).forEach(function(x){if(nt[x])linked=true;});}
      var same=false;if(!last){var nf2=ev[nxt].fs;Object.keys(e.fs).forEach(function(x){if(nf2[x])same=true;});}
      if(sep<0)ng=Math.max(1,g+(e.nw-e.ow));
      else if(e.nw<e.ow&&!linked)ng=e.nw+Math.max(sep,1);
      else ng=Math.max(1,e.nw+sep);
      if(same&&ng<e.nw+1)ng=e.nw+1;
      if(last)newLen=NP[P]+ng;else NP[nxt]=NP[P]+ng;
    }
  }
  function put(arr,at,txt){for(var c=0;c<txt.length;c++){while(arr.length<=at+c)arr.push('-');arr[at+c]=txt.charAt(c);}}
  var rebuilt=pl.map(function(list){
    var arr=[];for(var q=0;q<newLen;q++)arr.push('-');
    list.forEach(function(x){if(x.txt!==null)put(arr,NP[x.pos],x.txt);});
    return arr.join('');
  });
  var tw=0;rebuilt.forEach(function(s){if(s.length>tw)tw=s.length;});
  return rebuilt.map(function(s){while(s.length<tw)s+='-';return s;});
}
function findShift(barSets,sNames,st){
  if(((st%12)+12)%12===0)return null;
  var SO3=['e','b','G','D','A','E'],OA3={E:4,A:9,D:14,G:19,b:23,e:28};
  var notes=[],hasOpen=false;
  barSets.forEach(function(segs){segs.forEach(function(seg,si){tok(seg||'').forEach(function(tk){if(tk.tp==='f'){notes.push({sn:sNames[si],v:tk.v});if(tk.v===0)hasOpen=true;}});});});
  if(!hasOpen)return null;
  var ks=[1,-1];
  for(var a=0;a<ks.length;a++){
    var k=ks[a],d=null,ok=true;
    for(var n=0;n<notes.length&&ok;n++){
      var x=notes[n],di=SO3.indexOf(x.sn)-k;
      if(di<0||di>=SO3.length||sNames.indexOf(SO3[di])<0){ok=false;break;}
      var dn=SO3[di];
      if(x.v===0){var dd=OA3[dn]-OA3[x.sn];if((((dd-st)%12)+12)%12!==0){ok=false;break;}if(d===null)d=dd;else if(d!==dd){ok=false;break;}}
    }
    if(!ok||d===null)continue;
    for(var n2=0;n2<notes.length;n2++){var y=notes[n2],dn2=SO3[SO3.indexOf(y.sn)-k],nf=OA3[y.sn]+y.v+d-OA3[dn2];if(nf<0||nf>21){ok=false;break;}}
    if(ok)return{k:k,d:d};
  }
  return null;
}
function findDrone(barSets,sNames,st){
  if(((st%12)+12)%12===0)return null;
  var SO4=['e','b','G','D','A','E'],OA4={E:4,A:9,D:14,G:19,b:23,e:28};
  function md(n){return((n%12)+12)%12;}
  var notes=[],openOnly={},hasFret={},colN={},maxCol=0;
  barSets.forEach(function(segs,b){segs.forEach(function(seg,si){var sn=sNames[si],pos=0;tok(seg||'').forEach(function(tk){tk.pos=pos;pos+=tk.r.length;if(tk.tp!=='f')return;notes.push({b:b,sn:sn,v:tk.v,pos:tk.pos});if(tk.v===0){if(!hasFret[sn])openOnly[sn]=1;}else{hasFret[sn]=1;delete openOnly[sn];}var ck=b+','+tk.pos;colN[ck]=(colN[ck]||0)+1;if(colN[ck]>maxCol)maxCol=colN[ck];});});});
  if(maxCol>3)return null;
  if(sNames.some(function(x,i){return sNames.indexOf(x)!==i;}))return null;
  var cg={};notes.forEach(function(n){var ck=n.b+','+n.pos;(cg[ck]=cg[ck]||[]).push(n.v);});
  if(Object.keys(cg).some(function(ck){return cg[ck].length>=3&&cg[ck].every(function(v){return v<=5;});}))return null;
  var drones=Object.keys(openOnly),mapped=[];
  if(!drones.length||drones.length>2)return null;
  var cols={};notes.forEach(function(n){var ck=n.b+','+n.pos;(cols[ck]=cols[ck]||[]).push(n);});
  var together=false;Object.keys(cols).forEach(function(ck){var c=cols[ck];if(c.some(function(n){return openOnly[n.sn];})&&c.some(function(n){return !openOnly[n.sn]&&n.v>0;}))together=true;});
  var pedal=false;if(drones.length===1){var bd={},bm={},dc=0,dt=0;notes.forEach(function(n){if(openOnly[n.sn]){bd[n.b]=1;dc++;if(cols[n.b+','+n.pos].some(function(m){return !openOnly[m.sn]&&m.v>0;}))dt++;}else if(n.v>0)bm[n.b]=1;});var mb=Object.keys(bm),both=mb.filter(function(b){return bd[b];});pedal=dc>=4&&mb.length>0&&both.length*2>=mb.length&&dt*2<dc;}
  if(!together&&!pedal)return null;
  var cand={};drones.forEach(function(o){cand[o]=SO4.filter(function(t){return sNames.indexOf(t)>=0&&md(OA4[t]-OA4[o]-st)===0;}).map(function(t){return{t:t,f:0};});
    if(!cand[o].length&&pedal)SO4.forEach(function(t){if(sNames.indexOf(t)<0)return;var f=md(OA4[o]+st-OA4[t]);if(f>=1&&f<=9)cand[o].push({t:t,f:f});});
    if(cand[o].length)mapped.push(o);});
  if(!mapped.length)return null;
  var mel=[];notes.forEach(function(n){if(mapped.indexOf(n.sn)<0&&mel.indexOf(n.sn)<0)mel.push(n.sn);});
  if(!mel.length||mel.length>2||mapped.length+mel.length>3)return null;
  var melCo=false;if(mel.length===2)Object.keys(cols).forEach(function(ck){var c=cols[ck];if(c.some(function(n){return n.sn===mel[0];})&&c.some(function(n){return n.sn===mel[1];}))melCo=true;});
  var dAssign=[[]];mapped.forEach(function(o){var nx=[];dAssign.forEach(function(a){cand[o].forEach(function(c){if(!a.some(function(x){return x.t===c.t;}))nx.push(a.concat([c]));});});dAssign=nx;});
  var best=null;
  dAssign.forEach(function(dc0){
    var DT={},DF={},da=dc0.map(function(c){return c.t;});mapped.forEach(function(o,i){DT[o]=dc0[i].t;DF[o]=dc0[i].f;});
    var ksets=[];for(var k1=-5;k1<=5;k1++){if(mel.length===1)ksets.push([k1]);else for(var k2=-5;k2<=5;k2++)ksets.push([k1,k2]);}
    for(var ki=0;ki<ksets.length;ki++)for(var oc=-1;oc<=1;oc++){
      var MT={},ok=true,ks=ksets[ki];
      mel.forEach(function(m,mi){var ix=SO4.indexOf(m)+ks[mi];if(ix<0||ix>5){ok=false;return;}var t=SO4[ix];if(sNames.indexOf(t)<0||da.indexOf(t)>=0){ok=false;return;}for(var q in MT)if(MT[q]===t&&melCo)ok=false;MT[m]=t;});
      if(!ok)continue;
      mel.forEach(function(m){mapped.forEach(function(o){var od=Math.abs(SO4.indexOf(m)-SO4.indexOf(o)),nd=Math.abs(SO4.indexOf(MT[m])-SO4.indexOf(DT[o]));if(nd>Math.max(1,od))ok=false;});});
      if(!ok)continue;
      var pen0=0;if(mel.length===2){var o1=SO4.indexOf(mel[0])-SO4.indexOf(mel[1]),n1=SO4.indexOf(MT[mel[0]])-SO4.indexOf(MT[mel[1]]);if(o1*n1<0||(n1===0&&melCo))continue;pen0=2*Math.abs(Math.abs(o1)-Math.abs(n1));}
      var occ={},place=[],pen=pen0,fsum=0,fn=0;
      notes.forEach(function(n){if(DT[n.sn]){place.push({n:n,dn:DT[n.sn],f:DF[n.sn]});occ[n.b+','+n.pos+','+DT[n.sn]]=1;}});
      var fails=[];
      notes.forEach(function(n){if(DT[n.sn])return;var t=MT[n.sn],a=OA4[n.sn]+n.v+st+12*oc,f=a-OA4[t];
        if(f>=0&&f<=21&&!occ[n.b+','+n.pos+','+t]){place.push({n:n,dn:t,f:f});occ[n.b+','+n.pos+','+t]=1;fsum+=f;fn++;}else fails.push(n);});
      for(var x=0;x<fails.length&&ok;x++){
        var n=fails[x],t0=SO4.indexOf(MT[n.sn]),a0=OA4[n.sn]+n.v+st+12*oc,got=null,gc=1e9,prev=null;
        place.forEach(function(p){if(DT[p.n.sn])return;if(p.n.b<n.b||(p.n.b===n.b&&p.n.pos<n.pos)){if(!prev||p.n.b>prev.n.b||(p.n.b===prev.n.b&&p.n.pos>prev.n.pos))prev=p;}});
        [0,1,2,3,4,5].reduce(function(acc,ix){return acc.concat([[ix,0],[ix,12],[ix,-12]]);},[]).forEach(function(c){var ix=c[0];if(ix<0||ix>5)return;var t=SO4[ix];if(sNames.indexOf(t)<0||da.indexOf(t)>=0)return;var f=a0+c[1]-OA4[t];if(f<0||f>21||occ[n.b+','+n.pos+','+t])return;if(mapped.some(function(o){return Math.abs(ix-SO4.indexOf(DT[o]))>Math.max(1,Math.abs(SO4.indexOf(n.sn)-SO4.indexOf(o)));}))return;var cost=(prev?Math.abs(f-prev.f):f)+Math.abs(ix-t0)+(c[1]?0.5:0);if(cost<gc){gc=cost;got={dn:t,f:f};}});
        if(!got){ok=false;break;}
        place.push({n:n,dn:got.dn,f:got.f});occ[n.b+','+n.pos+','+got.dn]=1;pen+=2;fsum+=got.f;fn++;
      }
      if(!ok)continue;
      mel.forEach(function(m){mapped.forEach(function(o){var od=Math.abs(SO4.indexOf(m)-SO4.indexOf(o)),nd=Math.abs(SO4.indexOf(MT[m])-SO4.indexOf(DT[o]));pen+=3*Math.abs(od-nd);});});
      mapped.forEach(function(o){pen+=0.5*Math.abs(SO4.indexOf(DT[o])-SO4.indexOf(o))+0.8*DF[o];});
      var avg=fn?fsum/fn:0;pen+=4*Math.abs(oc)+0.15*avg+(avg>12?0.6*(avg-12):0);
      if(!best||pen<best.pen)best={pen:pen,place:place,MT:MT,DT:DT};
    }
  });
  if(!best)return null;
  var idx={};best.place.forEach(function(p){idx[p.n.b+','+p.n.sn+','+p.n.pos]=p;});
  return{drone:true,idx:idx,MT:best.MT,DT:best.DT};
}
function txBlock(lines,st,tkP,uC){
  var result=lines.slice();
  var i=0;
  while(i<lines.length){
    var line=lines[i].replace(/[\u2013\u2014\u2015\u2212]/g,'-');
    if(!/^\s*[EADGBbe]\s*\|/.test(line)){i++;continue;}
    var run=[];
    while(i<lines.length){
      var l=lines[i].replace(/[\u2013\u2014\u2015\u2212]/g,'-');
      if(!/^\s*[EADGBbe]\s*\|/.test(l))break;
      var m=l.match(/^(\s*[EADGBbe]\s*\|)(.*?)(\s*)$/s);
      var sn=l.match(/^\s*([EADGBbe])\s*\|/)[1];
      var sp=splitBars(m[2]);
      run.push({idx:i,prefix:m[1],segs:sp.tabSegs,annotation:sp.annotation,trail:m[3],sn:sn});
      i++;
    }
    if(!run.length)continue;
    var nb=run[0].segs.length;
    var out=run.map(function(){return[];});
    var bN=run.map(function(p){return p.sn;}),allBars=[];
    for(var b0=0;b0<nb;b0++)allBars.push(run.map(function(p){return p.segs[b0]||'';}));
    var runSh=findShift(allBars,bN,st);
    var runDr=runSh?null:findDrone(allBars,bN,st);
    for(var b=0;b<nb;b++){
      var bS=allBars[b],sh=runDr?{dr:runDr,b:b}:(runSh||findShift([bS],bN,st));
      var res=transposeBar(bS,bN,st,tkP,uC,sh);
      run.forEach(function(_,li){out[li].push(res[li]);});
    }
    run.forEach(function(p,li){
      result[p.idx]=p.prefix+out[li].join('|')+p.annotation+p.trail;
    });
  }
  return result;
}
function isSectionHdr(line){
  if(!line.trim())return false;
  if(/^\s*[EADGBbe]\s*\|/.test(line))return false;
  if(!/^[A-Za-z]/.test(line.trim()))return false;
  return true;
}
function renderToHTML(lines,isOriginal){
  var sections=[],secIdx=0;
  while(lines.length&&!lines[0].trim())lines=lines.slice(1);
  var frag=document.createDocumentFragment();
  function setI(el,prop,val){el.style.setProperty(prop,val,'important');}
  lines.forEach(function(line){
    var el;
    if(isSectionHdr(line)){
      var id='eg-sec-'+(secIdx++);
      sections.push({name:line.trim(),id:id});
      el=document.createElement('div');
      el.id=id;
      setI(el,'font-weight','700');
      setI(el,'font-size','.82rem');
      setI(el,'letter-spacing','.1em');
      setI(el,'text-transform','uppercase');
      setI(el,'color','#e8e4dc');
      setI(el,'margin-top',secIdx===1?'0':'14px');
      setI(el,'margin-bottom','4px');
      setI(el,'padding-top','4px');
      setI(el,'display','block');
      setI(el,'font-family','system-ui,-apple-system,sans-serif');
      setI(el,'white-space','normal');
      el.textContent=line.trim();
      frag.appendChild(el);
    } else if(!line.trim()){
      el=document.createElement('div');
      setI(el,'display','block');
      setI(el,'height','1em');
      el.textContent=' ';
      frag.appendChild(el);
    } else {
      el=document.createElement('span');
      setI(el,'white-space','pre');
      setI(el,'display','block');
      setI(el,'font-family','Courier New,Courier,monospace');
      setI(el,'color','#e8e4dc');
      el.textContent=line;
      frag.appendChild(el);
    }
  });
  return{frag:frag,sections:sections};
}
function egMaxH(outEl){var vh=innerHeight;try{if(window.top!==window&&window.top.innerHeight)vh=window.top.innerHeight;}catch(e){}outEl.style.setProperty('max-height',Math.round(Math.min(1000,vh*0.85))+'px','important');}
function egCols(outEl){
  try{var cs=getComputedStyle(outEl),pr=document.createElement('span');pr.textContent='MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM';pr.setAttribute('style','position:absolute;visibility:hidden;white-space:pre;font-family:Courier New,Courier,monospace;font-size:'+cs.fontSize);outEl.appendChild(pr);var cw=pr.getBoundingClientRect().width/50;outEl.removeChild(pr);
  var w=outEl.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(!cw||w<=0)return 0;return Math.floor(w/cw)-1;}catch(e){return 0;}
}
function egWrap(lines,cols){
  if(!cols||cols<16)return lines;
  var out=[],i=0,TL=/^\s*[EADGBbe]\s*\|/;
  while(i<lines.length){
    if(!TL.test(lines[i])){out.push(lines[i]);i++;continue;}
    var blk=[];while(i<lines.length&&TL.test(lines[i]))blk.push(lines[i++]);
    var parts=blk.map(function(l){var m=l.match(/^(\s*[EADGBbe]\s*\|)(.*?)\s*$/);var sp=splitBars(m[2]);var segs=sp.tabSegs.slice(),closed=segs.length>1&&segs[segs.length-1]==='';if(closed)segs.pop();return{pre:m[1],segs:segs,closed:closed,an:sp.annotation};});
    var full=Math.max.apply(null,blk.map(function(l){return l.replace(/\s+$/,'').length;}));
    var nb=parts[0].segs.length;
    if(full<=cols||nb<2||!parts.every(function(p){return p.segs.length===nb;})){out=out.concat(blk);continue;}
    var pw=Math.max.apply(null,parts.map(function(p){return p.pre.length;})),bw=[];
    for(var b=0;b<nb;b++)bw.push(Math.max.apply(null,parts.map(function(p){return p.segs[b].length;})));
    var chunks=[],cur=[],w=pw;
    for(var b2=0;b2<nb;b2++){if(cur.length&&w+bw[b2]+1>cols){chunks.push(cur);cur=[];w=pw;}cur.push(b2);w+=bw[b2]+1;}
    if(cur.length)chunks.push(cur);
    if(chunks.length>1){var K=chunks.length,INF=1e9,cost=[],from=[];
      var wd=function(x,y){var w3=pw;for(var q=x;q<y;q++)w3+=bw[q]+1;return w3;};
      for(var k=0;k<=K;k++){cost.push([]);from.push([]);for(var e=0;e<=nb;e++){cost[k].push(INF);from[k].push(-1);}}
      cost[0][0]=0;
      for(var k2=1;k2<=K;k2++)for(var e2=1;e2<=nb;e2++)for(var s2=k2-1;s2<e2;s2++){if(cost[k2-1][s2]>=INF)continue;var ww=wd(s2,e2);if(ww>cols&&e2-s2>1)continue;var sl=cols-ww,c=cost[k2-1][s2]+sl*sl;if(c<cost[k2][e2]){cost[k2][e2]=c;from[k2][e2]=s2;}}
      if(cost[K][nb]<INF){var bal=[],e3=nb;for(var k3=K;k3>0;k3--){var s3=from[k3][e3],g=[];for(var q2=s3;q2<e3;q2++)g.push(q2);bal.unshift(g);e3=s3;}chunks=bal;}}
    chunks.forEach(function(ch,ci){
      if(ci)out.push('');
      var last=ci===chunks.length-1;
      parts.forEach(function(p){
        var pre=p.pre;while(pre.length<pw)pre=pre.replace('|',' |');
        var body=ch.map(function(b3){var sg=p.segs[b3];while(sg.length<bw[b3])sg+='-';return sg;}).join('|');
        out.push(pre+body+((!last||p.closed)?'|':'')+(last?p.an:''));
      });
    });
  }
  return out;
}
function egShort(n){var s=n.replace(/\s*\([^)]*\)?/g,'');var t=s.replace(/\s+-\s+["\u201C][^"\u201D]*["\u201D]\.{0,3}/g,'');if(t!==s)t=t.replace(/(\d)\s+([A-Z]{3,})/,'$1 & $2');s=t.replace(/\s+-\s+.*$/,'').replace(/\s{2,}/g,' ').trim();return s||n;}
function buildNav(sections,outEl){
  var existing=outEl.parentNode.querySelector('.eg-nav');
  if(existing)existing.parentNode.removeChild(existing);
  if(sections.length<2)return;var __sl=sections.map(function(s){return egShort(s.name)}),__cn={},__ci=0;__sl.forEach(function(l){__cn[l]=(__cn[l]||0)+1});var __fl=[],__fc={};__sl.forEach(function(l,k){var f=__cn[l]>1?(sections[k].name.replace(/\s*\([^)]*\)?/g,'').replace(/\s{2,}/g,' ').trim()||sections[k].name):l;__fl.push(f);__fc[f]=(__fc[f]||0)+1});var __oc={};__fl=__fl.map(function(f){if(__fc[f]>1){__oc[f]=(__oc[f]||0)+1;return __oc[f]>1?f+' ('+__oc[f]+(__oc[f]===2?'nd':__oc[f]===3?'rd':'th')+')':f}return f});
  var nav=document.createElement('div');
  nav.className='eg-nav';
  var btnStyle='font-size:.72rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;padding:4px 10px;border-radius:20px;border:1px solid #444;background:transparent;color:#888;cursor:pointer;white-space:nowrap;margin:0;font-family:system-ui,-apple-system,sans-serif';
  sections.forEach(function(sec){
    var btn=document.createElement('button');
    btn.setAttribute('style',btnStyle);
    var __lab=__fl[__ci],__m=__lab.match(/^(.*) \((\d+(?:nd|rd|th))\)$/);if(__m){btn.textContent=__m[1]+' ';var __o=document.createElement('span');__o.style.setProperty('text-transform','none','important');__o.textContent='('+__m[2]+')';btn.appendChild(__o);}else btn.textContent=__lab;__ci++;
    btn.onmouseover=function(){this.style.background='#22ffde';this.style.color='#111';this.style.borderColor='#22ffde';};
    btn.onmouseout=function(){this.style.background='transparent';this.style.color='#888';this.style.borderColor='#444';};
    btn.onclick=function(){
      var el=outEl.querySelector('#'+sec.id);
      if(el){
        var top=el.offsetTop-outEl.offsetTop-12;
        outEl.scrollTo({top:Math.max(0,top),behavior:'smooth'});
        egFlash(el);
      }
    };
    nav.appendChild(btn);
  });
  nav.setAttribute('style','display:flex;flex-wrap:wrap;gap:6px;padding:10px 0 8px;border-bottom:1px solid #333;margin-bottom:10px');
  outEl.parentNode.insertBefore(nav,outEl);
}
var egFlashT=null,egFlashEls=[];
function egFlashSet(x,on,anim){
  function p(k,v){x.style.setProperty(k,v,'important');}
  p('transition',anim?'background-color 1.2s ease,box-shadow 1.2s ease,color 1.2s ease':'none');
  p('margin-left','-10px');p('margin-right','-10px');p('padding-left','10px');p('padding-right','10px');
  p('background-color',on?'rgba(34,255,222,.13)':'rgba(34,255,222,0)');
  p('box-shadow',on?'inset 3px 0 0 #22ffde':'inset 3px 0 0 rgba(34,255,222,0)');
  if(x.id&&x.id.indexOf('eg-sec-')===0){p('color',on?'#22ffde':'#e8e4dc');p('margin-bottom','0');p('padding-bottom','4px');}
}
function egFlash(el){
  if(egFlashT){clearTimeout(egFlashT);egFlashEls.forEach(function(x){egFlashSet(x,false,false);});}
  var items=[el],n=el.nextElementSibling;
  while(n&&!(n.id&&n.id.indexOf('eg-sec-')===0)){items.push(n);n=n.nextElementSibling;}
  while(items.length>1&&!items[items.length-1].textContent.trim())items.pop();
  egFlashEls=items;
  items.forEach(function(x){egFlashSet(x,true,false);});
  void el.offsetWidth;
  egFlashT=setTimeout(function(){items.forEach(function(x){egFlashSet(x,false,true);});egFlashT=null;},900);
}
function render(){
  var part=document.querySelector('.eg-part').value;
  var tk=document.querySelector('.eg-key').value;
  var origCapo=part==='EG1'?C.C1:C.C2;
  var userCapo=parseInt(document.querySelector('.eg-user-capo').value,10);
  var raw=C[part]||'';
  var f=nti(C.k),t=nti(tk);
  if(f<0||t<0){f=0;t=0;}
  var keySt=t-f;if(keySt>6)keySt-=12;if(keySt<-6)keySt+=12;
  var totalSt=keySt+(origCapo-userCapo);
    var cb=document.querySelector('.eg-cap-badge');
  if(userCapo>0){cb.style.display='';document.querySelector('.eg-cap-num').textContent=userCapo;}
  else cb.style.display='none';
  var pl=part==='EG1'?'Electric Guitar 1':'Electric Guitar 2';
  var lb=document.querySelector('.eg-tab-label');lb.textContent=pl+' \u2014 '+(totalSt===0?'':'transposed to ');var ksp=document.createElement('span');ksp.style.setProperty('text-transform','none','important');ksp.textContent=totalSt===0?C.k:tk;lb.appendChild(ksp);if(totalSt===0)lb.appendChild(document.createTextNode(' (original)'));
  var csS=document.querySelector('.eg-chord-section');
  if(part==='EG2'){
    var tkIdx=nti(tk),si2=((tkIdx-userCapo)%12+12)%12;
    var csD=CS[SH[si2]]||{};
    var csM=csD.shapes||'',csA=csD.alts||'';
    if(csM||csA){csS.style.display='';document.querySelector('.eg-cs-main').textContent=csM||'(none)';document.querySelector('.eg-cs-alt').textContent=csA||'(none)';}
    else csS.style.display='none';
  }else csS.style.display='none';
  var outEl=document.querySelector('.eg-output'),stEl=document.querySelector('.eg-status');egMaxH(outEl);
  if(!raw.trim()){outEl.textContent='No tab loaded.';outEl.className='eg-output';stEl.textContent='';stEl.className='eg-status';return;}
  var capMsg=userCapo>0?' \u00b7 Capo '+userCapo:'';
  if(totalSt===0){
    var rh=renderToHTML(egWrap(raw.split('\n'),egCols(outEl)),true);outEl.innerHTML='';outEl.appendChild(rh.frag);outEl.className='eg-output eg-original';buildNav(rh.sections,outEl);
    stEl.textContent='Showing original tab in '+C.k+capMsg+'.';stEl.className='eg-status eg-match';
  }else{
    var res=txBlock(raw.split('\n'),totalSt,nti(tk),userCapo);
    var rh2=renderToHTML(egWrap(res,egCols(outEl)),false);outEl.innerHTML='';outEl.appendChild(rh2.frag);outEl.className='eg-output';buildNav(rh2.sections,outEl);
    var dir=totalSt>0?'up':'down';
    stEl.textContent='Transposed '+Math.abs(totalSt)+' semitone'+(Math.abs(totalSt)!==1?'s':'')+' '+dir+' from '+C.k+' \u2192 '+tk+capMsg+'.';
    stEl.className='eg-status eg-transposed';
  }
  egTip(totalSt,tk,origCapo,userCapo);
}
var SN=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
function egMd(n){return((n%12)+12)%12;}
function egTip(totalSt,tk,origCapo,userCapo){
  var old=document.querySelector('.eg-capo-tipwrap');if(old)old.parentNode.removeChild(old);
  if(!totalSt||egBasic())return;
  var t=nti(tk);if(t<0)return;
  var origShape=egMd(nti(C.k)-origCapo),need=egMd(t-origShape),cap=null,msg=null;
  if(need<=maxCap&&need!==userCapo){cap=need;msg='Play it as written: '+(need?'Capo '+need:'No capo')+' ('+SN[origShape]+' shapes)';}
  else if([0,2,4,7,9].indexOf(egMd(t-userCapo))<0){
    var best=null;[7,0,2,9,4].forEach(function(pc){var c=egMd(t-pc);if(c<=7&&c!==userCapo&&(best===null||c<best.c))best={c:c,pc:pc};});
    if(best){cap=best.c;msg='Easier: '+(best.c?'Capo '+best.c:'No capo')+', '+SN[best.pc]+' shapes';}
  }
  if(cap===null)return;
  var b=document.createElement('button');b.type='button';b.className='eg-capo-tip';b.textContent=msg+' '+String.fromCharCode(8594);
  b.setAttribute('style','display:inline-block;margin:6px 0 0 8px;font-size:.72rem;font-weight:600;letter-spacing:.03em;padding:4px 12px;border-radius:20px;border:1px solid #22ffde;background:transparent;color:#22ffde;cursor:pointer;font-family:system-ui,-apple-system,sans-serif;line-height:1.3');
  b.onmouseover=function(){this.style.background='#22ffde';this.style.color='#111';};
  b.onmouseout=function(){this.style.background='transparent';this.style.color='#22ffde';};
  b.onclick=function(){cs2.value=String(cap);egSave(true);render();};
  var lb=document.querySelector('.eg-tab-label');if(!lb)return;
  var w=document.createElement('div');w.className='eg-capo-tipwrap';w.setAttribute('style','display:block;margin:-2px 0 8px');b.style.marginLeft='0';w.appendChild(b);
  var an=document.querySelector('.eg-nav')||document.querySelector('.eg-output');an.parentNode.insertBefore(w,an);
}
var EGK='egInstaTab:'+location.pathname;
function egBasic(){try{var k=document.querySelector('.eg-key'),g=k&&(k.closest('.egcg')||k.parentNode);return !g||getComputedStyle(g).display==='none';}catch(e){return true;}}
function egLoad(){try{return JSON.parse(localStorage.getItem(EGK)||'null');}catch(e){return null;}}
function egSave(withCap){if(egBasic())return;try{var p=egLoad()||{};p.k=document.querySelector('.eg-key').value;p.part=document.querySelector('.eg-part').value;p.cap=p.cap||{};if(withCap)p.cap[p.part]=cs2.value;localStorage.setItem(EGK,JSON.stringify(p));}catch(e){}}
function egHasOpt(sel,v){for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===String(v))return true;return false;}
function egApplyCap(){var p=egBasic()?null:egLoad(),pt=document.querySelector('.eg-part').value;if(p&&p.cap&&p.cap[pt]!=null&&egHasOpt(cs2,p.cap[pt]))cs2.value=String(p.cap[pt]);}
function egCopy(){
  var t=document.querySelector('.eg-output').innerText;if(!t)return;
  navigator.clipboard.writeText(t).then(function(){var b=document.querySelector('.eg-copy-btn');b.textContent='Copied!';b.classList.add('eg-copied');setTimeout(function(){b.textContent='Copy';b.classList.remove('eg-copied');},2000);});
}
document.querySelector('.eg-orig-key').textContent=C.k;
var ks=document.querySelector('.eg-key');
AK.forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=k;if(k===C.k)o.selected=true;ks.appendChild(o);});
var cs2=document.querySelector('.eg-user-capo');
var maxCap=Math.max(7,C.C1||0,C.C2||0);for(var ci=0;ci<=maxCap;ci++){var co=document.createElement('option');co.value=ci;co.textContent=ci===0?'No Capo':'Capo '+ci;cs2.appendChild(co);}
function uDC(){var part=document.querySelector('.eg-part').value;cs2.value=part==='EG1'?C.C1:C.C2;}
(function(){var p=egBasic()?null:egLoad();if(!p)return;var pe=document.querySelector('.eg-part');if(p.part&&egHasOpt(pe,p.part))pe.value=p.part;if(p.k&&egHasOpt(ks,p.k))ks.value=p.k;})();
(function(){var st=document.querySelector('.eg-status'),hd=document.querySelector('.eg-tab-header');if(st&&hd&&hd.parentNode)hd.parentNode.insertBefore(st,hd.nextSibling);})();
uDC();egApplyCap();
(function(){var lastC=-1,tm=null;window.addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){var c=egCols(document.querySelector('.eg-output'));egMaxH(document.querySelector('.eg-output'));if(c!==lastC){lastC=c;render();}},200);});setTimeout(function(){lastC=egCols(document.querySelector('.eg-output'));},0);})();
document.querySelector('.eg-part').addEventListener('change',function(){uDC();egApplyCap();egSave(false);render();});
document.querySelector('.eg-key').addEventListener('change',function(ev){if(ev&&ev.isTrusted===false)uDC();else egSave(false);render();});
cs2.addEventListener('change',function(){egSave(true);render();});
render();
})();

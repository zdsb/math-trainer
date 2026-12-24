const pt=(p)=>p.join(','), line=(a,b,c='edge')=>`<line class="${c}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
const label=(x,y,t,c='',anchor='middle')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${anchor}">${t}</text>`;
const dot=(p,c='point',r=4)=>`<circle class="${c}" cx="${p[0]}" cy="${p[1]}" r="${r}"/>`;
const poly=(ps,c='blue')=>`<polygon class="${c}" points="${ps.map(pt).join(' ')}"/>`;
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function points(a,angle,scale=1,cx=250,cy=165){let l=a*scale,dx=l*Math.cos(rad(angle)),dy=l*Math.sin(rad(angle));let A=[cx-(l+dx)/2,cy+dy/2],B=[A[0]+l,A[1]],D=[A[0]+dx,A[1]-dy],C=[B[0]+dx,B[1]-dy];return [A,B,C,D]}
function squareMark(o,u,v,size=10,c='edge'){let len=p=>Math.hypot(p[0],p[1]),unit=p=>p.map(x=>x/len(p)*size),a=unit(u),b=unit(v);return `<polyline class="${c}" stroke-width="1.4" points="${pt([o[0]+a[0],o[1]+a[1]])} ${pt([o[0]+a[0]+b[0],o[1]+a[1]+b[1]])} ${pt([o[0]+b[0],o[1]+b[1]])}"/>`}
function tick(a,b){let m=mid(a,b),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return line([m[0]-dy/l*6,m[1]+dx/l*6],[m[0]+dy/l*6,m[1]-dx/l*6])}


function labelSize(text,cls=''){let size=cls==='angle-value'?22:24;let width=[...String(text)].reduce((s,c)=>s+(/[ iІ.,:;]/.test(c)?.34:/[MWЖШЩЮ∠]/.test(c)?.94:/[0-9]/.test(c)?.66:.83)*size,0);return [Math.ceil(width+12),size+15]}
function overlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function placeLabels(items,anchors=[],width=500,height=330){
 let occupied=anchors.map(p=>({x:p[0]-12,y:p[1]-12,w:24,h:24})),out=[];
 for(let item of items){let [w,h]=labelSize(item.text,item.cls),[px,py]=item.preferred, candidates=[];
  const add=(x,y)=>{x=clamp(x,w/2+5,width-w/2-5);y=clamp(y,h/2+5,height-h/2-5);let b={x:x-w/2,y:y-h/2,w,h};if(!occupied.some(o=>overlaps(o,b)))candidates.push({x,y,b,score:(x-px)**2+(y-py)**2})};
  add(px,py);
  if(!candidates.length){for(let r=12;r<=144&&!candidates.length;r+=12)for(let i=0;i<24;i++){let angle=i*Math.PI/12;add(px+r*Math.cos(angle),py+r*Math.sin(angle))}}
  if(!candidates.length){for(let y=h/2+5;y<=height-h/2-5;y+=8)for(let x=w/2+5;x<=width-w/2-5;x+=8)add(x,y)}
  if(!candidates.length)throw new Error('Не вдалося розмістити позначення: '+item.text);
  candidates.sort((a,b)=>a.score-b.score);let c=candidates[0];occupied.push(c.b);out.push({...item,...c});
 }return out
}
function renderLabels(items,anchors=[],width=500,height=330){
 const placed=placeLabels(items,anchors,width,height);let leaders='',texts='';
 for(let p of placed){let {x,y,b,anchor,text,cls}=p;if(anchor){let dx=x-anchor[0],dy=y-anchor[1],distance=Math.hypot(dx,dy);if(distance>27){let scale=Math.min((b.w/2+2)/Math.max(.001,Math.abs(dx)),(b.h/2+2)/Math.max(.001,Math.abs(dy)));if(scale<.99)leaders+=line(anchor,[x-dx*scale,y-dy*scale],'label-leader')}}
  texts+=`<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" dominant-baseline="central" text-anchor="middle" class="${cls||''}" data-label-box="${[b.x,b.y,b.w,b.h].map(n=>n.toFixed(2)).join(',')}">${text}</text>`
 }return '<g class="diagram-labels">'+leaders+texts+'</g>'
}
function rhombusMarkup(ps,opts={}){
 const [A,B,C,D]=ps,O=mid(A,C),H=[D[0],A[1]],sameAH=Math.hypot(H[0]-A[0],H[1]-A[1])<.1;
 let h='',items=[],anchors=[],stage=opts.stage??4,full=stage===4;
 const add=(text,preferred,anchor=null,cls='')=>items.push({text,preferred,anchor,cls});
 const vertex=(p,i)=>{let dx=p[0]-O[0],dy=p[1]-O[1],l=Math.max(1,Math.hypot(dx,dy));anchors.push(p);h+=dot(p);let outward=[p[0]+dx/l*34,p[1]+dy/l*34];add(i===0&&opts.height&&sameAH?'A = H':'ABCD'[i],outward,p,i===0&&opts.height&&sameAH?'labelh':'')};
 if(opts.grid){for(let x=20;x<500;x+=20)h+=line([x,0],[x,330],'grid');for(let y=10;y<330;y+=20)h+=line([0,y],[500,y],'grid')}
 if(full)h+=poly(ps);else {h+=line(A,B);if(stage>=1)h+=line(A,D);if(stage>=2)h+=line(B,C,'diag2');if(stage>=3)h+=line(D,C,'diag1')}
 if(opts.labels!==false){vertex(A,0);vertex(B,1);if(full||stage>=2)vertex(C,2);if(full||stage>=1)vertex(D,3)}
 if(opts.diags){h+=line(A,C,'diag1')+line(B,D,'diag2')+squareMark(O,[A[0]-O[0],A[1]-O[1]],[B[0]-O[0],B[1]-O[1]],11,'edge')+dot(O,'point',4);anchors.push(O);add('O',[O[0]+29,O[1]-30],O)}
 if(opts.height){if(H[0]<A[0])h+=line(H,A,'height');if(H[0]>B[0])h+=line(B,H,'height');h+=line(D,H,'height')+squareMark(H,[0,-1],[1,0],9,'height')+dot(H,'point',4);if(!sameAH){anchors.push(H);add('H',[H[0],H[1]+32],H,'labelh')}let m=mid(D,H);add(opts.heightLabel||'h',[m[0]-28,m[1]],m,'labelh')}
 if(opts.ticks){if(full)ps.forEach((p,i)=>h+=tick(p,ps[(i+1)%4]));else if(stage>=1)h+=tick(A,B)+tick(A,D)}

 if(opts.sideText){let m=mid(C,D);add(opts.sideText,[m[0],m[1]-34],m)}
 if(opts.diags&&opts.diagLabels){let p=mid(A,O),q=mid(B,O);add(opts.diagLabels[0],[p[0]-28,p[1]-25],p,'label1');add(opts.diagLabels[1],[q[0]+28,q[1]+25],q,'label2')}
 if(opts.customAngle)add(opts.customAngle,[250,24],null,'angle-value');
 if(opts.center)add(opts.center,[250,306]);
 if(opts.angles||opts.firstAngle){
  ps.forEach((p,i)=>{if(opts.firstAngle&&i!==0)return;let angle=i%2===0?opts.angle:180-opts.angle;

   const offsetY=i<2?61:-61,offsetX=i===0||i===3?-48:48;
   add('∠'+'ABCD'[i]+' = '+fmt(angle)+'°',[p[0]+offsetX,p[1]+offsetY],p,'angle-value')
  })
 }
 if(opts.handles){[1,3].forEach(i=>{let p=ps[i];h+=`<circle data-vertex="${i}" tabindex="0" role="slider" aria-label="Вершина ${'ABCD'[i]}" aria-valuemin="${i===1?3:30}" aria-valuemax="${i===1?12:150}" aria-valuenow="${i===1?opts.sideValue:opts.angle}" class="handle" cx="${p[0]}" cy="${p[1]}" r="10"/>`})}
 let map=full?geoMap(ps):{A,B,...(stage>=1?{D}:{}),...(stage>=2?{C}:{})};
 return h+renderLabels(items,anchors)+geoMarker(map)
}
function fitPoints(a,angle,width=500,height=330,padX=55,padY=50){let sc=Math.min((width-2*padX)/(a*(1+Math.abs(Math.cos(rad(angle))))),(height-2*padY)/(a*Math.sin(rad(angle))));return points(a,angle,sc,width/2,height/2)}
function geoMarker(map){return '<g data-geo-points="'+encodeURIComponent(JSON.stringify(map))+'"></g>'}
function geoMap(ps){let [A,B,C,D]=ps;return {A,B,C,D,O:mid(A,C),H:[D[0],A[1]]}}
function diagram(opts={},a=8,angle=60){return `<svg class="diagram" viewBox="0 0 500 330" role="img" aria-label="Креслення ромба ABCD">${rhombusMarkup(fitPoints(a,angle),{angle,ticks:true,...opts})}</svg>`}

function initGeometryLinks(){
const GEO_ALIASES={a:'CD',h:'DH','d₁':'AC','d₂':'BD',α:'∠A',β:'∠B',P:'ABCD',S:'area'};
const GEO_RE=/(?<![\p{L}])(?:∠\s*[ABCDOH]{1,3}(?![\p{L}])|(?:[Кк]ут(?:а|у|ом|і|и|ів)?)\s+[ABCDOH]{1,3}(?![\p{L}])|[ABCDOH]{1,4}(?![\p{L}])|d[₁₂]|[ahPSαβ](?![\p{L}]))/gu;
function geoKey(token,context='',index=0){let t=token.trim();if(/^[ABCD]$/.test(t)&&/(?:[Кк]ути|[Кк]утів)\s+(?:[ABCD](?:\s*,\s*|\s+[іийта]+\s+))*$/.test(context.slice(0,index)))return '∠'+t;if(/^[Кк]ут/u.test(t))return '∠'+t.split(/\s+/).at(-1);if(t.startsWith('∠'))return t.replace(/\s/g,'');return GEO_ALIASES[t]||t}
function svgFor(el){let container=el.closest('.card,.hero');let svg=container?.querySelector('svg.diagram:has([data-geo-points])');if(svg)return svg;if(container?.querySelector('[data-experiment]'))return $('lab-svg');return null}
function geometryOf(svg){let m=svg?.querySelector('[data-geo-points]');if(!m)return null;try{return JSON.parse(decodeURIComponent(m.getAttribute('data-geo-points')))}catch{return null}}
function anglePoints(k,m){let t=k.slice(1);if(t.length===1&&'ABCD'.includes(t)){let i='ABCD'.indexOf(t);t='ABCD'[(i+3)%4]+t+'ABCD'[(i+1)%4]}if(t.length!==3||!m[t[0]]||!m[t[1]]||!m[t[2]])return null;return [m[t[0]],m[t[1]],m[t[2]]]}
function isGeo(k,m){if(!m)return false;if(k.startsWith('∠'))return !!anglePoints(k,m);if(k==='area'||k==='ABCD')return 'ABCD'.split('').every(c=>m[c]);if(k.length===1)return !!m[k];return k.length===2&&k[0]!==k[1]&&!!m[k[0]]&&!!m[k[1]]}
function arcMarkup(a,o,b){let u=[a[0]-o[0],a[1]-o[1]],v=[b[0]-o[0],b[1]-o[1]],l=Math.hypot(...u),n=Math.hypot(...v);if(l<.01||n<.01)return '';let start=Math.atan2(u[1],u[0]),end=Math.atan2(v[1],v[0]),delta=Math.atan2(Math.sin(end-start),Math.cos(end-start)),r=Math.min(42,l*.48,n*.48);if(Math.abs(delta)<.001)return '';let p=[o[0]+r*Math.cos(start),o[1]+r*Math.sin(start)],q=[o[0]+r*Math.cos(start+delta),o[1]+r*Math.sin(start+delta)];return `<path class="geo-arc" d="M ${pt(o)} L ${pt(p)} A ${r} ${r} 0 0 ${delta>=0?1:0} ${pt(q)} Z"/>`}
function highlightMarkup(k,m){if(!isGeo(k,m))return '';if(k.startsWith('∠')){let [a,o,b]=anglePoints(k,m);return line(o,a,'geo-highlight')+line(o,b,'geo-highlight')+arcMarkup(a,o,b)+dot(o,'geo-dot',6)}if(k==='area')return poly('ABCD'.split('').map(c=>m[c]),'geo-region');if(k==='ABCD')return poly('ABCD'.split('').map(c=>m[c]),'geo-highlight');if(k.length===1){let p=m[k];return dot(p,'geo-dot',10)}let a=m[k[0]],b=m[k[1]];return line(a,b,'geo-highlight')+dot(a,'geo-dot',6)+dot(b,'geo-dot',6)}
let activeRef=null,activeSvg=null,pinnedRef=null;
function clearHighlight(){activeSvg?.querySelector('.geo-overlay')?.remove();activeRef?.classList.remove('geo-active');activeRef=null;activeSvg=null}
function showHighlight(ref){let svg=svgFor(ref),m=geometryOf(svg),k=ref.dataset.geoRef;if(!isGeo(k,m))return;clearHighlight();let layer=document.createElementNS('http://www.w3.org/2000/svg','g');layer.setAttribute('class','geo-overlay');layer.setAttribute('aria-hidden','true');layer.innerHTML=highlightMarkup(k,m);svg.insertBefore(layer,svg.querySelector(".diagram-labels"));activeSvg=svg;activeRef=ref;ref.classList.add('geo-active')}
function linkGeometry(){let walker=document.createTreeWalker($('main'),NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(let node of nodes){let par=node.parentElement;if(!par||par.closest('svg,button,select,input,textarea,script,style,.geo-ref,.geo-help'))continue;let svg=svgFor(par),m=geometryOf(svg);if(!m)continue;let str=node.nodeValue,ms=[...str.matchAll(GEO_RE)].filter(x=>isGeo(geoKey(x[0],str,x.index),m));if(!ms.length)continue;let frag=document.createDocumentFragment(),pos=0;for(let match of ms){frag.append(document.createTextNode(str.slice(pos,match.index)));let ref=document.createElement('span');ref.className='geo-ref';ref.tabIndex=0;ref.setAttribute('role','button');ref.dataset.geoRef=geoKey(match[0],str,match.index);ref.setAttribute('title','Показати на кресленні: '+match[0]);ref.setAttribute('aria-label','Показати на кресленні: '+match[0]);ref.textContent=match[0];frag.append(ref);pos=match.index+match[0].length}frag.append(document.createTextNode(str.slice(pos)));node.replaceWith(frag)}}
function targetRef(e){return e.target.closest?.('.geo-ref')||null}
$('main').addEventListener('pointerover',e=>{let r=targetRef(e);if(r&&r!==activeRef)showHighlight(r)});
$('main').addEventListener('pointerout',e=>{let r=targetRef(e);if(r&&r!==pinnedRef&&!r.contains(e.relatedTarget)&&r!==document.activeElement)clearHighlight()});
$('main').addEventListener('focusin',e=>{let r=targetRef(e);if(r)showHighlight(r)});
$('main').addEventListener('focusout',e=>{let r=targetRef(e);if(r&&r!==pinnedRef)clearHighlight()});
$('main').addEventListener('click',e=>{let r=targetRef(e);if(r){if(pinnedRef===r){pinnedRef=null;clearHighlight()}else{pinnedRef=r;showHighlight(r)}}else if(pinnedRef){pinnedRef=null;clearHighlight()}});
$('main').addEventListener('keydown',e=>{let r=targetRef(e);if(e.key==='Escape'){pinnedRef=null;clearHighlight()}else if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();r.click()}});
linkGeometry();
let pendingLinks=false;
const geoObserver=new MutationObserver(records=>{if(!records.some(r=>!r.target.closest?.('svg,.geo-ref')))return;if(pendingLinks)return;pendingLinks=true;requestAnimationFrame(()=>{pendingLinks=false;linkGeometry();if(activeRef&&!activeRef.isConnected){pinnedRef=null;clearHighlight()}})});
geoObserver.observe($('main'),{childList:true,subtree:true,characterData:true});


}

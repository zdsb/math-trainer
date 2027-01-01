'use strict';
window.FractionGraphics=(()=>{
 const palette=Object.freeze({first:'#4abb9e',second:'#80aaf2',answer:'#e8bd68',whole:'#ef626b',cut:'#101923',full:'#A68CE0',partial:'#B9C5CE',rest:'#354758'});
 const line=(x1,y1,x2,y2,c,w=1.5)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" vector-effect="non-scaling-stroke"/>';
 function division(x,y,end,first,second){
  if(!first&&!second)return line(x,y,x,end,palette.cut);
  const top='#f3cb48',bottom='#ff62b3',mid=(y+end)/2;
  return line(x,y,x,end,palette.cut,4)+(first&&second?line(x,y,x,mid,top,2.5)+line(x,mid,x,end,bottom,2.5):line(x,y,x,end,first?top:bottom,2.5));
 }
 function whole(x,y,end){
  const dot=t=>[8,4].map(w=>'<path d="M'+x+' '+t+'h0" stroke-linecap="round" stroke="'+(w===8?palette.whole:'#fff')+'" stroke-width="'+w+'" vector-effect="non-scaling-stroke"/>').join('');
  return line(x,y,x,end,palette.whole,3)+dot(y-4)+dot(end+4);
 }
 return Object.freeze({whole,line,palette,division});
})();

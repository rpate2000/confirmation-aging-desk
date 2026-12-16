const desks=['Toronto','London','Mumbai','Singapore'],products=['Bonds','Equities','ETFs'],base={minute:13,desk:-1,product:-1,sla:2,cap:40,policy:'age',near:2}, labels={minute:'Checkpoint',desk:'Desk',product:'Product',sla:'Minimum age',cap:'Review capacity',policy:'Review policy',near:'Near-cutoff window'};
const trade=i=>{let x=(i*104729+41217)%1000003,g=i%101,s=g%6;return [i,g%4,Math.floor(x/7)%3,s,10+x%10,1+Math.floor(x/31)%480,s+1+x%8,x%5===0?s+5+Math.floor(x/17)%6:99,x%9?s+12+x%8:99,x%3!==0]};
function state(t,k){let [i,d,p,s,c,v,r,a,f,m]=t;if(k<s)return ['Not booked',0];if(k>=f&&(k<a||k>=a+3))return ['Confirmed',0];if(k>=a)return [k<a+3?'Amendment reset':'Terms mismatch',k-a];if(k>=r&&!m)return ['Terms mismatch',k-s];return ['Awaiting reply',k-s]}
function calc(c){const evidence=[];for(let i=0;i<2400;i++){let t=trade(i);if((c.desk>=0&&c.desk!==t[1])||(c.product>=0&&c.product!==t[2]))continue;let [st,age]=state(t,c.minute);if(st==='Confirmed'||st==='Not booked'||age<c.sla)continue;evidence.push({id:i,name:st,age,left:t[4]-c.minute,value:t[5]*10000})}let sort=(a,b)=>c.policy==='age'?b.age-a.age||a.id-b.id:a.left-b.left||b.value-a.value||a.id-b.id;const ranked=evidence.slice().sort(sort).slice(0,c.cap);return {evidence,ranked,near:ranked.filter(r=>r.left<=c.near).length,value:ranked.reduce((sum,r)=>sum+r.value,0)}}
const csv=r=>['trade_id,state,age_slots,cutoff_slots,notional_units',...r.ranked.map(z=>[z.id,z.name,z.age,z.left,z.value].join(','))].join('\n');
if(typeof module!=='undefined')module.exports={trade,state,calc,csv,base};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id), options=(id,a)=>a.forEach(([v,t])=>$(id).add(new Option(t,v)));
options('minute',Array.from({length:20},(_,i)=>[i,i]));options('desk',desks.map((x,i)=>[i,x]));options('product',products.map((x,i)=>[i,x]));
let previous,current;
function reset(){for(let k in base)$(k).value=base[k];render('Reset')}
const nf=new Intl.NumberFormat('en');
function render(key){const config=Object.fromEntries(Object.keys(base).map(k=>[k,k==='policy'?$(k).value:Number($(k).value)])), r=calc(config);
let m=[['open exceptions',r.evidence.length],['selected reviews',r.ranked.length],['near or past cutoff',r.near],['selected notional units',r.value]];
$('totals').textContent=m.map(([k,v])=>nf.format(v)+' '+k).join(' · ');
$('change').textContent=key==='Reset'?'Baseline restored. Sample cohort; near-cutoff counts use the displayed window. '+m.map(([k,v])=>nf.format(v)+' '+k).join(' · ')+'.':( ['minute','desk','product'].includes(key)?'Scope: ':'Policy: ')+labels[key]+' → '+$(key).selectedOptions[0].text+'. '+(r.evidence.length===0?'No eligible evidence; selected outcomes are unavailable. ':previous?.empty?'Previous cohort was empty; not comparable. ':'')+m.map(([k,v],i)=>{const old=previous?.m[i][1]??v;return k+': '+nf.format(old)+' → '+nf.format(v)+' ('+(v===old?'unchanged':(v>old?'+':'')+nf.format(v-old))+')'}).join(' · ');
const bins=[['Past',x=>x<0],['Now',x=>!x],['1–2 slots',x=>x>=1&&x<=2],['3–5 slots',x=>x>=3&&x<=5],['6+ slots',x=>x>=6]], counts=bins.map(([n,f])=>[n,r.evidence.filter(x=>f(x.left)).length,r.ranked.filter(x=>f(x.left)).length]);const max=Math.max(1,...counts.map(x=>x[1]));
$('chart').innerHTML='<ul class="rows">'+counts.map(([n,a,b])=>'<li><strong>'+n+'</strong><div><div class="rail" aria-hidden="true"><span class="bar" style="width:'+a/max*100+'%"></span><span class="bar red" style="width:'+b/max*100+'%"></span></div><small>'+a+' open / '+b+' selected</small></div></li>').join('')+'</ul>';
$('queue').innerHTML=r.ranked.slice(0,8).map(t=>'<li><strong>#'+t.id+'</strong><span>'+t.name+' · '+t.age+' slots old · '+t.left+' slots to cutoff · '+nf.format(t.value)+' notional units</span></li>').join('');
$('empty').textContent=r.evidence.length?'':'No evidence matches these settings. Widen the scope or reduce the minimum age.';current=r;previous={m,empty:!r.evidence.length};}
Object.keys(base).forEach(k=>$(k).addEventListener('change',()=>render(k)));$('reset').onclick=reset;$('export').onclick=()=>{const u=URL.createObjectURL(new Blob([csv(current)],{type:'text/csv'})),a=document.createElement('a');a.href=u;a.download='confirmation-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};reset();
}

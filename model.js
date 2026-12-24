/* Virtual counting physics. No real source activity, dose or protection ratings are modeled. */
(function(root){
'use strict';
const LN2=Math.log(2);
function rng(seed){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^(n>>>15),1|n);t=t+Math.imul(t^(t>>>7),61|t)^t;return ((t^(t>>>14))>>>0)/4294967296}}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=x=>Number.isFinite(x);
const defaults={gm:{rate:35,bg:0.8,gate:30,tau:120,x:60},decay:{rate:35,bg:0.8,gate:15,half:156,x:0},stats:{rate:5,bg:0.8,gate:5,tau:0,x:0},beta:{rate:35,bg:0.8,gate:30,mu:4.5,range:0.65,x:0},distance:{rate:35,bg:0.8,gate:20,x:10}};
function efficiency(v){ // dimensionless hypothetical bias control, not a real tube voltage
 if(v<30)return 0.02*Math.exp((v-30)/8);
 if(v<40)return 0.02+0.93*(v-30)/10;
 if(v<=80)return 0.95+0.00125*(v-40);
 return 1; // region outside model is deliberately not simulated
}
function betaTransmission(x,mu,R){
 if(x>=R)return 0; const knee=.58*R;
 return x<=knee?Math.exp(-mu*x):Math.exp(-mu*knee)*(R-x)/(R-knee);
}
function geometry(r){return (10/r)**2} // ideal point detector, normalized at arbitrary reference
function signalRate(mode,p,x,t=0){
 switch(mode){case 'gm':return p.rate*efficiency(x);
 case 'decay':return p.rate*Math.exp(-LN2*(x+t)/p.half);
 case 'stats':return p.rate;
 case 'beta':return p.rate*betaTransmission(x,p.mu,p.range);
 case 'distance':return p.rate*geometry(x);
 default:throw Error('Unknown experiment');}
}
function expected(mode,p,x,backgroundOnly=false){
 const g=p.gate,b=p.bg*(mode==='gm'?efficiency(x):1);
 let signal=backgroundOnly?0:mode==='decay'?p.rate*Math.exp(-LN2*x/p.half)*(-Math.expm1(-LN2*g/p.half))/(LN2/p.half):signalRate(mode,p,x)*g;
 let total=b*g+signal, tau=(mode==='stats'||mode==='gm'?(p.tau||0)*1e-6:0);
 return total/(1+total/g*tau);
}
function sample(mode,p,x,random,backgroundOnly=false){
 const g=p.gate,b=p.bg*(mode==='gm'?efficiency(x):1),s=backgroundOnly?0:signalRate(mode,p,x),max=s+b,tau=(mode==='stats'||mode==='gm'?(p.tau||0)*1e-6:0);
 let t=0,last=-Infinity,events=[];
 if(max>0)while(true){t+=-Math.log(Math.max(Number.MIN_VALUE,1-random()))/max;if(t>=g)break;let r=b+(backgroundOnly?0:signalRate(mode,p,x,t));if(random()*max<r&&t-last>=tau){events.push(t);last=t}}
 return {x,gate:g,count:events.length,events,backgroundOnly,expected:expected(mode,p,x,backgroundOnly),rate:events.length/g};
}
function background(rows){let n=0,t=0;for(let r of rows){n+=r.count;t+=r.gate}return t?{rate:n/t,se:Math.sqrt(n+.5)/t,count:n,gate:t}:null}
function net(row,bg){let gross=row.count/row.gate;return {gross,net:bg?gross-bg.rate:null,se:bg?Math.sqrt((row.count+.5)/row.gate**2+bg.se**2):Math.sqrt(row.count+.5)/row.gate}}
function moments(rows){if(!rows.length)return null;let xs=rows.map(x=>x.count),n=xs.length,mean=xs.reduce((a,b)=>a+b,0)/n,variance=n>1?xs.reduce((s,x)=>s+(x-mean)**2,0)/(n-1):null;return {n,mean,variance,sd:variance===null?null:Math.sqrt(variance),fano:variance!==null&&mean>0?variance/mean:null,se:variance===null?null:Math.sqrt(variance/n)}}
const logFacts=[0];function logFactorial(n){for(let i=logFacts.length;i<=n;i++)logFacts.push(logFacts[i-1]+Math.log(i));return logFacts[n]}
function poissonP(k,mu){return mu===0?(k===0?1:0):Math.exp(k*Math.log(mu)-mu-logFactorial(k))}
function linear(rows){if(rows.length<3)return null;let n=rows.length,xm=rows.reduce((s,r)=>s+r.x,0)/n,ym=rows.reduce((s,r)=>s+r.y,0)/n,sxx=rows.reduce((s,r)=>s+(r.x-xm)**2,0);if(sxx===0)return null;let slope=rows.reduce((s,r)=>s+(r.x-xm)*(r.y-ym),0)/sxx,intercept=ym-slope*xm,rss=rows.reduce((s,r)=>s+(r.y-intercept-slope*r.x)**2,0);return {slope,intercept,se:Math.sqrt(rss/(n-2)/sxx),n}}
// Poisson profile likelihood: optimize nonnegative amplitude for fixed shape and known measured background.
function profile(rows,bg,shape){
 let maxA=Math.max(1,...rows.map(r=>r.count/r.gate))*100,lo=0,hi=maxA;
 const derivative=A=>rows.reduce((s,r)=>{let q=shape(r),m=Math.max(1e-12,r.gate*bg+A*q);return s+q*(r.count/m-1)},0);
 if(derivative(0)<=0)hi=0;else{while(derivative(hi)>0&&hi<1e9)hi*=2;for(let i=0;i<52;i++){let mid=(lo+hi)/2;if(derivative(mid)>0)lo=mid;else hi=mid}}
 let A=(lo+hi)/2,ll=rows.reduce((s,r)=>{let m=Math.max(1e-12,r.gate*bg+A*shape(r));return s+r.count*Math.log(m)-m},0);return {A,ll}
}
function fitOne(rows,bg,kind){
 if(!bg||rows.length<4||new Set(rows.map(r=>r.x)).size<3||!(rows.some(r=>r.count/r.gate>bg.rate)))return null;
 const lo=kind==='decay'?Math.log(5):kind==='beta'?Math.log(.05):.1,hi=kind==='decay'?Math.log(5000):kind==='beta'?Math.log(50):5;
 function at(z){let q=kind==='distance'?z:Math.exp(z);let fn=kind==='decay'?r=>Math.exp(-LN2*r.x/q)*(-Math.expm1(-LN2*r.gate/q))/(LN2/q):kind==='beta'?r=>r.gate*Math.exp(-q*r.x):r=>r.gate*(10/r.x)**q;return {...profile(rows,bg.rate,fn),q,z}}
 let best=at(lo),step=(hi-lo)/100;for(let i=1;i<=100;i++){let v=at(lo+i*step);if(v.ll>best.ll)best=v}
 let a=Math.max(lo,best.z-step),b=Math.min(hi,best.z+step);for(let i=0;i<48;i++){let m=a+(b-a)/3,n=b-(b-a)/3;if(at(m).ll>at(n).ll)b=n;else a=m}best=at((a+b)/2);
 if(best.A<=0||best.z-lo<1e-4||hi-best.z<1e-4)return {...best,ci:null,boundary:true};
 const threshold=best.ll-1.920729;function edge(l,h,lower){if((lower?at(l):at(h)).ll>=threshold)return null;for(let i=0;i<48;i++){let m=(l+h)/2;if((at(m).ll>=threshold)===lower)h=m;else l=m}let z=(l+h)/2;return kind==='distance'?z:Math.exp(z)}
 return {...best,ci:[edge(lo,best.z,true),edge(best.z,hi,false)],boundary:false};
}
function betaRange(a,b,bg){if(!bg||!a||!b||a.x===b.x)return null;let y1=net(a,bg).net,y2=net(b,bg).net;if(!(y1>0&&y2>0&&a.x<b.x&&y1>y2))return null;let R=a.x+y1*(b.x-a.x)/(y1-y2);return R>b.x?{R,E:(R+.133)/.542}:null}
const api={LN2,rng,defaults,efficiency,betaTransmission,geometry,signalRate,expected,sample,background,net,moments,poissonP,linear,fitOne,betaRange};
if(typeof module!=='undefined')module.exports=api;else root.Nuclear=api;
})(typeof window==='undefined'?globalThis:window);

window.Cizgi=(()=>{
// Elle çizilmiş gibi duran çizgiler: mekânın sosyal medyadaki beyaz çizgi adamı ve küçük içecek çizimleri.
const TAU=Math.PI*2;
// noktalardan yumuşak eğri (Catmull-Rom), uzunluklarıyla
function yol(P,kapali=false){const n=P.length,g=i=>kapali?P[(i%n+n)%n]:P[Math.max(0,Math.min(n-1,i))],Q=[],K=14,son=kapali?n:n-1;for(let i=0;i<son;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<K;k++){const t=k/K,t2=t*t,t3=t2*t;Q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}Q.push(g(son).slice());return olc(Q)}
function duz(P){return olc(P.map(p=>p.slice()))}
function olc(Q){const L=[0];for(let i=1;i<Q.length;i++)L.push(L[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));return{Q,L,T:L.at(-1)}}
// yolun a..b arasını çiz (0..1), dönüşüm f ile
function cek(x,y,a=0,b=1,f=p=>p){if(b<=a+1e-4)return;const{Q,L,T}=y,A=a*T,B=b*T,nk=s=>{let i=1;while(i<L.length-1&&L[i]<s)i++;const u=(s-L[i-1])/Math.max(1e-6,L[i]-L[i-1]);return[Q[i-1][0]+(Q[i][0]-Q[i-1][0])*u,Q[i-1][1]+(Q[i][1]-Q[i-1][1])*u]};x.beginPath();let p=f(nk(A));x.moveTo(p[0],p[1]);for(let i=0;i<Q.length;i++)if(L[i]>A&&L[i]<B){p=f(Q[i]);x.lineTo(p[0],p[1])}p=f(nk(B));x.lineTo(p[0],p[1]);x.stroke()}
const cember=(cx,cy,r,ba=-.3)=>duz([...Array(49)].map((_,i)=>[cx+Math.cos(ba+i/48*TAU)*r,cy+Math.sin(ba+i/48*TAU)*r]));
// ---------- küçük çizimler, -1..1 kutusunda
const elips=(a,b,e,n=40)=>duz([...Array(n+1)].map((_,i)=>{const q=i/n*TAU,X=Math.cos(q)*a,Y=Math.sin(q)*b;return[X*Math.cos(e)-Y*Math.sin(e),X*Math.sin(e)+Y*Math.cos(e)]}));
const SIMGE={
 yaprak:[yol([[-.72,.72],[-.80,.05],[-.35,-.55],[.35,-.82],[.88,-.88],[.86,-.30],[.55,.38],[-.05,.80],[-.72,.72]]),yol([[-1,1],[-.55,.55],[-.05,.02],[.42,-.45]])],
 kupa:[yol([[-.72,-.20],[-.70,.30],[-.60,.78],[-.25,.95],[.18,.95],[.48,.78],[.58,.30],[.60,-.20]]),duz([[-.72,-.20],[.60,-.20]]),yol([[.60,.02],[.92,.05],[.96,.35],[.80,.58],[.54,.58]]),yol([[-.30,-.45],[-.16,-.62],[-.32,-.80],[-.18,-1]]),yol([[.12,-.45],[.26,-.62],[.10,-.80],[.24,-1]])],
 bardak:[duz([[-.56,-.38],[-.38,.95],[.38,.95],[.56,-.38]]),duz([[-.70,-.38],[.70,-.38]]),duz([[.06,-.38],[.24,-1],[.62,-1]]),yol([[-.48,.12],[-.24,.0],[0,.12],[.24,.0],[.48,.12]])],
 cekirdek:[elips(.92,.62,-.75),yol([[.55,-.72],[.12,-.30],[.12,.10],[-.12,.32],[-.52,.70]])],
 fincan:[yol([[-.75,-.35],[-.70,.10],[-.45,.48],[-.08,.58],[.28,.48],[.52,.10],[.57,-.35]]),duz([[-.75,-.35],[.57,-.35]]),yol([[.56,-.18],[.88,-.20],[.90,.10],[.70,.26],[.46,.24]]),duz([[-.85,.88],[.70,.88]])],
 kalp:[yol([[0,.85],[-.55,.38],[-.88,-.10],[-.80,-.58],[-.42,-.76],[-.10,-.55],[0,-.28],[.10,-.55],[.42,-.76],[.80,-.58],[.88,-.10],[.55,.38],[0,.85]])],
 gunes:[cember(0,0,.44),...[...Array(8)].map((_,i)=>{const a=i/8*TAU+.2;return duz([[Math.cos(a)*.70,Math.sin(a)*.70],[Math.cos(a)*1.0,Math.sin(a)*1.0]])})]};
const BOLUM={'MATCHA':'yaprak','HOT SPECIAL':'kupa','REFRESHA DRINKS':'bardak','BREW COFFEE':'cekirdek','CLASSIC COFFEE':'fincan','CLASSIC SPECIAL':'kalp','COLD BLUE SPECIAL':'gunes'};
// ad, merkez, yarı boy, çizim ilerlemesi (0..1 çizilir), silinme (0..1)
function simge(x,ad,cx,cy,r,p,q=0,don=0){const Y=SIMGE[ad],T=Y.reduce((s,y)=>s+y.T,0),c=Math.cos(don)*r,s=Math.sin(don)*r,f=([a,b])=>[cx+a*c-b*s,cy+a*s+b*c];let u=0;for(const y of Y){const a=(q*T-u)/y.T,b=(p*T-u)/y.T;cek(x,y,Math.max(0,a),Math.min(1,b),f);u+=y.T}}
// isimden fiyata giden çizgi: hafif dalga, ortasında bir kıvrım
function kivrim(x0,x1,y){const w=x1-x0,P=[];
 if(w<150){for(let i=0;i<=24;i++){const u=i/24;P.push([x0+w*u,y+3.4*Math.sin(u*TAU)*(1-u*.35)])}return duz(P)}
 const cx=x0+w*.54,c=5.2,b=Math.min(16,w*.055),T=11,sol=(cx-x0-c*T)/81,sag=(x1-cx-c*T)/81;
 for(let i=0;i<=220;i++){const t=-T+2*T*i/220,e=Math.exp(-(t/2.7)*(t/2.7)),d=Math.max(0,Math.abs(t)-2),X=cx+c*t+(t<0?-sol:sag)*d*d;P.push([X-b*e*Math.sin(t),y+3-b*.92*e*Math.cos(t)+2.6*Math.sin(t*.55)*(1-e)*(1-Math.abs(t)/T)-3*Math.abs(t)/T])}return duz(P)}
// ---------- güneşlenen çizgi adam (kutu: 640x300, sırtı y=0'da)
const A={bas:cember(237,415,67,.9),gulus:yol([[253,427],[258,436],[268,431],[281,420]]),
 solD:yol([[171,442],[152,478],[127,527],[131,549],[158,556],[196,549],[231,539]]),solI:yol([[190,473],[173,504],[163,524],[186,520],[219,507]]),
 sagD:yol([[303,399],[318,394],[340,402],[372,410],[398,425],[399,441],[384,461],[356,484],[324,499]]),sagI:yol([[304,431],[330,428],[353,433],[345,448],[318,461],[290,473]]),
 sirt:yol([[231,539],[246,567],[272,596],[310,615],[352,622],[400,621],[445,610],[482,592],[508,582],[532,591],[560,609],[580,619],[612,621]]),
 gogus:yol([[324,499],[338,518],[366,538],[404,552],[440,552],[480,546],[512,547],[540,562],[572,580],[594,590]]),
 bacD:yol([[374,598],[389,572],[420,533],[455,490],[480,465],[505,458],[525,472],[547,504],[574,540],[600,572]]),bacI:yol([[430,551],[462,528],[499,503],[522,526],[550,561],[578,594]]),
 ayak:yol([[600,572],[617,564],[635,566],[642,580],[633,598],[616,612]]),
 bulut:yol([[540,245],[527,238],[505,240],[487,256],[484,280],[500,298],[528,302],[536,318],[562,332],[594,322],[622,334],[650,322],[660,302],[684,300],[703,284],[700,260],[682,250],[668,228],[640,222],[622,232],[606,212],[576,204],[550,214],[540,245]])};
// göz kırpma: çizimin gözü yok; içeceği seçtiği anda iki küçük göz belirir, biri kırpar, kaybolurlar (u: saniye)
function kirp(x,u,f){const e=(a,b)=>{const q=Math.min(1,Math.max(0,(u-a)/(b-a)));return q*q*(3-2*q)},ac=e(0,.16)*(1-e(1.34,1.52)),k=e(.44,.54)*(1-e(.94,1.06)),c=Math.cos(-.24),z=Math.sin(-.24);
 for(const[X,Y,q]of[[247,403,0],[274,396,k]]){const P=[];for(let i=0;i<=10;i++){const v=i/5-1,a=v*9.5*q,b=v*5.6*ac*(1-q)+(2.5-(1-v*v)*7)*q;P.push([X+a*c-b*z,Y+a*z+b*c])}const g=x.globalAlpha;x.globalAlpha=g*Math.min(1,ac*2);cek(x,duz(P),0,1,f);x.globalAlpha=g}}
// cx: sırtın ortası, y: yer; s: ölçek; t: zaman; TT: döngü; simgeler: buluttaki çizim [ad, ilerleme, silinme]
function adam(x,cx,y,s,t,TT,sim,goz=0){const w=TAU/TT*t,n=f=>Math.round(f*TT),nefes=Math.sin(w*n(.22)),bas=.022*Math.sin(w*n(.11)+.6),sal=Math.sin(w*n(.36)),sal2=Math.max(0,Math.sin(w*n(.07)));
 const S=([a,b])=>[cx+(a-400)*s,y+(b-622)*s],ink=([a,b])=>{const k=Math.max(0,1-Math.abs(a-300)/150);return S([a,b-nefes*2.6*k])};
 const don=(p,o,q)=>{const c=Math.cos(q),z=Math.sin(q),u=p[0]-o[0],v=p[1]-o[1];return[o[0]+u*c-v*z,o[1]+u*z+v*c]};
 const fb=p=>ink(don(p,[262,478],bas)),kol=p=>ink([p[0],p[1]+nefes*1.2]),bac=p=>{const u=Math.max(0,Math.min(1,(p[0]-430)/170));return S(don(p,[505,470],.030*sal*u*(.4+.6*sal2)))},ay=p=>S(don(don(p,[600,585],.16*sal*(.4+.6*sal2)),[505,470],.030*sal*(.4+.6*sal2)));
 cek(x,A.sirt,0,1,S);cek(x,A.gogus,0,1,ink);cek(x,A.solD,0,1,kol);cek(x,A.solI,0,1,kol);cek(x,A.sagD,0,1,kol);cek(x,A.sagI,0,1,kol);cek(x,A.bas,0,1,fb);cek(x,A.gulus,0,1,fb);if(goz>0&&goz<1.55)kirp(x,goz,fb);cek(x,A.bacD,0,1,bac);cek(x,A.bacI,0,1,bac);cek(x,A.ayak,0,1,ay);
 const yz=6*Math.sin(w*n(.09)),fl=p=>S([p[0]-46+1.6*yz,p[1]-34+yz]);cek(x,A.bulut,0,1,fl);for(const[k,a,b,r]of[[0,428,372,7],[1,462,338,11]]){const q=fl([a+34,b+18-k*6]);x.beginPath();x.arc(q[0],q[1],r*s*(1+.08*Math.sin(w*n(.2)+k)),0,TAU);x.stroke()}
 for(const[ad,p,q]of sim){const c=fl([594,270]);simge(x,ad,c[0],c[1],40*s,p,q)}
 // ayak sallanırken iki küçük hareket çizgisi
 const h=sal2*(.5+.5*Math.sin(w*n(.36)));if(h>.05){const lw=x.lineWidth;x.lineWidth=lw*.85;for(const[a,b,c,d]of[[664,566,672,590],[682,556,692,588]])cek(x,duz([[a,b],[c,d]]),.5-.5*h,.5+.5*h,S);x.lineWidth=lw}}

return{adam,simge,BOLUM};})();

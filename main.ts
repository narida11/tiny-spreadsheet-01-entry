import{mkdirSync as mk,readdirSync as rd,readFileSync as rf,writeFileSync as wf}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const DV='#DIV/0!',VL='#VALUE!',RF='#REF!',NM='#NAME?',NA='#N/A',NU='#NUM!',CC='#CIRC!';
const iE=v=>typeof v==='string'&&v[0]==='#',fin=x=>Number.isFinite(x)?x:NU,fl=Math.floor;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const dy=(y,m,d)=>{y-=m<=2?1:0;const e=fl(y/400),o=y-e*400;return e*146097+o*365+fl(o/4)-fl(o/100)+fl((153*(m+(m>2?-3:9))+2)/5)+d-719469;};
const cv=z=>{let y=1970+fl(z/365.2425),m=1;while(dy(y+1,1,1)<=z)y++;while(dy(y,1,1)>z)y--;while(m<12&&dy(y,m+1,1)<=z)m++;return[y,m,z-dy(y,m,1)+1];};
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]&&ts[i][5]===v;
const cl=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){
const[p,q]=t[3].replaceAll('$','').split(':');
if(q===undefined){const[c,r]=cl(p);return['r',c,r,c,r];}
const a=cl(p),b=cl(q);
return['g',a[0]<b[0]?a[0]:b[0],a[1]<b[1]?a[1]:b[1],a[0]>b[0]?a[0]:b[0],a[1]>b[1]?a[1]:b[1]];
}
if(t[4]){
const w=t[4].toUpperCase();
if(op('(')){i++;const args=[];if(!op(')'))do args.push(expr(1));while(op(',')&&++i);i++;return['f',w,args];}
return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w',w];
}
const e=expr(1);i++;return e;
};
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();while(op('%'))i++,a=['n','%',a];return a;};
const expr=min=>{let a=pct();while(ts[i]&&P[ts[i][5]]>=min){const o=ts[i++][5];a=['b',o,a,expr(P[o]+1)];}return a;};
return expr(1);
}
function workbook(text){
const M=new Map(),od=[];
const self=(n,x)=>n[0]==='g'?x.c>=n[1]&&x.c<=n[3]&&x.r>=n[2]&&x.r<=n[4]:n.some(a=>Array.isArray(a)&&self(a,x));
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t');
const c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref};
if(s[0]==='='){x.ast=parse(s.slice(1));x.ci=self(x.ast,x);od.push(x);}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
M.set(r*32+c,x);
}
const V=(c,r)=>{const x=M.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(x.v!==undefined)return x.v;if(x.ci)return CC;if(x.bsy)return CC;x.bsy=1;const v=ev(x.ast);x.v=v===null?0:v;return x.v;};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(typeof v==='boolean')return v?1:0;if(v[0]==='#')return v;const m=NR.exec(v);return m?(m[2]?+m[1]/100:+m[1]):VL;};
const T=v=>{if(v===null)return'';if(typeof v==='boolean')return v?'TRUE':'FALSE';if(typeof v==='number')return String(Number(v.toPrecision(15)));return v;};
const B=v=>{if(typeof v==='boolean')return v;if(v===null)return false;if(typeof v==='number')return v!==0;if(v[0]==='#')return v;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:VL;};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const ord=(a,b)=>{const ra=rk(a),rb=rk(b);if(ra!==rb)return ra<rb?-1:1;if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0;}return a<b?-1:a>b?1:0;};
const R=n=>n[0]==='g'||n[0]==='r'?n:null;
const nb=(v,o)=>v===null?(o===null?0:typeof o==='number'?0:typeof o==='string'?'':false):v;
const C=q=>{const out=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)out.push(V(c,r));return out;};
const ns=args=>{const out=[];for(const a of args){const q=R(a);if(q){for(const v of C(q)){if(iE(v))return v;if(typeof v==='number')out.push(v);}}else{const v=N(ev(a));if(iE(v))return v;out.push(v);}}return out;};
const lk=(v,list,t)=>{let f=-1;for(let k=0,x;k<list.length;k++){x=list[k];if(x===null||iE(x)||rk(x)!==rk(v))continue;const o=ord(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const W=v=>iE(v)?v:Math.trunc(v),ac=(a,lo,hi)=>a.length>=lo&&a.length<=hi;
const sm=x=>x.reduce((s,y)=>s+y,0),ag=(a,f)=>{const x=ns(a);return iE(x)?x:f(x);};
const ex=(x,h)=>x.length?h?Math.max(...x):Math.min(...x):0;
const sd=(a,left)=>{if(!ac(a,1,2))return VL;const t=T(ev(a[0]));if(iE(t))return t;const n=a.length===2?W(N(ev(a[1]))):1;if(iE(n))return n;if(n<0)return VL;return left?t.slice(0,n):n===0?'':t.slice(-n);};
const pt=(a,k)=>{if(!ac(a,1,1))return VL;let n=N(ev(a[0]));return iE(n)?n:(n=fl(n))<61||n>2958465?NU:cv(n-25569)[k];};
const F={
SUM:a=>ag(a,x=>fin(sm(x))),AVERAGE:a=>ag(a,x=>x.length?fin(sm(x)/x.length):DV),
MIN:a=>ag(a,x=>ex(x,0)),MAX:a=>ag(a,x=>ex(x,1)),
COUNT:a=>{let n=0;for(const g of a){const q=R(g);if(q){for(const v of C(q))if(typeof v==='number')n++;}else{const v=ev(g),t=typeof v;if(t==='number'||t==='boolean'||(t==='string'&&!iE(N(v))))n++;}}return n;},
IF:a=>{if(!ac(a,2,3))return VL;const c=B(ev(a[0]));if(iE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{
if(!ac(a,3,4))return VL;
const v=ev(a[0]);if(iE(v))return v;if(v===null)return NA;
const q=R(a[1]);if(!q)return VL;
const col=W(N(ev(a[2])));if(iE(col))return col;
const ap=a.length===4?B(ev(a[3])):true;if(iE(ap))return ap;
if(col<1)return VL;if(col>q[3]-q[1]+1)return RF;
const k=lk(v,C(['g',q[1],q[2],q[1],q[4]]),ap?1:0);
return k<0?NA:V(q[1]+col-1,q[2]+k);
},
INDEX:a=>{
if(!ac(a,2,3))return VL;
const q=R(a[0]);if(!q)return VL;
let row=W(N(ev(a[1])));if(iE(row))return row;
let col=1;
if(a.length===3){col=W(N(ev(a[2])));if(iE(col))return col;}else if(q[2]===q[4]&&q[3]>q[1]){col=row;row=1;}
if(row<1||col<1)return VL;if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)return RF;
return V(q[1]+col-1,q[2]+row-1);
},
MATCH:a=>{
if(!ac(a,2,3))return VL;
const v=ev(a[0]);if(iE(v))return v;if(v===null)return NA;
const q=R(a[1]);if(!q)return VL;
const t=a.length===3?W(N(ev(a[2]))):1;if(iE(t))return t;
if(q[2]!==q[4]&&q[1]!==q[3])return NA;
const k=lk(v,C(q),Math.sign(t));
return k<0?NA:k+1;
},
CONCAT:a=>{let s='';for(const g of a){const q=R(g);for(const v of q?C(q):[ev(g)]){const t=T(v);if(iE(t))return t;s+=t;}}return s;},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>{if(!ac(a,1,1))return VL;const t=T(ev(a[0]));return iE(t)?t:t.length;},
DATE:a=>{
if(!ac(a,3,3))return VL;
const p=a.map(g=>W(N(ev(g))));if(p.some(iE))return p.find(iE);
if(p[0]<1900||p[0]>9999)return NU;
const ms=p[0]*12+(p[1]-1),yy=fl(ms/12),s=dy(yy,ms-yy*12+1,1)+(p[2]-1)+25569;
return s<61||s>2958465?NU:s;
},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2),
};
function ev(n){
switch(n[0]){
case'l':return n[1];
case'r':return V(n[1],n[2]);
case'g':return VL;
case'w':return NM;
case'n':{if(n[1]==='+')return ev(n[2]);const x=N(ev(n[2]));if(iE(x))return x;return n[1]==='-'?(x===0?0:-x):x/100;}
case'f':{const f=F[n[1]];return f?f(n[2]):NM;}
default:{
const op=n[1];let a=ev(n[2]),b=ev(n[3]);
if(op==='&'){const s=T(a);if(iE(s))return s;const t=T(b);return iE(t)?t:s+t;}
if(!'+-*/^'.includes(op)){
if(iE(a))return a;if(iE(b))return b;
[a,b]=[nb(a,b),nb(b,a)];
const o=ord(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;
}
const x=N(a);if(iE(x))return x;
const y=N(b);if(iE(y))return y;
if(op==='/')return y===0?DV:fin(x/y);
if(op==='^'){if(x===0&&y===0)return NU;if(x===0&&y<0)return DV;const p=x**y;return Number.isNaN(p)?NU:fin(p);}
return fin(op==='+'?x+y:op==='-'?x-y:x*y);
}
}
}
const fm=v=>iE(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v);
return od.map(x=>`${x.ref}\t${fm(V(x.c,x.r))}\n`).join('');
}
for(const id of rd(I)){mk(O+'/'+id,{recursive:true});wf(O+'/'+id+'/values.txt',workbook(rf(I+'/'+id+'/workbook.txt','utf8')));}

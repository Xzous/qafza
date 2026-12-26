/* Block models. Every animal is made of small cubes, grouped into parts that move. Facing +z. */
const Models=(()=>{
const col=new THREE.Color();
const mat=new THREE.MeshLambertMaterial({vertexColors:true});
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const QUAD=[[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]];
const E=(cx,cy,cz,rx,ry,rz,c)=>({lo:[cx-rx,cy-ry,cz-rz],hi:[cx+rx,cy+ry,cz+rz],in:(x,y,z)=>((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2<=1,c});
const B=(a,b,d,e,f,g,c)=>({lo:[a,b,d],hi:[e,f,g],in:()=>true,c});
function part(s,shapes){const m=new Map(),k=(x,y,z)=>x+','+y+','+z;
 for(const q of shapes)for(let x=Math.ceil(q.lo[0]);x<=q.hi[0];x++)for(let y=Math.ceil(q.lo[1]);y<=q.hi[1];y++)for(let z=Math.ceil(q.lo[2]);z<=q.hi[2];z++)if(q.in(x,y,z))m.set(k(x,y,z),[x,y,z,typeof q.c=='function'?q.c(x,y,z):q.c]);
 const P=[],N=[],C=[],I=[];
 for(const[x,y,z,c]of m.values())DIR.forEach((d,f)=>{if(m.has(k(x+d[0],y+d[1],z+d[2])))return;const j=.93+((x*73+y*151+z*37)&15)/15*.14,n=P.length/3;col.set(c);for(const v of QUAD[f]){P.push((x+v[0]/2)*s,(y+v[1]/2)*s,(z+v[2]/2)*s);N.push(...d);C.push(col.r*j,col.g*j,col.b*j)}I.push(n,n+1,n+2,n,n+2,n+3)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const o=new THREE.Mesh(g,mat);o.castShadow=true;return o}
const G=(parent,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
const add=(g,s,sh)=>{g.add(part(s,sh));return g};
const eye=(x,y,z)=>[B(x,y,z,x,y+1,z+1,'#fff'),B(x,y,z+1,x,y+1,z+1,'#15151c')];
const mir=(f)=>[...f(1),...f(-1)];

function rex(){const s=.2,r=new THREE.Group(),A='#b5532f',D='#6e2c1e',L='#f0cf94',T='#fffbe8',b=G(r,0,2.5,0);
 const sk=(x,y,z)=>y<-1.6?L:(y>0&&((z+40)%4<1)&&Math.abs(x)<6)?D:A;
 add(b,s,[E(0,0,0,4.2,4.8,8,sk),E(0,2.6,6,3.4,4,4.2,(x,y,z)=>y<-.2?L:sk(x,y,z)),E(0,6,8.6,2.7,4.4,3.2,(x,y,z)=>z>10&&y<6?L:sk(x,y,z)),...mir(m=>[B(m*4,0,8,m*4,1,10,A),B(m*4,-1,10,m*4,0,11,T)])]);
 const h=G(b,0,8.4*s,9*s);
 add(h,s,[B(-3,0,-2,3,5,4,A),B(-2,1,4,2,4,10,A),B(-3,1,4,3,2,9,A),B(-3,5,-1,3,5,2,D),B(-1,5,3,1,5,8,D),B(-3,4,3,-2,5,4,D),B(2,4,3,3,5,4,D),...mir(m=>eye(m*3,3,1)),B(-1,4,10,-1,4,10,'#2a1410'),B(1,4,10,1,4,10,'#2a1410'),...mir(m=>[3,5,7,9].map(z=>B(m*3,0,z,m*3,0,z,T))),B(-2,0,10,-2,0,10,T),B(0,0,10,0,0,10,T),B(2,0,10,2,0,10,T)]);
 const j=G(h,0,0,0);add(j,s,[B(-2,-3,-1,2,-2,9,L),B(-1,-2,1,1,-2,8,'#d9524f'),...mir(m=>[4,6,8].map(z=>B(m*2,-1,z,m*2,-1,z,T)))]);j.rotation.x=.12;
 const t=[];let p=G(b,0,.4*s,-5*s);add(p,s,[E(0,0,-4,3,3.4,5.6,(x,y,z)=>y<-1.4?L:z%4==0?D:A)]);t.push(p);p=G(p,0,.3*s,-8*s);add(p,s,[E(0,0,-3,2,2.2,5,(x,y,z)=>y<-1?L:z%4==0?D:A)]);t.push(p);p=G(p,0,.2*s,-6*s);add(p,s,[E(0,0,-3,1.3,1.3,5,(x,y,z)=>z%4==0?D:A)]);t.push(p);
 const l=[1,-1].map(m=>{const g=G(r,m*3.4*s,2.3,0);add(g,s,[E(0,-1,0,2.3,4.4,3.3,A),B(-1,-9,-2,1,-4,0,A),B(-2,-11,-2,2,-10,3,A),B(-2,-11,4,-2,-11,5,T),B(0,-11,4,0,-11,5,T),B(2,-11,4,2,-11,5,T)]);return g});
 return{root:r,body:b,head:h,jaw:j,tail:t,legs:l,seat:[0,3.6,-.1],gait:[0,Math.PI]}}

function brachio(){const s=.25,r=new THREE.Group(),A='#5f8f9e',D='#3e6675',L='#dfe6c4',b=G(r,0,4.6,0),sk=(x,y,z)=>y<-2.6?L:((x*7+z*5+y*3+99)%11<2&&y>0)?D:A;
 add(b,s,[E(0,0,0,5.6,5.6,9.4,sk),E(0,2.4,6,4.3,4.8,4.6,sk)]);
 const n=[];let p=G(b,0,4*s,8*s);for(let i=0;i<6;i++){const w=3-i*.27;add(p,s,[E(0,2.4,0,w,3.7,w,(x,y,z)=>z>w*.45?L:(y+i)%4==0&&z<-.5?D:A)]);n.push(p);p=G(p,0,4.4*s,0)}
 const h=p;add(h,s,[B(-2,-1,-2,2,3,2,A),B(-2,-1,3,2,1,6,A),B(-1,4,-1,1,4,2,D),B(-2,-1,3,2,-1,6,L),...mir(m=>eye(m*2,1,0)),B(-1,2,5,-1,2,5,D),B(1,2,5,1,2,5,D),B(-2,0,7,2,0,7,L)]);
 const t=[];p=G(b,0,0,-7*s);for(let i=0;i<4;i++){const w=3.2-i*.75;add(p,s,[E(0,0,-3,w,w,4.8,(x,y,z)=>y<-w*.5?L:A)]);t.push(p);p=G(p,0,-.4*s,-6*s)}
 const l=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([m,f])=>{const g=G(r,m*3.5*s,4.2,f*5.4*s);add(g,s,[E(0,-1,0,2.5,5,2.7,A),B(-2,-14,-2,2,-5,1,A),B(-2,-16,-2,2,-14,2,D),B(-2,-16,3,-2,-16,3,L),B(0,-16,3,0,-16,3,L),B(2,-16,3,2,-16,3,L)]);return g});
 return{root:r,body:b,neck:n,head:h,tail:t,legs:l,seat:[0,6.2,-.3],gait:[0,Math.PI,Math.PI,0]}}

function anky(){const s=.2,r=new THREE.Group(),A='#c98a3c',D='#7d4c1f',T='#fff0c4',b=G(r,0,1.15,0);const k=[];
 for(let z=-7;z<=7;z+=3)for(let x=-4;x<=4;x+=2){const q=1-(x/6.4)**2-(z/9.6)**2;if(q>.1){const y=Math.round(4.6*Math.sqrt(q))+1;k.push(B(x,y,z,x,y,z+((x/2)&1?0:1),T))}}
 for(let z=-6;z<=6;z+=3)for(const m of[1,-1])k.push(B(m>0?6:-8,0,z,m>0?8:-6,1,z+1,T));
 add(b,s,[E(0,0,0,6.4,4.6,9.6,(x,y,z)=>y<-1?'#ecc98b':y>1?((x+z+40)%4==0?A:D):A),...k]);
 const h=G(b,0,.4*s,9*s);add(h,s,[B(-3,-2,-1,3,2,5,A),B(-3,3,-1,3,3,3,D),B(-2,-2,6,2,0,7,'#ecc98b'),B(-4,2,-1,-4,3,0,T),B(4,2,-1,4,3,0,T),...mir(m=>eye(m*3,0,2)),B(-1,1,6,-1,1,6,'#3d220c'),B(1,1,6,1,1,6,'#3d220c')]);
 const t=[];let p=G(b,0,0,-8*s);for(let i=0;i<3;i++){const w=2.5-i*.5;add(p,s,[E(0,0,-2.6,w,w,4.4,(x,y,z)=>y>0&&z%3==0?T:A)]);t.push(p);p=G(p,0,.3*s,-5.4*s)}
 add(p,s,[E(0,0,-2.4,4.2,2.9,3.6,(x,y,z)=>y>1?'#a87536':D),B(-5,0,-3,-5,0,-2,T),B(5,0,-3,5,0,-2,T)]);t.push(p);
 const l=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([m,f])=>{const g=G(r,m*4*s,1.1,f*5*s);add(g,s,[B(-1,-3,-1,1,0,1,A),B(-1,-5,-1,1,-4,2,D)]);return g});
 return{root:r,body:b,head:h,tail:t,legs:l,seat:[0,2.15,.1],gait:[0,Math.PI,Math.PI,0]}}

function trike(){const s=.2,r=new THREE.Group(),A='#5fa04a',D='#3a6e33',L='#dfe8a6',F='#ef7d57',T='#fff6da',b=G(r,0,2,0),sk=(x,y,z)=>y<-1.8?L:(y>1&&(x*3+z*5+60)%7<2)?D:A;
 add(b,s,[E(0,0,0,5,5,8.4,sk),E(0,1,5,4,4.4,4,sk)]);
 const h=G(b,0,1.6*s,8*s);
 add(h,s,[E(0,4,-1,7.4,7,1.4,(x,y)=>{const q=(x/7.4)**2+((y-4)/7)**2;return q>.76?((Math.abs(x)+y)%3==0?T:D):q>.5?F:A}),B(-3,-2,0,3,3,5,A),B(-2,-2,6,2,1,8,A),B(-1,-3,8,1,0,10,L),B(-1,-4,9,1,-4,10,L),B(-3,-2,0,3,-2,5,L),...mir(m=>[...eye(m*3,1,2),B(m*2,4,3,m*2,5,4,T),B(m*2,5,5,m*2,6,6,T),B(m*2,6,7,m*2,7,8,T)]),B(0,2,7,0,3,8,T),B(0,4,8,0,4,9,T)]);
 const t=[];let p=G(b,0,0,-7*s);for(let i=0;i<2;i++){const w=2.6-i*1.1;add(p,s,[E(0,0,-3,w,w,4.6,(x,y)=>y<-1?L:A)]);t.push(p);p=G(p,0,-.4*s,-5.4*s)}
 const l=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([m,f])=>{const g=G(r,m*3.2*s,1.8,f*4.6*s);add(g,s,[B(-1,-7,-1,1,0,1,A),B(-1,-8,-1,1,-7,2,D),B(-1,-8,3,-1,-8,3,T),B(1,-8,3,1,-8,3,T)]);return g});
 return{root:r,body:b,head:h,tail:t,legs:l,seat:[0,3.1,-.2],gait:[0,Math.PI,Math.PI,0]}}

function ali(){const s=.1,r=new THREE.Group(),S='#eab98c',H='#1d1713',K='#b89b62',O='#94794a',W='#5b3b22',b=G(r,0,.62,0);
 add(b,s,[B(-2,0,-1,2,4,1,K),B(-2,0,-1,2,0,1,W),B(0,1,1,0,4,1,O),B(-2,1,-3,2,4,-2,'#4f7a3a'),B(-1,1,-4,1,2,-4,'#3c5f2c')]);
 const h=G(b,0,.48,0);h.scale.setScalar(.66);add(h,s,[B(-3,0,-3,3,6,3,S),B(-3,5,-3,3,7,3,H),B(-3,2,-3,3,5,-2,H),B(-3,3,-1,-3,5,0,H),B(3,3,-1,3,5,0,H),B(-3,4,3,3,5,3,H),B(-2,2,3,-1,3,3,'#fff'),B(1,2,3,2,3,3,'#fff'),B(-1,2,3,-1,3,3,'#2a1a12'),B(1,2,3,1,3,3,'#2a1a12'),B(-1,1,3,1,1,3,'#b3503f')]);
 const arm=[1,-1].map(m=>{const g=G(b,m*.3,.44,0);add(g,s,[B(-0,-1,-1,0,0,1,K),B(0,-4,-1,0,-2,0,S)]);return g});
 const l=[1,-1].map(m=>{const g=G(r,m*.12,.62,0);add(g,s,[B(-1,-2,-1,0,0,1,O),B(-1,-4,-1,0,-3,0,S),B(-1,-6,-1,0,-5,1,W)]);return g});
 return{root:r,body:b,head:h,arms:arm,legs:l,tail:[],seat:[0,0,0],gait:[0,Math.PI]}}
return{rex,brachio,anky,trike,ali,part,B,E,mat}})();

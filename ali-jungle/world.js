/* The block island. x: left-right, z: the way home, y: up. Ground top is y=4. */
const X=44,Y=22,Z=192,GY=4;
const AIR=0,GRASS=1,DIRT=2,STONE=3,CRACK=4,WOOD=5,LEAF=6,PATH=7,BONE=8,HEDGE=9,PLANK=10,DOOR=11,SAND=12,MOSS=13;
const World=(()=>{
const V=new Uint8Array(X*Y*Z),id=(x,y,z)=>x+X*(z+Z*y);
const get=(x,y,z)=>x<0||z<0||x>=X||z>=Z||y<0?STONE:y>=Y?AIR:V[id(x,y,z)];
const set=(x,y,z,v)=>{if(x>=0&&z>=0&&x<X&&z<Z&&y>=0&&y<Y)V[id(x,y,z)]=v};
const rnd=(x,z,k=0)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
const box=(a,b,c,d,e,f,v)=>{for(let x=a;x<=d;x++)for(let y=b;y<=e;y++)for(let z=c;z<=f;z++)set(x,y,z,typeof v=='function'?v(x,y,z):v)};
const mid=z=>22+Math.sin(z*.07)*2.2;
/* footprint trails */
const trails={rex:[[20,12],[16,16],[17,21],[12,24],[8,27]],brachio:[[24,12],[29,14],[28,20],[33,22],[36,25]],trike:[[22,13],[21,20],[23,27],[22,33]]};
const forks={A:{rex:[[20,121],[13,127],[9,132],[8,138]],brachio:[[22,122],[23,130],[22,138]],trike:[[24,121],[31,126],[35,132],[34,140],[28,147],[24,150]]},B:{brachio:[[24,154],[31,158],[36,164],[36,169]],rex:[[22,155],[22,162],[22,169]],trike:[[20,154],[12,158],[9,165],[10,172],[12,178]]}};
const seg=(p,x,z)=>{let m=1e9;for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));m=Math.min(m,Math.hypot(x-a-t*(c-a),z-b-t*(d-b)))}return m};
function tree(x,z,h,r){box(x,GY,z,x,GY+h,z,WOOD);for(let a=-r;a<=r;a++)for(let b=-1;b<=r;b++)for(let c=-r;c<=r;c++)if(a*a+b*b*1.6+c*c<=r*r+.6&&rnd(x+a,z+c,b)>.1){const y=GY+h+b;if(get(x+a,y,z+c)==AIR)set(x+a,y,z+c,LEAF)}}
function build(o={}){V.fill(0);
 for(let x=0;x<X;x++)for(let z=0;z<Z;z++){
  const e=Math.min(x,X-1-x,z,Z-1-z);let h=GY;if(e<4)h+=[8,6,4,2][e]+Math.floor(rnd(x>>1,z>>1)*3);
  const path=z<108&&Math.abs(x-mid(z))<2.4+rnd(x,z)*.8;
  for(let y=0;y<h;y++)set(x,y,z,y==h-1?(e<3&&rnd(x,z,3)>.4?MOSS:path&&e>=4?PATH:GRASS):y>h-3?DIRT:STONE)}
 // rock wall
 for(let x=2;x<X-2;x++)for(let z=38;z<=40;z++){const g=x>=18&&x<=26;const h=g?4+(rnd(x,z)>.5):6+Math.floor(rnd(x>>1,z>>1,5)*3);for(let y=GY;y<GY+h;y++)set(x,y,z,g?(o.rocks?AIR:CRACK):rnd(x,y,z)>.8?MOSS:STONE)}
 // river
 for(let x=0;x<X;x++)for(let z=55;z<=63;z++){const w=z>55-rnd(x,0)*1&&z<63+rnd(x,1);if(w){box(x,1,z,x,Y-1,z,AIR);set(x,0,z,SAND)}}for(let x=4;x<X-4;x++)for(const z of[54,64])set(x,GY-1,z,SAND);
 // two giant trees and the hanging vine
 for(const x of[14,30]){box(x,GY,51,x+1,GY+12,52,WOOD);for(let a=-4;a<=5;a++)for(let c=-4;c<=5;c++)for(let b=0;b<4;b++)if((a-.5)**2+(c-.5)**2+b*b*2<21&&rnd(x+a,c,b)>.08)set(x+a,GY+12+b,51+c,LEAF)}
 box(16,GY+13,51,29,GY+13,51,WOOD);
 if(o.bridge)box(20,GY-1,55,24,GY-1,63,PLANK);
 // bones
 for(let x=2;x<X-2;x++)for(let z=86;z<=88;z++){const g=x>=18&&x<=26;if(!g){const h=6+Math.floor(rnd(x>>1,z>>1,9)*3);box(x,GY,z,x,GY+h-1,z,(a,y,c)=>rnd(a,y,c)>.8?MOSS:STONE)}else if(!o.bones){const y=[[0,3],[0,1,2,3,4],[1,4]];if((x-18)%2==0)box(x,GY,z,x,GY+(z==87?5:3),z,BONE);else if(z==87)for(const k of[1,4])set(x,GY+k,z,BONE)}}
 // cliff with the little tunnel and the big door
 for(let x=1;x<X-1;x++)for(let z=108;z<=111;z++){const h=8+Math.floor(rnd(x>>1,z>>1,2)*3);for(let y=GY;y<GY+h;y++)set(x,y,z,rnd(x,y,z)>.82?MOSS:STONE)}
 box(18,GY,108,19,GY,111,AIR);box(24,GY,109,29,GY+6,110,o.door?AIR:DOOR);box(24,GY,108,29,GY+6,108,AIR);box(24,GY,111,29,GY+6,111,AIR);
 for(let x=17;x<=20;x++){set(x,GY+1,107,x==17||x==20?AIR:AIR)}
 // hedge maze
 for(let x=4;x<X-4;x++)for(let z=112;z<Z-4;z++){let open=z<115||Math.hypot(x-22,z-119)<6||Math.hypot(x-22,z-152)<5.5||Math.hypot(x-12,z-179)<6.5;for(const f of[forks.A,forks.B])for(const k in f)if(seg(f[k],x+.5,z+.5)<2.6)open=true;for(const[a,b]of[[8,139],[22,139],[36,170],[22,170]])if(Math.hypot(x-a,z-b)<3.6)open=true;if(!open){const h=4+(rnd(x>>1,z>>1,4)>.6?1:0);box(x,GY,z,x,GY+h-1,z,HEDGE)}}
 // trees away from the paths
 for(let i=0,n=0;i<900&&n<62;i++){const x=5+Math.floor(rnd(i,1)*34),z=6+Math.floor(rnd(i,2)*100);if(Math.abs(x-mid(z))<5.5)continue;if([[36,42],[48,68],[83,91],[104,112]].some(([a,b])=>z>=a&&z<=b))continue;let bad=false;for(const k in trails)if(seg(trails[k],x,z)<3)bad=true;if(Math.hypot(x-8,z-28)<5||Math.hypot(x-36,z-27)<6||Math.hypot(x-31,z-33)<5||bad)continue;let near=false;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(get(x+a,GY+1,z+c)==WOOD)near=true;if(near)continue;tree(x,z,4+Math.floor(rnd(i,3)*4),2+(rnd(i,4)>.5?1:0));n++}
}
/* pixel textures, drawn here */
function atlas(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
 const px=(t,f)=>{for(let x=0;x<16;x++)for(let y=0;y<16;y++){g.fillStyle=f(x,y,rnd(x+t*17,y+t*5));g.fillRect((t%8)*16+x,Math.floor(t/8)*16+y,1,1)}};
 const pal=a=>(x,y,r)=>a[Math.floor(r*a.length)];
 const gr=['#64a344','#6cab4a','#5c993f','#73b350'],di=['#8f6238','#7f5530','#9b6d41','#86592f'],st=['#8b9097','#7d8289','#979ca3','#858a91'];
 px(0,pal(gr));px(1,(x,y,r)=>y<4+((x*7)%3)?gr[Math.floor(r*4)]:di[Math.floor(r*4)]);px(2,pal(di));
 px(3,(x,y,r)=>y%8==7||(x+(y>7?4:0))%8==7?'#6a6f76':st[Math.floor(r*4)]);
 px(4,(x,y,r)=>[[3,2],[4,3],[4,4],[5,5],[6,6],[6,7],[7,8],[8,8],[9,9],[9,10],[10,11],[7,9],[6,10],[5,11],[5,12],[10,7],[11,6],[12,5],[12,4]].some(p=>p[0]==x&&p[1]==y)?'#3b3029':['#b49a7c','#a98f71','#bfa688','#a08567'][Math.floor(r*4)]);
 px(5,(x,y,r)=>x%4==0?'#5a3d22':r>.5?'#76522f':'#6b4929');px(6,(x,y,r)=>r>.86?'#2f6b2c':['#3f8a35','#489a3c','#37802f'][Math.floor(r*3)]);
 px(7,pal(['#d9b97c','#cfae70','#e2c48a','#d4b476']));px(8,(x,y,r)=>x==0||y==0?'#cdbf9b':r>.93?'#d8caa5':'#f4ead0');
 px(9,(x,y,r)=>r>.8?'#245c39':['#2f7a48','#358650','#2a6f41'][Math.floor(r*3)]);px(10,(x,y,r)=>y%5==4?'#7a5228':r>.5?'#b98548':'#ad7a40');
 px(11,(x,y,r)=>x==0||y==0||x==15||y==15?'#7a4a1c':(x>5&&x<10&&y>5&&y<10)?'#ffd257':r>.5?'#d98b34':'#cf812c');px(12,pal(['#ecd9a0','#e4cf92','#f2e1ad']));
 px(13,(x,y,r)=>y<5+((x*5)%4)?gr[Math.floor(r*4)]:st[Math.floor(r*4)]);px(14,(x,y,r)=>{const d=Math.hypot(x-7.5,y-7.5);return Math.floor(d)%3==2?'#8c6237':'#a97b48'});
 const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t}
const TILE={[GRASS]:[0,1,2],[DIRT]:[2,2,2],[STONE]:[3,3,3],[CRACK]:[4,4,4],[WOOD]:[14,5,14],[LEAF]:[6,6,6],[PATH]:[7,2,2],[BONE]:[8,8,8],[HEDGE]:[9,9,9],[PLANK]:[10,10,10],[DOOR]:[11,11,11],[SAND]:[12,12,12],[MOSS]:[0,13,3]};
/* mesh with hidden faces removed and soft corner shading */
const F=[{d:[1,0,0],u:[0,0,-1],v:[0,1,0],o:[1,0,1]},{d:[-1,0,0],u:[0,0,1],v:[0,1,0],o:[0,0,0]},{d:[0,1,0],u:[1,0,0],v:[0,0,-1],o:[0,1,1]},{d:[0,-1,0],u:[1,0,0],v:[0,0,1],o:[0,0,0]},{d:[0,0,1],u:[1,0,0],v:[0,1,0],o:[0,0,1]},{d:[0,0,-1],u:[-1,0,0],v:[0,1,0],o:[1,0,0]}];
const C=16,mesh=new Map(),group=new THREE.Group();let mat;
const solid=(x,y,z)=>get(x,y,z)?1:0;
function chunk(cx,cz){const P=[],N=[],U=[],K=[],I=[];
 for(let y=0;y<Y;y++)for(let z=cz*C;z<Math.min(Z,cz*C+C);z++)for(let x=cx*C;x<Math.min(X,cx*C+C);x++){const t=V[id(x,y,z)];if(!t)continue;F.forEach((f,q)=>{const a=x+f.d[0],b=y+f.d[1],c=z+f.d[2];if(b<0||a<0||c<0||a>=X||c>=Z||get(a,b,c))return;
  const n=P.length/3,tl=TILE[t][q==2?0:q==3?2:1],tx=(tl%8)/8,ty=1-(Math.floor(tl/8)+1)/8,e=.004,ao=[];
  for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]]){const s=i?1:-1,r=j?1:-1,p=[0,1,2].map(k=>[x,y,z][k]+f.o[k]+f.u[k]*i+f.v[k]*j);P.push(...p);N.push(...f.d);U.push(tx+(i?.125-e:e),ty+(j?.125-e:e));
   const s1=solid(a+f.u[0]*s,b+f.u[1]*s,c+f.u[2]*s),s2=solid(a+f.v[0]*r,b+f.v[1]*r,c+f.v[2]*r),s3=solid(a+f.u[0]*s+f.v[0]*r,b+f.u[1]*s+f.v[1]*r,c+f.u[2]*s+f.v[2]*r);const o=s1&&s2?0:3-s1-s2-s3;ao.push(o);const l=[.55,.7,.85,1][o]*(.96+rnd(x,z,y)*.08);K.push(l,l,l)}
  if(ao[0]+ao[2]>ao[1]+ao[3])I.push(n,n+1,n+2,n,n+2,n+3);else I.push(n+1,n+2,n+3,n+1,n+3,n)})}
 const k=cx+','+cz,old=mesh.get(k);if(old){group.remove(old);old.geometry.dispose()}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.castShadow=true;mesh.set(k,m);group.add(m)}
function all(){mat=mat||new THREE.MeshLambertMaterial({map:atlas(),vertexColors:true});for(let a=0;a*C<X;a++)for(let b=0;b*C<Z;b++)chunk(a,b)}
function redraw(cells){const s=new Set();for(const[x,,z]of cells)for(const a of[x-1,x+1])for(const b of[z-1,z+1])if(a>=0&&b>=0&&a<X&&b<Z)s.add((a>>4)+','+(b>>4));for(const k of s)chunk(...k.split(',').map(Number))}
return{get,set,box,rnd,mid,build,all,redraw,group,trails,forks,seg}})();

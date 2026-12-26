{
const $=i=>document.getElementById(i),W=World,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let A=null,sound=true,T=0,playing=false,busy=0;

/* ---------- sound ---------- */
function audio(){try{A=A||new(window.AudioContext||window.webkitAudioContext)();A.resume()}catch(e){}}
function noise(d,f,g=.5){if(!A||!sound)return;const n=A.sampleRate*d|0,b=A.createBuffer(1,n,A.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n)**2;const s=A.createBufferSource(),l=A.createBiquadFilter(),v=A.createGain();s.buffer=b;l.type='lowpass';l.frequency.value=f;v.gain.value=g;s.connect(l).connect(v).connect(A.destination);s.start()}
function tone(f,f2,d,type='sine',g=.2,at=0){if(!A||!sound)return;const t=A.currentTime+at,o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(A.destination);o.start(t);o.stop(t+d)}
const sfx={smash(){noise(.6,800,1);tone(110,38,.5,'triangle',.5)},whoosh(){noise(.25,1400,.25)},bonk(){tone(260,140,.18,'square',.08)},crunch(){for(let i=0;i<4;i++)setTimeout(()=>noise(.09,2800,.7),i*60)},munch(){for(let i=0;i<3;i++)setTimeout(()=>noise(.1,1500,.35),i*130)},step(h){noise(h?.12:.04,h?160:600,h?.6:.07)},win(){[392,494,587,784].forEach((f,i)=>tone(f,f,.35,'triangle',.18,i*.12))},pop(){tone(300,720,.13,'sine',.2)},jump(){tone(240,480,.16,'sine',.14)},roar(){tone(130,52,1,'sawtooth',.2);noise(1,520,.6)},low(){tone(90,150,1,'sine',.35)},bird(){const f=1500+Math.random()*900;for(let i=0;i<3;i++)tone(f,f*1.25,.08,'sine',.025,i*.13)},splash(){noise(.4,1800,.4)}};
function voice(t){try{const s=speechSynthesis;s.cancel();if(!sound)return;const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.92;u.pitch=1.1;s.speak(u)}catch(e){}}
let sayT=0;function say(t,force=true){if(!force&&T-sayT<4)return;sayT=T;if($('say').textContent!=t||T-sayT>6){$('say').textContent=t;voice(t)}$('say').classList.remove('pop');void $('say').offsetWidth;$('say').classList.add('pop')}

/* ---------- scene ---------- */
const cv=$('view'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(58,1,.08,140);
const DAY={sky:new THREE.Color('#9fdcf7'),near:34,far:86,sun:new THREE.Color('#fff2d4'),amb:.68},DUSK={sky:new THREE.Color('#f2a06a'),near:9,far:34,sun:new THREE.Color('#ffb070'),amb:.66};
S.background=DAY.sky.clone();S.fog=new THREE.Fog(DAY.sky.clone(),DAY.near,DAY.far);
const hemi=new THREE.HemisphereLight('#dff3ff','#8a7a50',DAY.amb),sun=new THREE.DirectionalLight('#fff2d4',.62);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:70});sun.shadow.bias=-.0012;sun.shadow.normalBias=.04;S.add(hemi,sun,sun.target);
let dpr=Math.min(devicePixelRatio||1,2);
function fit(){const w=innerWidth,h=innerHeight;R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?66:54;cam.updateProjectionMatrix()}
addEventListener('resize',fit);

const water=new THREE.Mesh(new THREE.PlaneGeometry(X,9.6,22,5),new THREE.MeshLambertMaterial({color:'#3aa0d8',transparent:true,opacity:.78}));water.rotation.x=-Math.PI/2;water.position.set(X/2,GY-.75,59.5);S.add(water);
const basic=c=>new THREE.MeshLambertMaterial({color:c}),cube=new THREE.BoxGeometry(1,1,1);
/* clouds, flowers, volcano */
{const c=new THREE.InstancedMesh(cube,new THREE.MeshBasicMaterial({color:'#fff',fog:false,transparent:true,opacity:.9}),40),m=new THREE.Matrix4();for(let i=0;i<40;i++){const k=i>>2;m.compose(new THREE.Vector3(-30+W.rnd(k,1)*110+(i%4)*4,30+W.rnd(k,2)*8,k*21+W.rnd(i,3)*5),new THREE.Quaternion(),new THREE.Vector3(7+W.rnd(i,4)*6,1.6,5+W.rnd(i,5)*4));c.setMatrixAt(i,m)}S.add(c);c.frustumCulled=false}
const flora=new THREE.Group();S.add(flora);
function plantFlowers(){const n=260,st=new THREE.InstancedMesh(cube,basic('#3f8a35'),n),hd=new THREE.InstancedMesh(cube,new THREE.MeshLambertMaterial(),n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=['#ff7a59','#ffd257','#c38bff','#ffffff','#ff9ecb'];let k=0;for(let i=0;i<2600&&k<n;i++){const x=4+W.rnd(i,11)*36,z=5+W.rnd(i,12)*180,fx=x|0,fz=z|0;if(W.get(fx,GY-1,fz)!=GRASS||W.get(fx,GY,fz))continue;const h=.25+W.rnd(i,13)*.35;m.compose(new THREE.Vector3(x,GY+h/2,z),q,new THREE.Vector3(.08,h,.08));st.setMatrixAt(k,m);m.compose(new THREE.Vector3(x,GY+h,z),q,new THREE.Vector3(.24,.16,.24));hd.setMatrixAt(k,m);hd.setColorAt(k,new THREE.Color(c[i%5]));k++}st.count=hd.count=k;st.frustumCulled=hd.frustumCulled=false;flora.add(st,hd)}

/* ---------- footprints ---------- */
const SHAPE={rex:['......#......','......#......','..#...#...#..','..##..#..##..','...##.#.##...','....#####....','.....###.....','......#......','.............','.............'],brachio:['...#..#..#...','..#########..','.###########.','#############','#############','#############','#############','.###########.','..#########..'],trike:['...##...##...','...##...##...','.##.......##.','.##.#####.##.','...#######...','...#######...','...#######...','....#####....','.............']};
function printTex(k,bg){const c=document.createElement('canvas');c.width=13;c.height=13;const g=c.getContext('2d');SHAPE[k].forEach((r,y)=>[...r].forEach((q,x)=>{if(q=='#'){g.fillStyle=bg||'#4a2f16';g.fillRect(x,y+2,1,1)}}));const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t}
const printMat={};for(const k in SHAPE)printMat[k]=new THREE.MeshBasicMaterial({map:printTex(k),transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const flat=new THREE.PlaneGeometry(1,1);flat.rotateX(-Math.PI/2);flat.rotateY(Math.PI);
function layTrail(k,pts,size){const P=[];let acc=.6,side=1;for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],l=Math.hypot(c-a,d-b),yaw=Math.atan2(c-a,d-b);for(let s=0;s<l;s+=.05){acc+=.05;if(acc>size*(k=='rex'?1.25:.98)){acc=0;side*=-1;const w=k=='rex'?.25:size*.46,x=a+(c-a)*s/l+Math.cos(yaw)*w*side,z=b+(d-b)*s/l-Math.sin(yaw)*w*side;P.push([x,z,yaw])}}}
 const m=new THREE.InstancedMesh(flat,printMat[k],P.length),M=new THREE.Matrix4(),e=new THREE.Euler();P.forEach(([x,z,y],i)=>m.setMatrixAt(i,M.compose(new THREE.Vector3(x,GY+.025,z),new THREE.Quaternion().setFromEuler(e.set(0,y,0)),new THREE.Vector3(size,1,size))));m.frustumCulled=false;S.add(m)}
const own=new THREE.InstancedMesh(flat,printMat.trike,70);own.frustumCulled=false;own.count=0;S.add(own);let ownN=0,ownLast=[0,0],ownSide=1;
function stamp(x,z,yaw){if(Math.hypot(x-ownLast[0],z-ownLast[1])<.62)return;ownLast=[x,z];ownSide*=-1;const e=new THREE.Euler(0,yaw,0);own.setMatrixAt(ownN%70,new THREE.Matrix4().compose(new THREE.Vector3(x+Math.cos(yaw)*.17*ownSide,GY+.03,z-Math.sin(yaw)*.17*ownSide),new THREE.Quaternion().setFromEuler(e),new THREE.Vector3(.52,1,.52)));ownN++;own.count=Math.min(70,ownN);own.instanceMatrix.needsUpdate=true}

/* ---------- characters ---------- */
const INFO={ali:{n:'Ali',r:.34,h:1.55,v:5.2,act:'Jump',dist:6.2,ty:1.3},trike:{n:'Baby Triceratops',s:'Baby',r:.4,h:.94,v:4.6,act:'Nudge',dist:4.6,ty:.8,scale:.36},rex:{n:'T. rex',s:'T. rex',r:1.05,h:4.4,v:6.4,act:'Bite',dist:11,ty:3},brachio:{n:'Brachiosaurus',s:'Brachio',r:1.4,h:6,v:5,act:'Stretch',dist:15.5,ty:5},anky:{n:'Ankylosaurus',s:'Ankylo',r:1.15,h:1.95,v:5,act:'Tail swing',dist:9,ty:1.7}};
const Mod={};for(const k of['ali','trike','rex','brachio','anky']){Mod[k]=Models[k]();Mod[k].root.scale.setScalar(INFO[k].scale||1);Mod[k].root.visible=false;S.add(Mod[k].root);Mod[k].ph=0;Mod[k].t=9}
const mommy=Models.trike();mommy.root.scale.setScalar(1.25);S.add(mommy.root);mommy.ph=0;mommy.t=9;
const guests={};for(const[k,x,z,y]of[['rex',8,141,Math.PI],['brachio',22,141.5,Math.PI],['brachio',36.5,172,Math.PI],['rex',22,172,Math.PI]]){const m=Models[k]();m.root.position.set(x,GY,z);m.root.rotation.y=y;m.root.scale.setScalar(.8);m.ph=0;m.t=9;S.add(m.root);guests[x+'_'+z]=Object.assign(m,{k,x,z,seen:false})}
function animate(m,k,dt,mv,act){m.t+=dt;m.ph+=dt*mv*(k=='ali'?11:k=='trike'?12:k=='anky'?8:k=='rex'?6.5:4.6);const a=Math.min(1,mv)*(k=='ali'?.85:.5),s=Math.sin(m.ph),br=Math.sin(T*2.1+(m.x||0))*.02;
 m.legs.forEach((l,i)=>l.rotation.x=Math.sin(m.ph+m.gait[i])*a);if(m.arms)m.arms.forEach((l,i)=>l.rotation.x=-Math.sin(m.ph+m.gait[i])*a);
 m.tail.forEach((t,i)=>{t.rotation.y=Math.sin(T*1.7-i*.6)*.1+Math.sin(m.ph-i*.7)*.1*a;t.rotation.x=k=='anky'?.03:k=='rex'?-.03:0});
 m.body.rotation.z=s*.03*a;m.head.rotation.x=br;m.head.rotation.y=Math.sin(T*.7)*.08;
 if(k=='rex'){let q=0,j=.1;if(m.t<.7){const u=m.t/.7;q=u<.35?-.35*u/.35:lerp(-.35,.5,Math.min(1,(u-.35)/.2))*(1-Math.max(0,(u-.6)/.4));j=u<.4?.85*u/.4:u<.55?lerp(.85,0,(u-.4)/.15):.1}m.head.rotation.x+=q;m.body.rotation.x=q*.55;m.jaw.rotation.x=j}
 if(k=='brachio'){let u=0;if(m.t<2.2){u=m.t<.7?m.t/.7:m.t<1.5?1:1-(m.t-1.5)/.7;u=u*u*(3-2*u)}m.up=u;m.neck.forEach((n,i)=>{n.rotation.x=lerp(i?.23:.36,.015,u);n.rotation.y=Math.sin(T*.8+i*.4)*.02});m.head.rotation.x=lerp(-1.15,-.05,u)+br}
 if(k=='anky'){m.spin=0;if(m.t<.75){const u=m.t/.75,e=u<.2?-.12*u/.2:lerp(-.12,1,1-(1-(u-.2)/.8)**3);m.spin=e*TAU;m.tail.forEach(t=>t.rotation.y=-.32*Math.sin(u*Math.PI))}}
 if(k=='trike'&&m.t<.45)m.head.rotation.x+=Math.sin(m.t/.45*Math.PI)*.6}

/* ---------- state ---------- */
const st={kind:'ali',x:22,y:GY,z:9,yaw:0,vy:0,mv:0,ground:true},baby={x:23.4,y:GY,z:8.4,yaw:0,mv:0},left={x:0,z:0,on:false};
let friends=['ali','trike'],flags={},log={},yawC=0,pitch=.42,camD=6,met={},boxT=0,quiet=0,evening=0,wins=0,started=0;
const HOME={rex:[8,28,2.4],brachio:[36,27,-2.4],anky:[30,34,-1.9]};
const sleepMat=new THREE.MeshLambertMaterial({color:'#a9adb3',vertexColors:true});Mod.anky.root.traverse(o=>{if(o.isMesh)o.material=sleepMat});
/* leaf bunch and drawbridge */
const bunch=new THREE.Group();{const p=Models.part,E=Models.E,B=Models.B;bunch.add(p(.25,[E(0,0,0,5,4,5,(x,y,z)=>(x*5+y*3+z*7+70)%9==0?'#ff7a59':(x+y+z)%2?'#7ed04b':'#5cb338'),B(0,4,0,0,12,0,'#3f7a2c')]));bunch.position.set(22,GY+10.4,51);S.add(bunch)}
const bridge=new THREE.Group();{const g=Models.part(.5,[Models.B(-4,0,0,5,1,18,(x,y,z)=>z%2?'#b98548':'#8f6232')]);g.position.x=-.25;bridge.add(g);bridge.position.set(22.5,GY-.75,54.6);bridge.rotation.x=-Math.PI/2+.08;S.add(bridge);const v=new THREE.Mesh(cube,basic('#3f7a2c'));v.scale.set(.14,.14,3.6);v.position.set(22,GY+9.1,52.9);bridge.vine=v;S.add(v)}
/* lever behind the cliff */
const lever=new THREE.Group();{const a=new THREE.Mesh(cube,basic('#6b4929'));a.scale.set(.8,.5,.8);a.position.y=.25;const b=new THREE.Mesh(cube,basic('#ff7a59'));b.scale.set(.18,1,.18);b.position.y=.5;const p=new THREE.Group();p.position.y=.4;p.rotation.z=.6;b.position.y=.5;p.add(b);lever.add(a,p);lever.arm=p;lever.position.set(19,GY,113.6);S.add(lever)}
/* helper arrow */
const arrow=Models.part(.12,[Models.B(-1,0,-4,1,1,1,'#ffd257'),Models.B(-3,0,1,3,1,2,'#ffd257'),Models.B(-2,0,3,2,1,3,'#ffd257'),Models.B(-1,0,4,1,1,4,'#ffd257'),Models.B(0,0,5,0,1,5,'#ffd257')]);arrow.castShadow=false;arrow.material=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});S.add(arrow);

/* ---------- flying blocks ---------- */
const NB=170,bits=new THREE.InstancedMesh(cube,new THREE.MeshLambertMaterial(),NB),bp=[...Array(NB)].map(()=>({t:0}));bits.frustumCulled=false;S.add(bits);let bi=0;
{const c=new THREE.Color('#fff');for(let i=0;i<NB;i++)bits.setColorAt(i,c)}
function burst(x,y,z,n,cols,v=6,s=.3){if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++){const b=bp[bi];const a=Math.random()*TAU,q=v*(.3+Math.random()*.7);Object.assign(b,{t:1,x:x+Math.random()-.5,y:y+Math.random()-.5,z:z+Math.random()-.5,vx:Math.cos(a)*q,vz:Math.sin(a)*q,vy:v*(.5+Math.random()),s:s*(.5+Math.random()),r:Math.random()*6,heart:0});bits.setColorAt(bi,new THREE.Color(cols[i%cols.length]));bi=(bi+1)%NB}bits.instanceColor.needsUpdate=true}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
function moveBits(dt){bp.forEach((b,i)=>{if(b.t>0){b.t-=dt*.8;b.vy-=17*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.r+=dt*7;if(b.y<GY+.1&&b.vy<0&&W.get(b.x|0,GY-1,b.z|0)){b.y=GY+.1;b.vy*=-.4;b.vx*=.6;b.vz*=.6}}const s=b.t>0?b.s*Math.min(1,b.t*3):0;bits.setMatrixAt(i,_m.compose(_p.set(b.x||0,b.y||0,b.z||0),_q.setFromEuler(_e.set(b.r||0,b.r||0,0)),_s.set(s,s,s)))});bits.instanceMatrix.needsUpdate=true}

/* ---------- collisions ---------- */
const soft=t=>t==LEAF;
function hit(x,y,z,r,h){let what=0;for(let a=Math.floor(x-r);a<=Math.floor(x+r);a++)for(let c=Math.floor(z-r);c<=Math.floor(z+r);c++){for(let b=Math.floor(y+.02);b<=Math.floor(y+h-.02);b++){const t=W.get(a,b,c);if(t&&!soft(t)){what=t;if(t!=STONE&&t!=MOSS)return t}}if(!W.get(a,GY-1,c)&&c>=54&&c<=64)return'water'}return what}
function walk(o,dx,dz,i){let b=0;for(const[mx,mz]of[[dx,0],[0,dz]]){if(!mx&&!mz)continue;const nx=o.x+mx,nz=o.z+mz,w=hit(nx,o.y,nz,i.r,i.h);if(!w){o.x=nx;o.z=nz}else if(w!='water'&&!hit(nx,o.y+1.01,nz,i.r,i.h)&&o.y-GY<1){o.x=nx;o.z=nz;o.y+=1.01;o.vy=0}else b=w}return b}
function drop(o,dt,i){o.vy=(o.vy||0)-24*dt;let ny=o.y+o.vy*dt;if(o.vy<=0&&hit(o.x,ny,o.z,i.r*.9,.3)){ny=Math.ceil(ny-.001);let k=0;while(hit(o.x,ny,o.z,i.r*.9,.3)&&k++<3)ny++;o.vy=0;o.ground=true}else o.ground=o.vy>-1&&o.ground&&false;o.y=Math.max(ny,GY-3)}

/* ---------- switching ---------- */
function chips(){$('chips').innerHTML='';for(const k of['ali','trike','anky','brachio','rex']){const b=document.createElement('button'),on=friends.includes(k);b.id='be-'+k;b.disabled=!on;b.setAttribute('aria-pressed',k==st.kind);b.setAttribute('aria-label',on?INFO[k].n:'A friend to find');b.innerHTML=`<img alt="" src="${pics[k]}"><span>${on?(INFO[k].s||'Ali'):'?'}</span>`;b.onclick=()=>be(k);$('chips').append(b)}$('act').querySelector('span').textContent=INFO[st.kind].act}
function be(k,quietly){if(k==st.kind||busy>0||!friends.includes(k))return;const i=INFO[k];let ok=!hit(st.x,GY,st.z,i.r,i.h),x=st.x,z=st.z;if(!ok)for(let q=1;q<9&&!ok;q++)for(let a=0;a<12&&!ok;a++){x=st.x+Math.cos(a/12*TAU)*q*.7;z=st.z+Math.sin(a/12*TAU)*q*.7;const s=W.get(x|0,GY,z|0);ok=!s&&!hit(x,GY,z,i.r,i.h)&&(z<108)==(st.z<108)}
 if(!ok){say('Too tight here! Walk to an open place first.');sfx.bonk();return}
 const was=st.kind;if(k=='trike'){left.on=true;left.x=st.x;left.z=st.z;left.yaw=st.yaw;st.x=baby.x;st.z=baby.z;st.yaw=baby.yaw;st.y=GY}else{if(was=='trike'){baby.x=st.x;baby.z=st.z;baby.yaw=st.yaw;if(left.on&&!(left.z<108&&st.z>111&&!flags.door)){x=left.x;z=left.z;if(hit(x,GY,z,i.r,i.h)){x=st.x;z=st.z}}left.on=false}st.x=x;st.z=z;st.y=GY}
 st.kind=k;st.vy=0;Mod[k].t=9;if(k!='ali'||was!='trike')burst(st.x,GY+i.h*.5,st.z,22,['#fff','#ffe9a8','#bfe9ff'],5,.4);sfx.pop();chips();if(!quietly)say({ali:'You are Ali! Walk and jump.',trike:'You are the baby! You are very small.',rex:'You are riding T. rex! Tap Bite.',brachio:'You are riding Brachiosaurus! Tap Stretch to reach up high.',anky:'You are riding Ankylosaurus! Tap Tail swing.'}[k]);quiet=0}

/* ---------- actions: each body really does something ---------- */
const TRY={rocks:'anky',bridge:'brachio',bones:'rex',tunnel:'trike'};
function tried(id){const l=log[id]=log[id]||[];if(l.at(-1)!=st.kind)l.push(st.kind)}
function breakNear(x,y,z,r,types){const c=[];for(let a=Math.floor(x-r);a<=x+r;a++)for(let b=GY;b<=y+r;b++)for(let d=Math.floor(z-r);d<=z+r;d++)if(types.includes(W.get(a,b,d))&&Math.hypot(a+.5-x,(b+.5-y)*.6,d+.5-z)<=r)c.push([a,b,d,W.get(a,b,d)]);for(const[a,b,d]of c)W.set(a,b,d,AIR);if(c.length){W.redraw(c);for(const q of c.slice(0,26))burst(q[0]+.5,q[1]+.5,q[2]+.5,3,{[CRACK]:['#b49a7c','#8f7758'],[BONE]:['#f4ead0','#d8caa5'],[LEAF]:['#489a3c','#7ed04b']}[q[3]]||['#fff'],6,.42)}return c}
const nearest=(t,r)=>{let m=r,p=null;for(let a=Math.floor(st.x-r);a<=st.x+r;a++)for(let d=Math.floor(st.z-r);d<=st.z+r;d++)for(let b=GY;b<GY+6;b++)if(W.get(a,b,d)==t){const l=Math.hypot(a+.5-st.x,d+.5-st.z);if(l<m){m=l;p=[a+.5,b+.5,d+.5]}}return p};
const hits={rocks:0,bones:0};let shake=0,cool=0,pend=null;
function act(){if(!playing||busy>0||cool>0)return;const k=st.kind,m=Mod[k];quiet=0;m.t=0;cool={ali:.1,trike:.45,rex:.7,brachio:1.7,anky:.75}[k];
 if(k=='ali'){if(st.vy==0){st.vy=8.6;sfx.jump()}return}
 sfx.whoosh();if(k=='rex')setTimeout(()=>noise(.25,500,.3),50);if(k=='brachio')sfx.low();pend={t:{trike:.2,rex:.34,brachio:.75,anky:.4}[k],k}}
function land(k){const fx=Math.sin(st.yaw),fz=Math.cos(st.yaw);
 if(k=='anky'){const p=nearest(CRACK,5);breakNear(st.x,GY+1,st.z,3.4,[LEAF]);if(p){tried('rocks');const c=breakNear(p[0],GY+1.5,p[2],2.3,[CRACK]);sfx.smash();shake=.5;hits.rocks++;if(hits.rocks>=3&&!flags.rocks){flags.rocks=1;breakNear(22.5,GY+2,39.5,9,[CRACK]);good('Smash! That heavy tail club is like a hammer. The path is open!')}else if(!flags.rocks)say('Crack! The bony tail club breaks rock. Swing again!');return}
  if(nearest(BONE,5)){tried('bones');sfx.bonk();say('Thud. These springy bones just wobble. Who can bite them?');return}if(nearBunch(7)){tried('bridge');say('My neck is short and I live near the ground. Who can reach up high?')}return}
 if(k=='rex'){const x=st.x+fx*2.6,z=st.z+fz*2.6;const p=nearest(BONE,5.2);if(p){tried('bones');breakNear(p[0],GY+2,p[2],2.1,[BONE]);sfx.crunch();shake=.4;hits.bones++;if(hits.bones>=3&&!flags.bones){flags.bones=1;breakNear(22.5,GY+3,87.5,9,[BONE]);good('Crunch! T. rex has a bone-crushing bite. The path is open!')}else if(!flags.bones)say('Crunch! Big teeth break bone. Bite again!');return}
  if(nearest(CRACK,5.2)){tried('rocks');sfx.bonk();say('Ow! Teeth are no good on rock. Who has a hammer on their tail?');return}if(nearBunch(8)){tried('bridge');sfx.bonk();say('Snap! Too high for me, and I only eat meat.');return}breakNear(x,GY+3,z,1.8,[LEAF]);return}
 if(k=='brachio'){if(nearBunch(8.5)){tried('bridge');flags.bridge=1;bunch.fall=.01;sfx.munch();burst(22,GY+10,51,30,['#7ed04b','#5cb338','#ff7a59'],5,.45);busy=3.2;st.look=1;good('Munch! That long neck reached the top. Look, the bridge!',1);return}
  const h=headPos();breakNear(h.x,h.y,h.z,2.2,[LEAF]);if(nearest(CRACK,6)){tried('rocks');say('My neck is long, but it cannot break rocks. Who has a heavy tail?')}else if(nearest(BONE,6)){tried('bones');say('My small teeth are for leaves, not bones. Who has big teeth?')}return}
 if(k=='trike'){if(nearest(CRACK,2)){tried('rocks');sfx.bonk();say('Bonk! My horns are still too small. Who has a heavy tail?')}else if(nearest(BONE,2)){tried('bones');sfx.bonk();say('My beak snips plants. These bones are too hard!')}else if(nearBunch(6)){tried('bridge');say('I am so small! Who can reach up there?')}}}
const nearBunch=r=>!flags.bridge&&Math.hypot(st.x-22,st.z-51)<r;
function headPos(){const v=new THREE.Vector3();Mod[st.kind].head.getWorldPosition(v);return v}
function good(t,keep){sfx.win();say(t);quiet=0;save()}

/* ---------- meeting friends ---------- */
const HELLO={rex:'“You’re too small!” laughed T. rex. “Be kind!” said Ali. “I’m sorry. Hop on!” Those prints were mine: three long claws.',brachio:'Brachiosaurus says hello from way up there! Big round feet made those prints. Hop on!',anky:'That bumpy rock is an Ankylosaurus! Bony armour on its back, and a heavy club on its tail. Hop on!'};
function meet(k){friends.push(k);met[k]=1;log.met=(log.met||[]).concat(k);k=='rex'?sfx.roar():k=='brachio'?sfx.low():sfx.win();if(k=='anky')Mod.anky.root.traverse(o=>{if(o.isMesh)o.material=Models.mat});busy=1.1;meetK=k;say(HELLO[k]);save()}
let meetK=null;
const WHY={water:'Splash! Too deep to walk. We need that bridge to come down.',[CRACK]:'Cracked rocks block the way. Who can smash them?',[BONE]:'Giant bones block the way. Who can bite through?',[DOOR]:'A big door. The lever is on the other side!'};
function blocked(w){if(w=='water'&&!flags.bridge){if(T-(blocked.t||0)>5){blocked.t=T;sfx.splash();say(WHY.water)}}else if(WHY[w]&&T-(blocked.t||0)>7){blocked.t=T;say(WHY[w])}
 if(!flags.door&&st.kind!='trike'&&st.z>105&&st.z<109&&Math.abs(st.x-19)<2.6&&T-(blocked.u||0)>5){blocked.u=blocked.t=T;tried('tunnel');sfx.bonk();say({ali:'Even I am too big for this tunnel! Who is smaller?',rex:'Bump! Much too big. Who is small enough?',brachio:'Bump! Way too tall. Who is small enough?',anky:'Bump! Too wide and spiky. Who is small enough?'}[st.kind])}}

/* ---------- where next ---------- */
function goal(){if(!flags.rocks)return friends.includes('anky')?[22.5,37]:T-started>50&&quiet>12?[30,33]:null;if(!flags.bridge)return friends.includes('brachio')?[22,49]:[36,25];if(!flags.bones)return friends.includes('rex')?[22.5,84]:[8,26];if(!flags.door)return st.z>111&&st.kind=='trike'?[19,113.6]:[19,107];return null}
const ZONE=[[()=>!flags.rocks,'Follow the footprints! Mommy’s look like the baby’s, only bigger.'],[()=>!flags.bridge,'A deep river! The bridge is tied up by that high bunch of leaves.'],[()=>!flags.bones,'Keep following mommy’s prints!'],[()=>!flags.door,'A cliff! There is a tiny tunnel, and a big door.'],[()=>1,'It is getting dark. Three trails! Which footprints match the baby’s?']];
let zone=0;function zoneTick(){const z=flags.door?4:flags.bones&&st.z>98?3:flags.bridge&&st.z>62?2:flags.rocks&&st.z>42?1:0;if(z>zone){zone=z;say(ZONE[z][1])}}

/* ---------- save within the visit ---------- */
function save(){try{localStorage.setItem('ali3d',JSON.stringify({flags,friends,log,x:st.x,z:st.z}))}catch(e){}}
let saved=null;try{saved=JSON.parse(localStorage.getItem('ali3d'))}catch(e){}
function restore(d){if(!d)return;flags=d.flags||{};friends=d.friends||friends;log=d.log||{};W.build(flags);const p=flags.door?[22,118]:flags.bones?[22,95]:flags.bridge?[22,68]:flags.rocks?[22,44]:[22,14];st.x=p[0];st.z=p[1];baby.x=p[0]+1.4;baby.z=p[1]-.6;if(friends.includes('anky'))Mod.anky.root.traverse(o=>{if(o.isMesh)o.material=Models.mat});if(flags.bridge){bridge.visible=bunch.visible=bridge.vine.visible=false}if(flags.door)lever.arm.rotation.z=-.6}

/* ---------- input ---------- */
const joy={id:null,x:0,y:0,ox:0,oy:0},look={id:null,x:0,y:0},keys={};
cv.addEventListener('pointerdown',e=>{audio();if(!playing)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(joy.id==null&&e.clientX<innerWidth*.6&&e.clientY>innerHeight*.35&&e.pointerType!='mouse'||joy.id==null&&e.pointerType=='mouse'&&e.clientX<innerWidth*.4&&e.clientY>innerHeight*.5){Object.assign(joy,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0});$('joy').style.transform=`translate(${e.clientX-60}px,${e.clientY-60}px)`;$('joy').classList.add('on')}else if(look.id==null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY})});
cv.addEventListener('pointermove',e=>{if(e.pointerId==joy.id){let x=(e.clientX-joy.ox)/46,y=(e.clientY-joy.oy)/46,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;$('nub').style.transform=`translate(${x*36}px,${y*36}px)`}else if(e.pointerId==look.id){yawC-=(e.clientX-look.x)*.007;pitch=cl(pitch+(e.clientY-look.y)*.004,.12,1.05);look.x=e.clientX;look.y=e.clientY;look.t=T}});
const lift=e=>{if(e.pointerId==joy.id){joy.id=null;joy.x=joy.y=0;$('joy').classList.remove('on');$('nub').style.transform='';home()}if(e.pointerId==look.id)look.id=null};
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,lift);
function home(){$('joy').style.transform=`translate(18px,${innerHeight-146}px)`}addEventListener('resize',home);
$('act').addEventListener('pointerdown',e=>{e.preventDefault();audio();act()});$('act').addEventListener('click',e=>{if(e.detail==0)act()});
addEventListener('keydown',e=>{keys[e.code]=1;if(!playing)return;if(e.code=='Space'&&document.activeElement.tagName!='BUTTON'){e.preventDefault();act()}const n='12345'.indexOf(e.key);if(n>=0)be(['ali','trike','anky','brachio','rex'][n])});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('#end'))e.preventDefault()},{passive:false});
$('snd').onclick=()=>{sound=!sound;$('snd').textContent=sound?'Sound on':'Sound off';if(!sound)try{speechSynthesis.cancel()}catch(e){}};

/* ---------- main step ---------- */
let stepT=0,camP=new THREE.Vector3(22,9,0),done=false,hugT=0;
function step(dt){T+=dt;const i=INFO[st.kind],m=Mod[st.kind];cool=Math.max(0,cool-dt);busy=Math.max(0,busy-dt);quiet+=dt;
 if(meetK&&busy<=0){const k=meetK;meetK=null;const h=HOME[k];st.x=lerp(st.x,h[0],.6);st.z=lerp(st.z,h[1],.6);chips();be(k,true)}
 let jx=joy.x,jy=joy.y;if(keys.KeyA||keys.ArrowLeft)jx=-1;if(keys.KeyD||keys.ArrowRight)jx=1;if(keys.KeyW||keys.ArrowUp)jy=-1;if(keys.KeyS||keys.ArrowDown)jy=1;let l=Math.min(1,Math.hypot(jx,jy));if(l<.14||busy>0||!playing||done)l=0;
 const slow=st.kind=='brachio'&&m.t<2?.15:st.kind=='anky'&&m.t<.6?.4:1;st.mv=lerp(st.mv,l*slow,1-Math.exp(-dt*10));
 if(l){const want=yawC+Math.atan2(-jx,-jy);st.yaw+=angd(st.yaw,want)*(1-Math.exp(-dt*(st.kind=='ali'||st.kind=='trike'?12:6)));const v=i.v*st.mv*dt,b=walk(st,Math.sin(want)*v,Math.cos(want)*v,i);if(b){boxT+=dt;if(boxT>.25)blocked(b)}else boxT=0;
  if(!look.id&&T-(look.t||-9)>1.5){const d=angd(yawC,st.yaw);if(Math.abs(d)<2.3)yawC+=d*dt*1.1*l}stepT+=dt*st.mv;if(stepT>{ali:.3,trike:.24,rex:.48,brachio:.68,anky:.38}[st.kind]&&st.ground!==0){stepT=0;const h=st.kind=='rex'||st.kind=='brachio';sfx.step(h);if(h)shake=Math.max(shake,.07)}quiet=l?Math.min(quiet,quiet):quiet}
 drop(st,dt,i);if(pend&&(pend.t-=dt)<=0){const p=pend;pend=null;if(p.k==st.kind)land(p.k)}
 // baby follows, or Ali waits
 if(st.kind=='trike'){baby.x=st.x;baby.z=st.z;baby.y=st.y;baby.yaw=st.yaw;baby.mv=st.mv;stamp(st.x,st.z,st.yaw)}
 else{const need=1.3+i.r*1.5,dx=st.x-baby.x,dz=st.z-baby.z,d=Math.hypot(dx,dz);let mv=0;if(d>need){const v=Math.min((d-need)*3,8)*dt,y=Math.atan2(dx,dz);baby.yaw+=angd(baby.yaw,y)*(1-Math.exp(-dt*9));const w=walk(baby,Math.sin(y)*v,Math.cos(y)*v,INFO.trike);mv=w?.4:Math.min(1.3,v/dt/4.6);if(d>16||(w&&d>7)){baby.x=st.x-Math.sin(st.yaw)*need*.8;baby.z=st.z-Math.cos(st.yaw)*need*.8;if(hit(baby.x,GY,baby.z,.4,.9)){baby.x=st.x;baby.z=st.z}}stamp(baby.x,baby.z,baby.yaw)}baby.mv=lerp(baby.mv,mv,1-Math.exp(-dt*8));drop(baby,dt,INFO.trike)}
 // place models
 for(const k of['rex','brachio','anky']){const o=Mod[k],on=st.kind==k,wait=!friends.includes(k)||meetK==k;o.root.visible=on||wait;if(on){o.root.position.set(st.x,st.y,st.z);animate(o,k,dt,st.mv);o.root.rotation.y=st.yaw+(o.spin||0)}else if(wait){const h=HOME[k];o.root.position.set(h[0],GY-(k=='anky'&&meetK!=k?.42:0),h[1]);const near=Math.hypot(st.x-h[0],st.z-h[1])<9;o.root.rotation.y+=angd(o.root.rotation.y,near&&k!='anky'?Math.atan2(st.x-h[0],st.z-h[1]):h[2])*dt*2;if(k!='anky'||meetK==k)animate(o,k,dt,0);else o.body.scale.y=1+Math.sin(T*2)*.03;if(playing&&!meetK&&busy<=0&&Math.hypot(st.x-h[0],st.z-h[1])<(k=='brachio'?4.6:k=='rex'?4.2:3.3)+i.r)meet(k)}}
 Mod.trike.root.visible=true;const bo=Mod.trike;bo.root.position.set(baby.x,baby.y,baby.z);bo.root.rotation.y=baby.yaw;animate(bo,'trike',dt,baby.mv);
 const a=Mod.ali;a.root.visible=true;if(st.kind=='ali'){a.root.position.set(st.x,st.y,st.z);a.root.rotation.set(0,st.yaw,0);animate(a,'ali',dt,st.mv);if(st.vy>1||st.y>GY+.2&&!W.get(st.x|0,(st.y-.2)|0,st.z|0))a.arms.forEach(q=>q.rotation.x=-2.6)}
 else if(st.kind=='trike'){a.root.position.set(left.x,GY,left.z);a.root.rotation.set(0,Math.atan2(st.x-left.x,st.z-left.z),0);animate(a,'ali',dt,0);a.arms[0].rotation.x=-2.7+Math.sin(T*7)*.2}
 else{const q=m.seat,s=Math.sin(m.ph*2)*.05*st.mv,y=m.root.rotation.y;a.root.position.set(st.x+Math.sin(y)*q[2],st.y+q[1]+s-(.25),st.z+Math.cos(y)*q[2]);a.root.rotation.set(0,y,0);animate(a,'ali',dt,0);a.legs.forEach((g,n)=>{g.rotation.x=-1.25;g.rotation.y=n?-.5:.5});a.arms.forEach(g=>g.rotation.x=-.8)}if(st.kind=='ali'||st.kind=='trike')a.legs.forEach(g=>g.rotation.y=0);
 for(const k in guests){const g=guests[k];g.root.visible=Math.abs(g.z-st.z)<40&&st.z>104;if(!g.root.visible)continue;animate(g,g.k,dt,0);const d=Math.hypot(st.x-g.x,st.z-g.z);if(d<6.5+i.r&&!g.seen){g.seen=true;(log.maze=log.maze||[]).push(g.k);if(!done&&flags.door){g.k=='rex'?sfx.roar():sfx.low();g.t=0;say(g.k=='rex'?'Three long claws. These are T. rex prints! Go back and match the baby’s feet.':'Big and round. These are Brachiosaurus prints! Go back and match the baby’s feet.')}}}
 mommy.root.position.set(12,GY,181);mommy.root.visible=st.z>135;if(mommy.root.visible){mommy.root.rotation.y=Math.atan2(st.x-12,st.z-181);animate(mommy,'trike',dt,0);const d=Math.hypot(st.x-12,st.z-181);if(!done&&d<6.5+i.r){done=true;log.home=1;sfx.win();$('chips').hidden=$('act').hidden=$('joy').hidden=true;say('Mommy! Three horns, a big frill and the same feet. “Thank you!” she smiled.');hugT=5.2}}
 if(done){hugT-=dt;baby.x=lerp(baby.x,12+Math.sin(mommy.root.rotation.y)*2.6,dt*2);baby.z=lerp(baby.z,181+Math.cos(mommy.root.rotation.y)*2.6,dt*2);if(Math.random()<dt*7)burst(12+Math.random()*2-1,GY+4,180,2,['#ff5a6e','#ff9ecb','#ffd257'],4,.35);if(hugT<0&&!$('end').dataset.on)finish()}
 // world events
 if(bunch.fall){bunch.fall+=dt;bunch.visible=bunch.fall<.25;bridge.vine.visible=false;const u=cl((bunch.fall-.5)/1.3,0,1);bridge.rotation.x=(-Math.PI/2+.08)*(1-u*u);if(u>=1){bunch.fall=0;bridge.visible=false;W.box(20,GY-1,55,24,GY-1,63,PLANK);const c=[];for(let x=20;x<25;x++)for(let z=55;z<64;z++)c.push([x,3,z]);W.redraw(c);sfx.smash();sfx.splash();shake=.6;burst(22,GY,63,26,['#3aa0d8','#bfe9ff','#fff'],7,.35)}}else if(bunch.visible)bunch.rotation.y=Math.sin(T)*.3;
 if(!flags.door&&st.kind=='trike'&&Math.hypot(st.x-19,st.z-113.6)<1.5){tried('tunnel');flags.door=1;lever.pull=1;const c=[];for(let x=24;x<30;x++)for(let y=GY;y<GY+7;y++)for(const z of[109,110])c.push([x,y,z]);for(const q of c)W.set(...q,AIR);W.redraw(c);for(const q of c)if(Math.random()<.5)burst(q[0]+.5,q[1]+.5,q[2]+.5,2,['#d98b34','#ffd257'],5,.4);sfx.smash();shake=.5;left.x=26.5;left.z=113;good('Too small? No! The baby is just the right size. The door is open!')}
 if(lever.pull)lever.arm.rotation.z=lerp(lever.arm.rotation.z,-.6,dt*6);
 const wp=water.geometry.attributes.position;if(Math.abs(st.z-59)<45){for(let n=0;n<wp.count;n++)wp.setZ(n,Math.sin(T*1.6+wp.getX(n)*.8+wp.getY(n))*.07);wp.needsUpdate=true}
 if(playing)zoneTick();if(Math.random()<dt*.12)sfx.bird();
 // dusk
 evening=lerp(evening,flags.door&&st.z>105?1:0,dt*.7);S.fog.color.copy(DAY.sky).lerp(DUSK.sky,evening);S.background.copy(S.fog.color);S.fog.near=lerp(DAY.near,DUSK.near,evening);S.fog.far=lerp(DAY.far,DUSK.far,evening);sun.color.copy(DAY.sun).lerp(DUSK.sun,evening);hemi.intensity=lerp(DAY.amb,DUSK.amb,evening);
 // arrow
 const g=playing&&!done&&quiet>5?goal():null;arrow.visible=!!g;if(g){const y=Math.atan2(g[0]-st.x,g[1]-st.z),d=i.r+1.3;arrow.position.set(st.x+Math.sin(y)*d,GY+.3+Math.sin(T*4)*.08,st.z+Math.cos(y)*d);arrow.rotation.y=y;if(Math.hypot(g[0]-st.x,g[1]-st.z)<3.5)arrow.visible=false}
 if(st.want!==0&&quiet>14){const k=st.z>32&&st.z<42&&!flags.rocks?'anky':nearBunch(9)?'brachio':st.z>80&&st.z<90&&!flags.bones?'rex':st.z>102&&!flags.door?'trike':null;if(k&&friends.includes(k)&&k!=st.kind){$('be-'+k).classList.remove('hint');void $('be-'+k).offsetWidth;$('be-'+k).classList.add('hint');quiet=8}}
 moveBits(dt);camera(dt,i)}
let intro=0;
function camera(dt,i){const tun=st.kind=='trike'&&st.z>106.5&&st.z<112.5&&Math.abs(st.x-19)<1.6,f=innerWidth<innerHeight?1.12:.92;let D=tun?3.1:i.dist*f,p=tun?.09:pitch,ty=st.y*.6+GY*.4+i.ty*(tun?.8:1);if(tun)yawC+=angd(yawC,Math.cos(yawC)>0?0:Math.PI)*dt*5;
 let tx=st.x,tz=st.z,yw=yawC;if(bunch.fall||busy>1.2&&flags.bridge&&st.kind=='brachio'){ty=GY+5;tz=st.z+3;D=17;p=.3}
 if(done){tx=12;tz=179.6;ty=GY+1.4;D=9.5;p=.62;yw=yawC+=dt*.12}
 if(st.kind=='brachio'&&Mod.brachio.up){ty+=Mod.brachio.up*3.4;D+=Mod.brachio.up*4;p-=Mod.brachio.up*.18}
 const cx=Math.cos(p),dx=-Math.sin(yw)*cx,dy=Math.sin(p),dz=-Math.cos(yw)*cx;let q=.6;const big=i.dist>8;for(;q<D;q+=.25){const t=W.get(Math.floor(tx+dx*q),Math.floor(ty+dy*q),Math.floor(tz+dz*q));if(t&&!(t==LEAF))break}q=done?D:Math.max(tun?.9:big?4.5:2.6,q-.4);camD=q<camD?lerp(camD,q,1-Math.exp(-dt*14)):lerp(camD,q,1-Math.exp(-dt*3));
 const k=1-Math.exp(-dt*12);_p.set(tx+dx*camD,ty+dy*camD,tz+dz*camD);camP.lerp(_p,camP.distanceTo(_p)>25?1:k);cam.position.copy(camP);if(intro>0){intro=Math.max(0,intro-dt/2.8);const u=intro*intro*(3-2*intro);cam.position.lerp(_s.set(tx+9,GY+27,tz+24),u);ty=lerp(ty,GY+1,u);tz=lerp(tz,tz+34,u*.9)}shake=Math.max(0,shake-dt*1.4);if(!calm&&shake)cam.position.add(_s.set((Math.random()-.5)*shake*.5,(Math.random()-.5)*shake*.5,(Math.random()-.5)*shake*.5));cam.lookAt(tx,ty,tz);
 sun.position.set(st.x-14,GY+30,st.z-12);sun.target.position.set(st.x,GY,st.z+3)}

/* ---------- end ---------- */
function finish(){playing=false;$('end').dataset.on=1;$('hud').hidden=true;const nm={ali:'Ali',trike:'the baby',rex:'T. rex',brachio:'Brachiosaurus',anky:'Ankylosaurus'};
 const row=(id,t)=>{const l=(log[id]||[]).slice(),w=TRY[id];const i=l.indexOf(w);if(i<0)return'';const b=[...new Set(l.slice(0,i))].map(k=>nm[k]);return`<li><b>${t}:</b> ${b.length?'tried '+b.join(', then ')+' first.':'got it on the first try.'}</li>`};
 const w=(log.maze||[]).length;$('end').innerHTML=`<h2>Baby is home!</h2><button class="go" id="again">Play again</button><div id="cards">${[['trike','Triceratops','Three horns and a big frill. Snips plants with its beak.'],['anky','Ankylosaurus','Bony armour and a heavy club on its tail.'],['brachio','Brachiosaurus','A very long neck for leaves in tall trees.'],['rex','T. rex','Two legs, big teeth and a bone-crushing bite. Eats meat.']].map(k=>`<div><img alt="" src="${pics[k[0]]}"><p><b>${k[1]}</b><br>${k[2]}</p></div>`).join('')}</div><details><summary>For grown-ups</summary><ul>${row('rocks','Heavy tail club breaks rock')}${row('bridge','Long neck reaches high leaves')}${row('bones','Strong bite crushes bone')}${row('tunnel','Small body fits small spaces')}<li><b>Matching footprints on their own:</b> ${w?`followed ${w} other trail${w>1?'s':''} before finding mommy’s.`:'chose mommy’s trail both times.'}</li></ul><p>One play is a clue, not a test result. Trying several dinosaurs is part of the game.</p><p>What the jungle bends: Brachiosaurus lived about 150 million years ago and the other three about 67 million years ago. Ankylosaurus swung its club at rivals or attackers, not at rocks.</p></details>`;$('end').hidden=false;voice('Baby is home! You helped everyone.');try{localStorage.removeItem('ali3d')}catch(e){}$('again').onclick=()=>location.reload()}

/* ---------- start ---------- */
const pics={};
function portraits(){const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,1,.1,100);s.add(new THREE.HemisphereLight('#fff','#a09060',.85));const d=new THREE.DirectionalLight('#fff',.6);d.position.set(4,8,8);s.add(d);R.setPixelRatio(1);R.setSize(176,176,false);R.setClearColor('#000',0);for(const k of['ali','trike','anky','brachio','rex']){const m=Models[k]();animate(Object.assign(m,{ph:0,t:9}),k,0,0);s.add(m.root);const b=new THREE.Box3().setFromObject(m.root),q=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());const f=Math.max(z.y,z.z*.72,z.x)*2.35+z.x*.8;c.position.set(q.x+f*.78,q.y+f*.22,q.z+f*.68);c.lookAt(q);R.render(s,c);pics[k]=cv.toDataURL('image/png');s.remove(m.root)}}
let prev=0,slowN=0,fr=0,manual=false;
function frame(t){requestAnimationFrame(frame);if(manual)return;const raw=(t-prev)/1000;prev=t;const dt=cl(raw,.001,.05);if(document.hidden)return;if(!playing&&!$('title').hidden&&fr++>2)return;step(dt);R.render(S,cam);if(playing&&raw<.5){slowN=raw>.03?slowN+1:Math.max(0,slowN-1);if(slowN>50&&dpr>1){dpr=Math.max(1,dpr-.35);slowN=0;fit()}else if(slowN>90&&R.shadowMap.enabled){R.shadowMap.enabled=false;sun.castShadow=false;S.traverse(o=>{if(o.material)o.material.needsUpdate=true});slowN=0}}}
function boot(){portraits();W.build();W.all();S.add(W.group);plantFlowers();
 for(const k in W.trails)layTrail(k,W.trails[k],{rex:1.45,brachio:1.7,trike:1.25}[k]);const mm=[];for(let z=42;z<=106;z+=4)mm.push([z<=66?22.3:lerp(22.3,W.mid(z)+.5,cl((z-66)/8,0,1)),z]);layTrail('trike',mm.filter(p=>p[1]<=54),1.25);layTrail('trike',mm.filter(p=>p[1]>=66),1.25);for(const f of['A','B'])for(const k in W.forks[f])layTrail(k,W.forks[f][k],{rex:1.45,brachio:1.7,trike:1.25}[k]);
 fit();home();if(saved&&saved.flags&&Object.keys(saved.flags).length)$('cont').hidden=false;const b=$('play');b.disabled=false;b.textContent='Play';requestAnimationFrame(frame)}
/* the menu breaks into blocks, then the camera flies down to Ali */
function wipe(mid){const w=$('wipe'),n=innerWidth<innerHeight?7:14,s=Math.ceil(innerWidth/n),m=Math.ceil(innerHeight/s),c=['#5c993f','#73b350','#64a344','#8f6238','#7f5530','#4f8a37'];if(calm){mid();return}w.style.gridTemplateColumns=`repeat(${n},${s}px)`;w.style.gridAutoRows=s+'px';let h='';for(let y=0;y<m;y++)for(let x=0;x<n;x++)h+=`<i style="background:${y==0||W.rnd(x,y,9)>.35?c[(x*3+y*5+(W.rnd(x,y)*6|0))%3]:c[3+(x+y)%3]};--d:${((m-y)*.022+W.rnd(x,y,2)*.12).toFixed(3)}s"></i>`;w.innerHTML=h;w.className='in';w.hidden=false;sfx.crunch();setTimeout(()=>{mid();sfx.pop();w.className='out';setTimeout(()=>{w.hidden=true;w.innerHTML=''},900)},760)}
let going=false;
function begin(d){if(going)return;going=true;audio();try{speechSynthesis.speak(new SpeechSynthesisUtterance(' '))}catch(e){}wipe(()=>start(d))}
function start(d){if(d){restore(d);W.all()}playing=true;started=T;yawC=0;prev=performance.now();$('title').hidden=true;$('hud').hidden=false;if(!calm){intro=1;busy=2.4}chips();say(d?'Welcome back! Let’s find mommy.':'The baby dinosaur is lost! Follow the footprints. Mommy’s look like the baby’s, only bigger.')}
$('play').onclick=()=>begin(null);$('cont').onclick=()=>begin(saved);
setTimeout(()=>{try{boot()}catch(e){$('play').textContent='3D could not start here';console.error(e)}},60);
window.__g={top(x,z,h){cam.position.set(x,GY+h,z-.01);cam.up.set(0,0,1);cam.lookAt(x,GY,z);const n=S.fog.far;S.fog.far=200;R.render(S,cam);S.fog.far=n;cam.up.set(0,1,0)},st,baby,joy,keys,be,act,get s(){return{kind:st.kind,x:+st.x.toFixed(1),y:+st.y.toFixed(1),z:+st.z.toFixed(1),flags,friends,log,done,say:$('say').textContent,tris:R.info.render.triangles,calls:R.info.render.calls,dpr}},run(s,f){manual=true;for(let i=0;i<s*30;i++){f&&f();step(1/30)}},draw(){R.render(S,cam)},face(y){yawC=y},set manual(v){manual=v}};
}

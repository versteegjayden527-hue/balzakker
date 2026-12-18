"use strict";
(() => {
const $=id=>document.getElementById(id);
const canvas=$("game"), gl=canvas.getContext("webgl",{antialias:true,alpha:false,powerPreference:"high-performance"});
if(!gl){$("loadError").hidden=false;return;}
const VERT=`
attribute vec3 aPos;attribute vec3 aNorm;attribute vec2 aUV;
uniform mat4 uModel,uVP;
varying mediump vec3 vNorm,vWorld;varying mediump vec2 vUV;
void main(){vec4 w=uModel*vec4(aPos,1.);vWorld=w.xyz;vNorm=normalize(mat3(uModel)*aNorm);vUV=aUV;gl_Position=uVP*w;}`;
const FRAG=`
precision mediump float;
uniform vec3 uColor,uCamera;uniform float uMode,uOpacity;uniform sampler2D uTex;
varying vec3 vNorm,vWorld;varying vec2 vUV;
void main(){
vec3 n=normalize(vNorm), light=normalize(vec3(-.6,.9,-.35));vec3 col=uColor;
if(uMode>2.5){vec4 tex=texture2D(uTex,vUV);gl_FragColor=vec4(tex.rgb,tex.a*uOpacity);return;}
if(uMode>1.5){gl_FragColor=vec4(uColor,uOpacity);return;}
if(uMode>.5){
vec2 p=vWorld.xz/8.;float checker=mod(floor(p.x)+floor(p.y),2.);col=mix(vec3(.39,.64,.65),vec3(.43,.69,.69),checker);
vec2 g=min(fract(p),1.-fract(p));float line=1.-smoothstep(.006,.026,min(g.x,g.y));col=mix(col,vec3(.28,.49,.53),line*.32);
float boundary=step(152.,max(abs(vWorld.x),abs(vWorld.z)));col=mix(col,vec3(.87,.64,.39),boundary*.8);
}else{
float diffuse=max(dot(n,light),0.);float bounce=max(dot(n,vec3(0.,-.7,.7)),0.);float rim=pow(1.-max(dot(n,normalize(uCamera-vWorld)),0.),2.3);
col*=.57+.43*diffuse+.10*bounce;col+=vec3(.17,.18,.19)*rim;float spec=pow(max(dot(n,normalize(light+normalize(uCamera-vWorld))),0.),30.);col+=vec3(.27,.23,.20)*spec;
}
float fog=smoothstep(75.,285.,distance(vWorld,uCamera));col=mix(col,vec3(.70,.84,.86),fog);gl_FragColor=vec4(col,uOpacity);
}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const loc={};for(const k of ["aPos","aNorm","aUV"])loc[k]=gl.getAttribLocation(prog,k);for(const k of ["uModel","uVP","uCamera","uColor","uMode","uOpacity","uTex"])loc[k]=gl.getUniformLocation(prog,k);
const TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a), distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const skins=["#f6c6a9","#e6a680","#c6875e","#a86b48","#784a35","#f8dac3"], hairColors=["#4b2b20","#503126","#261e20","#733d27","#382628","#6b3b22"];
function mesh(v,i){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(i),gl.STATIC_DRAW);return {b,ib,count:i.length}}
function sphere(rows=16,cols=24){let v=[],idx=[];for(let j=0;j<=rows;j++){let t=j/rows*Math.PI;for(let k=0;k<=cols;k++){let a=k/cols*TAU,x=Math.sin(t)*Math.cos(a),y=Math.cos(t),z=Math.sin(t)*Math.sin(a);v.push(x,y,z,x,y,z,k/cols,1-j/rows);if(j<rows&&k<cols){let p=j*(cols+1)+k;idx.push(p,p+cols+1,p+1,p+1,p+cols+1,p+cols+2)}}}return mesh(v,idx)}
function strand(){let v=[],idx=[],rows=12,cols=10;for(let j=0;j<=rows;j++){let t=j/rows,cx=1.35*Math.pow(t,2.7),cy=2.35*t-.38*Math.pow(t,5),cz=.15*Math.sin(t*Math.PI),rad=.18*Math.pow(1-t,.65)+.016;for(let k=0;k<=cols;k++){let a=k/cols*TAU,nx=Math.cos(a),nz=Math.sin(a);v.push(cx+rad*nx,cy,cz+rad*nz,nx,.13,nz,k/cols,t);if(j<rows&&k<cols){let p=j*(cols+1)+k;idx.push(p,p+cols+1,p+1,p+1,p+cols+1,p+cols+2)}}}return mesh(v,idx)}
function disk(){let v=[0,0,0,0,1,0,.5,.5],idx=[];for(let i=0;i<=40;i++){let t=i/40*TAU;v.push(Math.cos(t),0,Math.sin(t),0,1,0,0,0);if(i<40)idx.push(0,i+1,i+2)}return mesh(v,idx)}
const ball=sphere(), smallBall=sphere(7,10), tuft=strand(), circle=disk();
const ground=mesh([-1,0,-1,0,1,0,0,0,1,0,-1,0,1,0,1,0,1,0,1,0,1,0,1,1,-1,0,1,0,1,0,0,1],[0,1,2,0,2,3]);
const panel=mesh([-1,-1,0,0,0,1,0,0,1,-1,0,0,0,1,1,0,1,1,0,0,0,1,1,1,-1,1,0,0,0,1,0,1],[0,1,2,0,2,3]);
function ringMesh(){let v=[],i=[];for(let a=0;a<=40;a++){let angle=a/40*TAU;for(let b=0;b<=8;b++){let t=b/8*TAU,nx=Math.cos(angle)*Math.cos(t),ny=Math.sin(t),nz=Math.sin(angle)*Math.cos(t),r=1+.09*Math.cos(t);v.push(r*Math.cos(angle),.09*ny,r*Math.sin(angle),nx,ny,nz,a/40,b/8);if(a<40&&b<8){let p=a*9+b;i.push(p,p+9,p+1,p+1,p+9,p+10)}}}return mesh(v,i)}
const ring=ringMesh();
function cube(){let v=[],i=[];let sides=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,-1,-1]]],[[0,1,0],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]],[[0,-1,0],[[-1,-1,1],[-1,-1,-1],[1,-1,-1],[1,-1,1]]],[[0,0,1],[[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,1]]],[[0,0,-1],[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]]];for(let [n,ps] of sides){let j=v.length/8;for(let p of ps)v.push(...p,...n,0,0);i.push(j,j+1,j+2,j,j+2,j+3)}return mesh(v,i)}
const box=cube(), tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,191,107,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const img=new Image();img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)};img.src="assets/final-ball.webp";
function perspective(fovy,aspect,near,far){let f=1/Math.tan(fovy/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0])}
const norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], dot=(a,b)=>a.reduce((r,x,i)=>r+x*b[i],0);
function lookAt(eye,target){let z=norm(eye.map((n,i)=>n-target[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function multiply(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
let bound=null,model=new Float32Array(16);
function draw(m,x,y,z,sx,sy,sz,color,yaw=0,mode=0,opacity=1,tilt=0){if(m!==bound){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);for(let [a,n,o] of [[loc.aPos,3,0],[loc.aNorm,3,12],[loc.aUV,2,24]]){if(a>=0){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,32,o)}}bound=m}let c=Math.cos(yaw),s=Math.sin(yaw),t=Math.cos(tilt),u=Math.sin(tilt);model.set([c*t*sx,u*sx,-s*t*sx,0,-c*u*sy,t*sy,s*u*sy,0,s*sz,0,c*sz,0,x,y,z,1]);gl.uniformMatrix4fv(loc.uModel,false,model);gl.uniform3fv(loc.uColor,color);gl.uniform1f(loc.uMode,mode);gl.uniform1f(loc.uOpacity,opacity);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)}
gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.70,.84,.86,1);
const LIMIT=150,GOAL=900,PELLET_COUNT=460, BOT_COUNT=15, names=["Krul","Moppie","Pluis","Bob","Puk","Kapsel","Wolk","Woody","Borsteltje","Fuzz","Plof","Knot","Bolle","Snor","Mullet"];
const palette=["#f9d982","#ff9f93","#f5b5e3","#ffffff","#92f0b5","#c2aaff","#6fe5e7"].map(hex);
const gold=hex("#ffc15d"), cream=hex("#fff0cf"), dark=hex("#26373d"), white=hex("#fff8ed");
const keys=new Set();let selected=0,player,bots=[],pellets=[],fx=[],landmarks=[],state="menu",yaw=0,camYaw=0,camX=0,camZ=0,last=0,boosting=false,joy={x:0,y:0,id:null},drag=null,finalBall=null,won=false,elapsed=0,hudTimer=0,toastTimer=0,audio=null,sound=true,difficulty="normal",best=0;
try{best=Number(localStorage.getItem("hairball-best"))||0;$("name").value=localStorage.getItem("hairball-name")||"";selected=clamp(Number(localStorage.getItem("hairball-skin"))||0,0,skins.length-1)}catch{}
const touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0; 
for(let i=0;i<skins.length;i++){let b=document.createElement("button");b.type="button";b.className="swatch"+(i===selected?" selected":"");b.style.background=skins[i];b.setAttribute("aria-label","Huidskleur "+(i+1));b.setAttribute("aria-pressed",i===selected?"true":"false");b.onclick=()=>{selected=i;document.querySelectorAll(".swatch").forEach((el,j)=>{el.classList.toggle("selected",j===i);el.setAttribute("aria-pressed",j===i?"true":"false")});if(state==="menu"){player.skin=hex(skins[i]);player.hairColor=hex(hairColors[i])}};$("skins").append(b)}
function radius(m){return 1.45+Math.sqrt(Math.max(0,m-12))*.218}
function strands(m){return clamp(1+Math.floor(Math.sqrt(Math.max(0,m-12)/3.2)),1,20)}
function createBall(name,m,x,z,skin){return {name,m,x,z,r:radius(m),skin:hex(skins[skin]),hairColor:hex(hairColors[skin]),vx:0,vz:0,face:0,boost:100,wiggle:rand(0,TAU),alive:true,think:0,tx:x,tz:z,shield:2,final:false}}
function food(x=rand(-LIMIT+3,LIMIT-3),z=rand(-LIMIT+3,LIMIT-3)){let pick=Math.random(),value=pick<.1?15:pick<.4?7:4;return{x,z,value,r:value===15?.61:value===7?.44:.30,color:palette[Math.floor(rand(0,palette.length))],phase:rand(0,TAU)}}
function spawnBot(i,initial=false){let x,z;do{x=rand(-135,135);z=rand(-135,135)}while(player&&Math.hypot(x-player.x,z-player.z)<27);let b=createBall(names[i],initial?rand(20,135):rand(12,65),x,z,i%skins.length);b.id=i;return b}
function reset(){player=createBall($("name").value.trim()||"Speler",12,0,0,selected);player.shield=4;bots=Array.from({length:BOT_COUNT},(_,i)=>spawnBot(i,true));for(let i=0;i<3;i++){let a=.85+i*2.1,dist=25+i*5;bots[i].x=Math.sin(a)*dist;bots[i].z=Math.cos(a)*dist;bots[i].m=20+i*14;bots[i].r=radius(bots[i].m)}pellets=Array.from({length:PELLET_COUNT},()=>food());for(let i=0;i<40;i++){let a=rand(0,TAU),r=rand(5,24);pellets[i]=food(Math.cos(a)*r,Math.sin(a)*r)}
fx=[];won=false;finalBall=null;elapsed=0;yaw=0;camYaw=0;camX=player.x;camZ=player.z;boosting=false;joy.x=joy.y=0;keys.clear();landmarks=[];for(let i=-144;i<=144;i+=24)for(let s of [-1,1]){landmarks.push({x:i,z:s*161,h:rand(2,6),skin:i%48===0?hex("#f1b878"):hex("#76a1b0")});landmarks.push({x:s*161,z:i,h:rand(2,6),skin:i%48===0?hex("#f1b878"):hex("#76a1b0")})}}
function notify(msg){$("toast").textContent=msg;$("toast").classList.add("visible");toastTimer=2.3}
function beep(type){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume().catch(()=>{});let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);o.type="sine";let t=audio.currentTime;o.frequency.setValueAtTime(type==="goal"?450:type==="eat"?290:550,t);o.frequency.exponentialRampToValueAtTime(type==="goal"?1000:type==="eat"?680:820,t+.09);g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.start();o.stop(t+.14)}catch{}}
function saveBest(){if(player.m>best){best=Math.floor(player.m);try{localStorage.setItem("hairball-best",best)}catch{}}}
function setPlaying(){state="play";$("menu").hidden=true;$("modal").hidden=true;$("hud").hidden=false;$("bottomHud").hidden=false;$("touch").hidden=!touch;canvas.focus();updateHUD()}
function start(){if(!$("name").value.trim()){$("name").focus();return}difficulty=$("difficulty").value;try{localStorage.setItem("hairball-name",$("name").value.trim());localStorage.setItem("hairball-skin",selected)}catch{}reset();setPlaying();notify("Verzamel snippers en eet kleinere ballen!")}
function showMenu(){state="menu";reset();$("menu").hidden=false;$("hud").hidden=true;$("bottomHud").hidden=true;$("touch").hidden=true;$("modal").hidden=true;$("target").hidden=true;$("toast").classList.remove("visible")}
function modal(kind){state=kind;boosting=false;keys.clear();joy.x=joy.y=0;$("stickCenter").style.transform="";$("modal").hidden=false;$("resultImage").hidden=kind!=="win";$("resume").hidden=kind==="dead";$("resume").textContent=kind==="win"?"Verder als eindbal":"Verder spelen";$("modalIcon").textContent=kind==="win"?"✦":kind==="dead"?"×":"Ⅱ";$("modalTitle").textContent=kind==="win"?"Eindbal verzameld!":kind==="dead"?"Verslonden!":"Gepauzeerd";$("modalText").textContent=kind==="win"?"Je hebt de ultieme vorm ontgrendeld. Groei verder als jouw eigen eindbal!":kind==="dead"?"Je massa: "+Math.floor(player.m)+" • Record: "+best:"Neem een pauze. Je arena wacht op je.";saveBest()}
$("startForm").onsubmit=e=>{e.preventDefault();start()};$("pauseBtn").onclick=()=>{if(state==="play")modal("pause")};$("resume").onclick=()=>{if(state==="pause"||state==="win")setPlaying()};$("restart").onclick=start;$("homeBtn").onclick=showMenu;$("soundBtn").onclick=()=>{sound=!sound;$("soundBtn").textContent=sound?"♪":"×";$("soundBtn").setAttribute("aria-label",sound?"Geluid uitzetten":"Geluid aanzetten")};
function movement(){let x=0,z=0;if(keys.has("w")||keys.has("arrowup"))z++;if(keys.has("s")||keys.has("arrowdown"))z--;if(keys.has("a")||keys.has("arrowleft"))x--;if(keys.has("d")||keys.has("arrowright"))x++;x+=joy.x;z-=joy.y;let len=Math.hypot(x,z);if(len>1){x/=len;z/=len}return {x:-Math.cos(yaw)*x+Math.sin(yaw)*z,z:Math.sin(yaw)*x+Math.cos(yaw)*z}}
function move(b,dx,dz,dt,boost=false){let len=Math.hypot(dx,dz);if(len>1){dx/=len;dz/=len}let speed=lerp(11.8,7.2,clamp((b.r-1.5)/7,0,1));let active=boost&&b.boost>1&&len>.1;if(active){speed*=1.65;b.boost=Math.max(0,b.boost-35*dt)}else b.boost=Math.min(100,b.boost+15*dt);let f=1-Math.exp(-dt*11);b.vx=lerp(b.vx,dx*speed,f);b.vz=lerp(b.vz,dz*speed,f);b.x=clamp(b.x+b.vx*dt,-LIMIT+b.r,LIMIT-b.r);b.z=clamp(b.z+b.vz*dt,-LIMIT+b.r,LIMIT-b.r);if(len>.1)b.face=Math.atan2(dx,dz);b.shield=Math.max(0,b.shield-dt);b.r=lerp(b.r,radius(b.m),1-Math.exp(-dt*8))}
function gain(b,amount){let old=strands(b.m);b.m+=amount;if(b===player){if(strands(b.m)>old)notify(strands(b.m)+" haren!");if(amount>=20){notify("+"+Math.round(amount)+" massa!");beep("eat")}else beep("food");saveBest()}}
function ai(b,dt){b.think-=dt;if(b.think<=0){b.think=rand(.24,.57);let danger=null,prey=null,dd=34,dp=26;
for(let a of [player,...bots]){if(a===b||!a.alive)continue;let d=distance(a,b);if(a.m>b.m*1.25&&d<dd){danger=a;dd=d}if(b.m>a.m*1.32&&d<dp&&!a.shield){prey=a;dp=d}}
if(danger){let d=Math.max(1,dd);b.tx=b.x+(b.x-danger.x)/d*28;b.tz=b.z+(b.z-danger.z)/d*28;b.run=true}else if(prey&&difficulty!=="easy"){b.tx=prey.x;b.tz=prey.z;b.run=true}else{let nearest=null,dist=Infinity;for(let p of pellets){let d=distance(p,b)/(1+p.value*.018);if(d<dist){dist=d;nearest=p}}if(nearest){b.tx=nearest.x;b.tz=nearest.z}else{b.tx=rand(-140,140);b.tz=rand(-140,140)}b.run=false}}
let dx=b.tx-b.x,dz=b.tz-b.z,l=Math.hypot(dx,dz)||1,scale=difficulty==="easy"?.76:difficulty==="hard"?1:.92;move(b,dx/l*scale,dz/l*scale,dt,b.run&&difficulty==="hard")}
function absorb(){let all=[player,...bots];for(let i=0;i<all.length;i++){let a=all[i];if(!a.alive)continue;for(let j=i+1;j<all.length;j++){let b=all[j];if(!b.alive)continue;if(a===b)continue;let d=distance(a,b),large=a.m>b.m?a:b,small=large===a?b:a;
if(d<large.r+small.r&&large.m>=small.m*1.25&&!small.shield&&d<large.r+small.r*.02){if(small===player&&won)continue;gain(large,small.m*.78);small.alive=false;for(let k=0;k<12;k++)fx.push({x:small.x,z:small.z,y:small.r,vx:rand(-5,5),vz:rand(-5,5),vy:rand(2,8),life:rand(.35,.8),c:small.skin});if(small===player){modal("dead");return}}
else if(d>0.01&&d<(a.r+b.r)*.88&&large.m<small.m*1.25){let force=((a.r+b.r)*.88-d)*.27,dx=(a.x-b.x)/d,dz=(a.z-b.z)/d;a.x=clamp(a.x+dx*force,-LIMIT+a.r,LIMIT-a.r);a.z=clamp(a.z+dz*force,-LIMIT+a.r,LIMIT-a.r);b.x=clamp(b.x-dx*force,-LIMIT+b.r,LIMIT-b.r);b.z=clamp(b.z-dz*force,-LIMIT+b.r,LIMIT-b.r)}}}
for(let i=0;i<bots.length;i++)if(!bots[i].alive)bots[i]=spawnBot(i)}
function update(dt){elapsed+=dt;if(keys.has("q"))yaw+=dt*1.9;if(keys.has("e"))yaw-=dt*1.9;let m=movement();move(player,m.x,m.z,dt,boosting||keys.has("shift"));for(let b of bots)ai(b,dt);
for(let a of [player,...bots]){for(let i=0;i<pellets.length;i++){let p=pellets[i];if(Math.abs(p.x-a.x)>a.r+1||Math.abs(p.z-a.z)>a.r+1)continue;if(distance(a,p)<a.r+p.r*.6){gain(a,p.value);if(a===player){fx.push({x:p.x,z:p.z,y:.7,vx:rand(-2,2),vz:rand(-2,2),vy:4,life:.35,c:p.color})}pellets[i]=food()}}}
absorb();if(state!=="play")return;
if(!finalBall&&!won&&player.m>=GOAL){let a=rand(0,TAU),r=38;finalBall={x:clamp(player.x+Math.cos(a)*r,-130,130),z:clamp(player.z+Math.sin(a)*r,-130,130),r:4.8};notify("✦ De eindbal is verschenen!");beep("goal")}
if(finalBall&&distance(player,finalBall)<player.r+finalBall.r*.6){finalBall=null;won=true;player.final=true;player.shield=99999;gain(player,100);beep("goal");modal("win")}
for(let f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.vy-=12*dt;f.life-=dt}fx=fx.filter(f=>f.life>0);if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("visible")}
hudTimer+=dt;if(hudTimer>.15){hudTimer=0;updateHUD()}
}
const map=$("map"),ctx=map.getContext("2d"),labels=$("labels"),labelCtx=labels.getContext("2d");function miniMap(){let W=map.width,H=map.height,scale=(W-12)/(LIMIT*2),off=W/2;ctx.fillStyle="#22414b";ctx.fillRect(0,0,W,H);ctx.strokeStyle="#ffffff25";ctx.strokeRect(5,5,W-10,H-10);ctx.beginPath();ctx.moveTo(off,6);ctx.lineTo(off,H-6);ctx.moveTo(6,off);ctx.lineTo(W-6,off);ctx.stroke();function point(a,col,r){ctx.fillStyle=col;ctx.beginPath();ctx.arc(off-a.x*scale,off-a.z*scale,r,0,TAU);ctx.fill()}for(let b of bots)if(b.alive)point(b,b.m>player.m*1.25?"#ef978a":"#8ec9be",clamp(b.r*.4,2,4));if(finalBall)point(finalBall,"#ffc46e",5);point(player,"#fff5cd",4);ctx.strokeStyle="#fff";ctx.beginPath();let x=off-player.x*scale,z=off-player.z*scale;ctx.moveTo(x,z);ctx.lineTo(x-Math.sin(yaw)*11,z-Math.cos(yaw)*11);ctx.stroke()}
function updateHUD(){$("mass").textContent=Math.floor(player.m);$("hair").textContent=strands(player.m)+(strands(player.m)===1?" haar":" haren");$("fill").style.width=clamp(player.m/GOAL*100,0,100)+"%";$("goalText").textContent=won?"Eindbal ontgrendeld":finalBall?"Vind de gouden eindbal!":"Eindbal bij "+GOAL+" massa";$("boostFill").style.width=player.boost+"%";let ranked=[player,...bots].filter(b=>b.alive).sort((a,b)=>b.m-a.m),rank=ranked.indexOf(player)+1;$("rank").textContent="#"+rank;$("leaders").replaceChildren();let top=ranked.slice(0,5);if(!top.includes(player)&&player.alive)top.push(player);for(let b of top){let row=document.createElement("div");row.className="leader"+(b===player?" mine":"");for(let t of [ranked.indexOf(b)+1,b.name,Math.floor(b.m)]){let el=document.createElement("span");el.textContent=t;row.append(el)}$("leaders").append(row)}$("target").hidden=!finalBall;if(finalBall){let angle=Math.atan2(finalBall.x-player.x,finalBall.z-player.z)-yaw;while(angle>Math.PI)angle-=TAU;while(angle< -Math.PI)angle+=TAU;$("targetDistance").textContent=(Math.abs(angle)<.45?"↑":angle>0?"←":"→")+" "+Math.round(distance(player,finalBall))+" m"}miniMap()}
function renderBall(b,time,camera){if(!b.alive)return;let r=b.r, bob=Math.sin(time*5+b.wiggle)*.035*r, y=r*.97+bob, velocity=Math.hypot(b.vx,b.vz),count=strands(b.m);
draw(circle,b.x,.055,b.z,r*1.14,1,r*1.14,[.14,.28,.31],0,2,.22);
if(b===player)draw(ring,b.x,.14,b.z,r*1.22,r*.45,r*1.22,won?gold:cream,0,2,.9);
let bodyColor=b.final?hex("#f2ba6e"):b.skin;draw(ball,b.x,y,b.z,r,r*(1+.025*Math.sin(time*6+b.wiggle)),r,bodyColor);
for(let i=0;i<count;i++){let a=i*2.399963, spread=i===0?0:Math.min(.78,Math.sqrt(i/count)*.83),hx=Math.cos(a)*spread*r,hz=Math.sin(a)*spread*r,hy=Math.sqrt(1-spread*spread)*r*.95,sz=i===0?(count===1?r*1.01:r*.67):r*(.39+.10*Math.sin(i*17)),tilt=Math.sin(time*5+i)*(.07+velocity*.007)-spread*.33;
draw(tuft,b.x+hx,y+hy,b.z+hz,sz,sz,sz,b.hairColor,a+b.wiggle,0,1,tilt)}
// Eyes and pupils face the direction of travel.
let fx=Math.sin(b.face),fz=Math.cos(b.face),rx=Math.cos(b.face),rz=-Math.sin(b.face);
for(let side of [-1,1]){let ex=b.x+fx*r*.88+rx*side*r*.30,ez=b.z+fz*r*.88+rz*side*r*.30,ey=y+r*.23;draw(smallBall,ex,ey,ez,r*.18,r*.21,r*.17,white,b.face);draw(smallBall,ex+fx*r*.13,ey,ez+fz*r*.13,r*.083,r*.10,r*.083,dark,b.face)}
if(b.final){let a=Math.atan2(camera[0]-b.x,camera[2]-b.z);draw(panel,b.x+Math.sin(a)*r*1.04,y+r*.08,b.z+Math.cos(a)*r*1.04,r*.69,r*.69,1,white,a,3)}
}
function drawFinal(f,time,camera){let h=f.r+1.6+Math.sin(time*2.1)*.55;draw(circle,f.x,.07,f.z,f.r*1.4,1,f.r*1.4,[.24,.23,.19],0,2,.36);draw(ring,f.x,.25,f.z,f.r*1.55,3.8,f.r*1.55,gold,0,2);draw(ball,f.x,h,f.z,f.r,f.r,f.r,gold);let a=Math.atan2(camera[0]-f.x,camera[2]-f.z);draw(panel,f.x+Math.sin(a)*f.r*1.02,h,f.z+Math.cos(a)*f.r*1.02,f.r*.78,f.r*.78,1,white,a,3);for(let i=0;i<8;i++){let b=i*TAU/8+time*.6;draw(smallBall,f.x+Math.cos(b)*f.r*1.4,h+Math.sin(b*3+time)*1.3,f.z+Math.sin(b)*f.r*1.4,.28,.28,.28,cream,0,2)}draw(ring,f.x,h+f.r*1.25,f.z,f.r*.66,1.8,f.r*.66,cream)}
function resize(){let dpr=Math.min(devicePixelRatio||1,touch?1.45:1.75),w=Math.max(1,Math.floor(canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);if(labels.width!==canvas.clientWidth||labels.height!==canvas.clientHeight){labels.width=canvas.clientWidth;labels.height=canvas.clientHeight}}
function render(time,dt){resize();if(gl.isContextLost())return;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);bound=null;
let menu=state==="menu";if(menu){camYaw=time*.12;camX=0;camZ=0;}else{let diff=yaw-camYaw;camYaw+=diff*(1-Math.exp(-dt*12));camX=lerp(camX,player.x,1-Math.exp(-dt*10));camZ=lerp(camZ,player.z,1-Math.exp(-dt*10))}
let r=player.r,portrait=canvas.width/canvas.height<.8,dis=(14+r*2.35)*(portrait?1.17:1);let fX=Math.sin(camYaw),fZ=Math.cos(camYaw),eye=[camX-fX*dis,player.r*1.75+dis*.45,camZ-fZ*dis],target=[camX+fX*(dis*.22),r*.82,camZ+fZ*(dis*.22)];if(menu){eye=[Math.sin(camYaw)*34,19,Math.cos(camYaw)*34];target=[0,3,0]}
let vp=multiply(perspective(portrait?Math.PI/3:Math.PI/3.05,canvas.width/canvas.height,.25,400),lookAt(eye,target));gl.uniformMatrix4fv(loc.uVP,false,vp);gl.uniform3fv(loc.uCamera,eye);
// Soft geometric scenery beyond the playable area.
for(let i=0;i<16;i++){let a=i*TAU/16+.21,px=Math.cos(a)*178,pz=Math.sin(a)*178;draw(ball,px,-3,pz,22+(i%3)*6,18+(i%4)*4,22,hex(i%2?"#82b5b4":"#8fb8c8"));if(i%2===0){let cx=Math.cos(a)*132,cz=Math.sin(a)*132;for(let j=0;j<3;j++)draw(smallBall,cx+j*5,25+(i%3)*5+Math.sin(j)*1.5,cz,5.5,2.5,3.8,hex("#edf6ed"))}}
draw(ground,0,0,0,185,1,185,white,0,1);
for(let k of landmarks){if(Math.hypot(k.x-camX,k.z-camZ)>125)continue;draw(box,k.x,.8,k.z,4,.8,4,hex("#507983"));draw(box,k.x,k.h/2+1.5,k.z,2.4,k.h/2,2.4,k.skin);draw(box,k.x,k.h+1.8,k.z,2.7,.35,2.7,cream)}
for(let i=-144;i<=144;i+=12){for(let s of [-1,1]){if(Math.hypot(i-camX,s*154-camZ)<120){draw(box,i,.6,s*154,5.7,.6,.7,hex("#375768"));draw(box,i,1.2,s*154,5.7,.12,.8,cream)}if(Math.hypot(s*154-camX,i-camZ)<120){draw(box,s*154,.6,i,.7,.6,5.7,hex("#375768"));draw(box,s*154,1.2,i,.8,.12,5.7,cream)}}}
for(let p of pellets){if(Math.abs(p.x-camX)>95||Math.abs(p.z-camZ)>95)continue;let y=.50+Math.sin(time*2.5+p.phase)*.18;draw(smallBall,p.x,y,p.z,p.r,p.r*.78,p.r,p.color,p.phase,0,1,.3);if(p.value===15)draw(circle,p.x,.03,p.z,.8,1,.8,[.30,.48,.48],0,2,.28)}
for(let b of bots){if(distance(b,player)<110||menu)renderBall(b,time,eye)}renderBall(player,time,eye);
if(finalBall)drawFinal(finalBall,time,eye);for(let f of fx)draw(smallBall,f.x,Math.max(.15,f.y),f.z,.22,.22,.22,f.c,0,2,clamp(f.life*3,0,1));
labelCtx.clearRect(0,0,labels.width,labels.height);
if(!menu){labelCtx.textAlign="center";labelCtx.textBaseline="middle";
for(let b of bots){let d=distance(b,player);if(!b.alive||d>42)continue;let x=b.x,y=b.r*3.35,z=b.z,w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];if(w<1)continue;let px=((vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/w*.5+.5)*labels.width,py=(.5-(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/w*.5)*labels.height;if(px<35||px>labels.width-35||py<12||py>labels.height-12)continue;let text=b.name+" · "+Math.floor(b.m);labelCtx.font="700 11px system-ui";let wid=labelCtx.measureText(text).width+14;labelCtx.fillStyle="#182b39db";labelCtx.fillRect(px-wid/2,py-10,wid,20);labelCtx.fillStyle=b.m>player.m*1.25?"#ffb2a1":player.m>b.m*1.25?"#a5e8c2":"#fff8dd";labelCtx.fillText(text,px,py)}
}
}
function frame(t){let dt=last?Math.min((t-last)/1000,.034):.016;last=t;if(state==="play")update(dt);render(t/1000,dt);requestAnimationFrame(frame)}
window.addEventListener("keydown",e=>{let k=e.key.toLowerCase();if(state==="play"&&["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","q","e","shift"," "].includes(k)){e.preventDefault();keys.add(k)}if(k==="escape"){if(state==="play")modal("pause");else if(state==="pause")setPlaying()}});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
window.addEventListener("blur",()=>{keys.clear();boosting=false;joy.x=joy.y=0;$("stickCenter").style.transform=""});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="play")modal("pause")});
canvas.addEventListener("pointerdown",e=>{if(state!=="play")return;drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId||state!=="play")return;yaw+=(e.clientX-drag.x)*.008;drag.x=e.clientX});for(let t of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(t,e=>{if(drag?.id===e.pointerId)drag=null});
let stick=$("stick");function joystick(e){let rect=stick.getBoundingClientRect(),dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2,lim=rect.width*.31,l=Math.hypot(dx,dy);if(l>lim){dx*=lim/l;dy*=lim/l}joy.x=dx/lim;joy.y=dy/lim;$("stickCenter").style.transform="translate("+dx+"px,"+dy+"px)"}
stick.addEventListener("pointerdown",e=>{if(joy.id!==null)return;joy.id=e.pointerId;stick.setPointerCapture(e.pointerId);joystick(e)});
stick.addEventListener("pointermove",e=>{if(joy.id===e.pointerId)joystick(e)});for(let type of ["pointerup","pointercancel","lostpointercapture"])stick.addEventListener(type,e=>{if(joy.id===e.pointerId){joy.id=null;joy.x=joy.y=0;$("stickCenter").style.transform=""}});
let boost=$("boost");boost.addEventListener("pointerdown",e=>{boosting=true;boost.setPointerCapture(e.pointerId)});for(let type of ["pointerup","pointercancel","lostpointercapture"])boost.addEventListener(type,()=>boosting=false);
canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();$("loadError").hidden=false;$("loadError").textContent="De 3D-weergave is onderbroken. Vernieuw de pagina om opnieuw te spelen."});
reset();requestAnimationFrame(frame);
})();

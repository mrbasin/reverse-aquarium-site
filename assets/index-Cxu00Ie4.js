import{_ as e,a as t,c as n,d as r,f as i,g as a,h as o,i as s,l as c,m as l,n as u,o as d,p as f,r as p,s as m,t as ee,u as te,v as ne,y as h}from"./three-DCmhRw2S.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function re(e,t){let n=e.morphAttributes.position?.[0];if(!n||!t)return``;if(e.setAttribute(`poseDelta`,n),t===`fish`||t===`mantle`||t===`duster`){let t=e.morphAttributes.normal?.[0];e.setAttribute(`normalDelta`,t||new s(new Float32Array(n.count*3),3))}if(t===`mantle`){let t=e.morphAttributes.position[1];t&&(e.setAttribute(`secondPoseDelta`,t),e.setAttribute(`secondNormalDelta`,e.morphAttributes.normal?.[1]||e.getAttribute(`normalDelta`)))}return t}var g=`
varying vec2 vSkinUv;
varying vec3 vWorld, vNormal;
uniform float time, swing, verticalMix;
#if defined(FISH_POSE) || defined(EEL_POSE) || defined(REEF_POSE)
  attribute vec3 poseDelta;
#endif
#if defined(FISH_POSE) || defined(REEF_POSE)
  attribute vec3 normalDelta;
#endif
#ifdef MANTLE_POSE
  attribute vec3 secondPoseDelta, secondNormalDelta;
#endif
void main() {
  vec3 p = position;
  vec3 n = normal;
  #ifdef FISH_POSE
    p += poseDelta * vec3(abs(swing), 1.0 - min(verticalMix, 1.0), swing);
    n += normalDelta * vec3(swing, 0.0, swing);
  #endif
  #ifdef EEL_POSE
    p += poseDelta * vec3(min(1.5 * swing, 0.8600000143), swing, swing);
  #endif
  #ifdef REEF_POSE
    p += poseDelta * swing;
    n += normalDelta * swing;
  #endif
  #ifdef MANTLE_POSE
    p += secondPoseDelta * verticalMix;
    n += secondNormalDelta * verticalMix;
  #endif
  vSkinUv = uv;
  vWorld = (modelMatrix * vec4(p, 1.0)).xyz;
  vNormal = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`,ie=`
varying vec2 vSkinUv;
varying vec3 vWorld, vNormal;
uniform sampler2D skin, lightplay;
uniform float time, alphaCut, opacity, shine, causticStrength;
uniform vec3 tint;
void main() {
  vec4 texel = vec4(1.0);
  #ifdef SKIN_MAP
    texel = texture2D(skin, vSkinUv);
  #endif
  float a = texel.a * opacity;
  if (a < alphaCut) discard;
  vec3 n = normalize(vNormal);
  vec3 lightDirection = normalize(vec3(-0.28, 0.76, 0.57));
  float diffuse = max(dot(n, lightDirection), 0.0);
  vec2 uvWater = vWorld.xz * 0.20;
  float pattern = texture2D(lightplay, uvWater + vec2(time * 0.023, time * 0.019)).r;
  float crossPattern = texture2D(lightplay, uvWater.yx * 1.17 + vec2(-time * 0.014, time * 0.021)).r;
  float caustic = (pattern * 0.7 + crossPattern * 0.3) * causticStrength * (0.25 + diffuse * 0.75);
  vec3 radiance = texel.rgb * tint * (0.78 + diffuse * 0.42 + caustic);
  vec3 halfVector = normalize(lightDirection + normalize(cameraPosition - vWorld));
  radiance += vec3(0.74, 0.90, 1.0) * pow(max(dot(n, halfVector), 0.0), 30.0) * shine * diffuse;
  gl_FragColor = vec4(radiance, a);
  #include <colorspace_fragment>
}`;function ae(t,n,r,i,a){let o={};return t.map&&(o.SKIN_MAP=1),n===`fish`&&(o.FISH_POSE=1),n===`eel`&&(o.EEL_POSE=1),(n===`duster`||n===`mantle`)&&(o.REEF_POSE=1),n===`mantle`&&(o.MANTLE_POSE=1),new e({name:t.name,defines:o,uniforms:{skin:{value:t.map},lightplay:{value:i},time:r,tint:{value:a&&t.map?new d(0xffffff):t.color?.clone()??new d(0xffffff)},alphaCut:{value:t.alphaTest||.006},opacity:{value:t.opacity??1},shine:{value:a?.14:.014},causticStrength:{value:a?.28:.36},swing:{value:0},verticalMix:{value:1}},vertexShader:g,fragmentShader:ie,side:2,depthWrite:t.depthWrite,transparent:t.transparent})}function oe(){let t=new e({depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`
      varying vec2 screen;
      void main() { screen = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }
    `,fragmentShader:`
      varying vec2 screen;
      void main() {
        vec3 deep = vec3(0.008, 0.062, 0.095);
        vec3 middle = vec3(0.037, 0.209, 0.330);
        vec3 surface = vec3(0.105, 0.383, 0.595);
        float h = clamp(screen.y, 0.0, 1.0);
        vec3 water = mix(deep, middle, smoothstep(0.03, 0.78, h));
        water = mix(water, surface, smoothstep(0.48, 1.12, h));
        float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        gl_FragColor = vec4(water + (dither - 0.5) / 255.0, 1.0);
      }
    `}),i=new n(new r(2,2),t);return i.frustumCulled=!1,i.renderOrder=-100,i}function se(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0,t/4294967296)}function ce(e){let t=.5,n=new Float32Array(4160).fill(-8),r=[new h,new h,new h];return e.updateWorldMatrix(!0,!0),e.traverseVisible(e=>{if(!e.isMesh||e.userData.skipClearance)return;let i=e.geometry.attributes.position,a=e.geometry.index,o=a?a.count:i.count;for(let s=0;s<o;s+=3){for(let t=0;t<3;t++)r[t].fromBufferAttribute(i,a?a.getX(s+t):s+t).applyMatrix4(e.matrixWorld);let[o,c,l]=r,u=Math.max(0,Math.floor((Math.min(o.x,c.x,l.x)- -26)/t)),d=Math.min(103,Math.floor((Math.max(o.x,c.x,l.x)- -26)/t)),f=Math.max(0,Math.floor((Math.min(o.y,c.y,l.y)- -7)/t)),p=Math.min(39,Math.floor((Math.max(o.y,c.y,l.y)- -7)/t)),m=Math.max(o.z,c.z,l.z);for(let e=f;e<=p;e++)for(let t=u;t<=d;t++){let r=e*104+t;n[r]=Math.max(n[r],m)}}}),(e,r)=>{let i=m.clamp(Math.floor((e- -26)/t),1,102),a=m.clamp(Math.floor((r- -7)/t),1,38);return Math.max(n[(a-1)*104+i],n[a*104+i],n[a*104+i-1],n[a*104+i+1])}}function le(e,t,n,r,i){let a=4.2+t()*4.3,o=((n*.61803398875+.5+(t()-.5)*.055)%1-.5)*34,s=t()*Math.PI*2,c=m.clamp(o-a*Math.sin(s),-22+a,22-a),l=Math.max(.1,r.max.x-r.min.x),u=[];return e.traverse(e=>{/^frame_(?:left|right)(?:low)?fin/i.test(e.name)&&u.push({part:e,rotation:e.rotation.clone(),sign:/right/i.test(e.name)?1:-1})}),{root:e,fins:u,materials:i,speed:.56+t()*.41,span:a,phase:s,center:c,height:-1.9+t()*4.4,depth:-1.1+t()*2.9,depthSwing:.65+t()*.97,clock:t()*Math.PI*2,beat:4.1+t()*1.1,clearance:Math.min(.8,l*e.scale.x*.24+.2)}}function ue(e,t,n,r,i=!1){let a=e.phase+t*e.speed/e.span,o=e.clock+t*e.beat,s=e.center+e.span*Math.sin(a),c=e.height+.31*Math.sin(1.73*a+e.clock)+.15*Math.sin(2.6*a),l=e.depth+e.depthSwing*Math.cos(a),u=Math.max(l,r(s,c)+e.clearance),d=e.root,f=i?-e.depthSwing*Math.sin(a)*e.speed/e.span:(u-d.position.z)*2.8,p=e.speed*Math.cos(a),m=e.speed/e.span*(.536*Math.cos(1.73*a+e.clock)+.39*Math.cos(2.6*a)),ee=Math.atan2(f,-p),te=Math.atan2(Math.sin(ee-d.rotation.y),Math.cos(ee-d.rotation.y)),ne=i?1:1-Math.exp(-n*3.6);d.rotation.y+=ne*te,d.rotation.z=-Math.atan2(m,Math.max(.45,Math.hypot(p,f)))*.7,d.rotation.x=.026*Math.sin(o*.5),d.position.set(s,c,i?u:d.position.z+(u-d.position.z)*(1-Math.exp(-n*2.8)));for(let t of e.materials)t.uniforms.swing.value=.42*Math.sin(o),t.uniforms.verticalMix.value=.75+.2*Math.sin(o*.53);for(let t of e.fins)t.part.rotation.y=t.rotation.y+t.sign*.24*Math.sin(o*1.3),t.part.rotation.z=t.rotation.z+.09*Math.cos(o*1.3)}function de(n,r,a){let o=new Float32Array(288),c=new Float32Array(384);for(let e=0;e<96;e++)o.set([.8+(n()-.5)*.11,-3.2,-1.4+(n()-.5)*.25],3*e),c.set([n(),.076+n()*.095,n()*6.28,.04+n()*.075],4*e);let l=new t;l.setAttribute(`position`,new s(o,3)),l.setAttribute(`bubble`,new s(c,4));let u=new e({uniforms:{time:r,screenScale:a},transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec4 bubble;
      uniform float time, screenScale;
      varying float fade;
      void main() {
        float life = fract(bubble.x + time * bubble.y);
        vec3 p = position;
        p.y += 9.5 * life;
        p.x += (0.05 + life * 0.33) * sin(life * 11. + bubble.z) + life * 0.22;
        p.z += life * 0.27 * cos(life * 10. + bubble.z);
        vec4 mv = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(bubble.w * (0.7 + life * 0.8) * screenScale / -mv.z, 2., 30.);
        fade = smoothstep(0.,0.05,life) * (1. - smoothstep(.90,1.,life));
      }`,fragmentShader:`
      varying float fade;
      void main() {
        vec2 p = (gl_PointCoord - 0.5) * 2.;
        float r = length(p);
        if (r > .99) discard;
        float rim = smoothstep(.5,.86,r) * (1. - smoothstep(.86,1.,r));
        float glint = exp(-45. * dot(p - vec2(-.36,-.49), p - vec2(-.36,-.49)));
        gl_FragColor = vec4(mix(vec3(.59,.84,.97),vec3(1.),glint), fade*(rim*.46+glint*.87+.025));
      }`}),d=new i(l,u);return d.frustumCulled=!1,d.renderOrder=4,d}var fe=new Set([`CIRCLE`,`CLOCK`,`CLOCKETCHED`,`SECONDHAND`,`DIGICLOCK`,`CALENDAR`,`LOGO`]),_=`./`,v=e=>_+e.replace(/^\/+/,``);async function pe(e,{onProgress:t=()=>{},onError:n=()=>{},seed:r}={}){let i=se(r??crypto.getRandomValues(new Uint32Array(1))[0]),s=new u({canvas:e,antialias:!0,alpha:!1,powerPreference:`high-performance`});s.outputColorSpace=o;let d=new te(26.5,1,.1,100),g=new a,ie=oe();g.add(ie);let _={value:0},pe={value:800},y=de(i,_,pe);g.add(y);let me=new ee,he=new Set,b=new Set,x=new Set,S=new Set,C=new Map,w=[],T=[],E=[],D=[],O=new f,k=new h,ge=new h(0,-1,0),A,j,M,N,_e=0,P=!1,F=0,I=0,L=0,R=!0,z=0,B=1,V=9,H=0,U,W,G=0,K=0,q=0,J=!1,Y=1,ve=0,ye=0,be=0,xe,X,Se,Ce={},Z,Q=[];function we(e){b.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])he.add(t),t.map&&(x.add(t.map),t.map.anisotropy=Math.min(4,s.capabilities.getMaxAnisotropy()))}function $(){let t=Math.max(1,e.clientWidth),n=Math.max(1,e.clientHeight),r=Math.min(window.devicePixelRatio||1,t<800?1.6:1.8)*Y;ye=t,be=n,s.setPixelRatio(r),s.setSize(t,n,!1),d.aspect=t/n;let i=17.4*Math.tan(m.degToRad(13.25));d.fov=m.radToDeg(2*Math.atan(Math.min(i,19.15/d.aspect)/17.4)),d.updateProjectionMatrix();let a=17.4*Math.tan(m.degToRad(d.fov/2))*d.aspect;V=Math.max(0,19.15-a),pe.value=r*n/(2*Math.tan(m.degToRad(d.fov/2)))}function Te(){let e=z*V;d.position.set(e,.88,17.45),d.lookAt(e,.26,-2.4)}let Ee=e=>{e.preventDefault(),J=!0,U=void 0},De=()=>{J=!1,$(),U=void 0},Oe=()=>{U=void 0,W=void 0,G=0};function ke(e){g.remove(e.root);for(let t of e.ownedMaterials)t.dispose()}function Ae(){if(!P){P=!0,F++,cancelAnimationFrame(L),xe?.disconnect(),document.removeEventListener(`visibilitychange`,Oe),e.removeEventListener(`webglcontextlost`,Ee),e.removeEventListener(`webglcontextrestored`,De),w.splice(0).forEach(ke),ie.material.dispose(),ie.geometry.dispose(),y.material.dispose(),y.geometry.dispose();for(let e of S)e.dispose();for(let e of he)e.dispose();for(let e of b)e.dispose();for(let e of x)e.dispose();s.dispose()}}let je;try{t(.04);let e=await fetch(v(`/aquarium/manifest.json`));if(!e.ok)throw Error(`Aquarium catalog returned HTTP ${e.status}`);je=await e.json();let n=await Promise.all([me.loadAsync(v(je.sceneUrl),e=>{e.lengthComputable&&t(.1+.68*e.loaded/e.total)}),new ne().loadAsync(v(`/aquarium/textures/LIGHTPLAY.png`))]);X=n[0].scene,Z=n[1],x.add(Z),Z.wrapS=Z.wrapT=l,g.add(X);let r=new Map;for(let e of X.children)fe.has(e.name)&&(e.visible=!1),e.name===`FLOOR15TOP`&&(A=e),e.name===`MORAYEEL`&&(N=e),e.name===`STARSHAD`&&(M=e),e.name===`STARFISH`&&(j=e),e.traverse(t=>{if(e===j&&/^frame_arm[1-5]/i.test(t.name)&&D.push({node:t,rotation:t.rotation.clone(),phase:D.length*2*Math.PI/5}),!t.isMesh)return;we(t);let n=t.material,i=``;e===N&&(i=`eel`),e.name.startsWith(`CLAM`)&&(i=`mantle`),e.name.startsWith(`FEATHERDUSTER`)&&(i=`duster`);let a=re(t.geometry,i),o=n.uuid+(a||e.name===`CRYSTAL`?e.name:``)+a+(e===j);if(!r.has(o)){let t=ae(n,a,_,Z,a===`eel`||e.name===`STARFISH`);if(e.name===`CRYSTAL`&&(t.uniforms.alphaCut.value=.004,t.uniforms.opacity.value*=.81,t.transparent=!0,t.depthWrite=!1),r.set(o,t),S.add(t),a===`eel`&&T.push(t),a===`mantle`||a===`duster`){let n=Number(e.name.match(/\d+$/)?.[0]??1);E.push({material:t,kind:a,phase:n*2.47,rate:.36+n*.075})}}t.material=r.get(o),e.name.includes(`SHAD`)&&(t.renderOrder=1,t.userData.skipClearance=!0,t.material.polygonOffset=!0,t.material.polygonOffsetFactor=-1,t.material.polygonOffsetUnits=-1)});X.updateWorldMatrix(!0,!0),Me(0),Se=ce(X),t(.92),$(),Te(),s.render(g,d)}catch(e){throw Ae(),e}function Me(e){if(!A||!j||!M)return;let t=-3.7+.86*Math.sin(e*.014),n=-1.04+.15*Math.sin(e*.023);O.set(k.set(t,4,n),ge);let r=O.intersectObject(A,!0)[0];if(!r)return;j.position.set(t,r.point.y+.015,n),M.position.set(t,r.point.y+.007,n);let i=r.face.normal.clone().transformDirection(r.object.matrixWorld);i.y<0&&i.negate();let a=.18*Math.sin(e*.017);for(let e of[j,M])e.quaternion.setFromUnitVectors(c.DEFAULT_UP,i),e.rotateY(a)}function Ne(t){if(P||(L=requestAnimationFrame(Ne),document.hidden||J))return;(e.clientWidth!==ye||e.clientHeight!==be)&&$();let n=U===void 0?0:Math.min(.1,(t-U)/1e3);U=t,H+=n,_.value=H,R&&V>.01&&(z+=B*n*.24/V,(z>=1||z<=-1)&&(z=m.clamp(z,-1,1),B*=-1)),Te();for(let e of w)ue(e,H,n,Se);for(let e of T)e.uniforms.swing.value=.16+.64*(.5+.5*Math.sin(H*1.38));if(N){let e=(1+Math.cos(H*.19))*.5;N.position.set(-.38*e,.045*e,.33*e),N.rotation.y=.028*Math.sin(H*.57)}for(let e of E){let t=H*e.rate+e.phase;if(e.kind===`duster`)e.material.uniforms.swing.value=.055+.43*(.5+.5*Math.sin(t*.57))**5;else{let n=Math.sin(t);e.material.uniforms.swing.value=.34*Math.max(0,n),e.material.uniforms.verticalMix.value=.34*Math.max(0,-n)}}H>=_e&&(Me(H),_e=H+.25);for(let{node:e,rotation:t,phase:n}of D)e.rotation.y=t.y+.026*Math.sin(H*.31+n),e.rotation.z=t.z+.019*Math.sin(H*.27+n);s.render(g,d),q++,G++,W??=t,t-W>=1e3&&(K=G*1e3/(t-W),Q.push(Math.round(K)),Q.length>600&&Q.shift(),G=0,W=t,H-ve>7&&Q.slice(-4).every(e=>e<(ye<800?27:43))&&Y>.65&&(Y=Math.max(.65,Y-.12),ve=H,$()))}xe=new ResizeObserver($),xe.observe(e),document.addEventListener(`visibilitychange`,Oe),e.addEventListener(`webglcontextlost`,Ee),e.addEventListener(`webglcontextrestored`,De),L=requestAnimationFrame(Ne);let Pe=je.fish.map(({id:e,name:t})=>({id:e,name:t})),Fe=new Map(je.fish.map(e=>[e.id,e]));async function Ie(e){if(!C.has(e)){let t=me.loadAsync(v(Fe.get(e).url)).then(({scene:e})=>(e.traverse(e=>{e.isMesh&&we(e)}),{model:e,bounds:new p().setFromObject(e,!0)})).catch(t=>{throw C.delete(e),t});C.set(e,t)}return C.get(e)}function Le(e,t){let n=t.model.clone(!0);n.rotation.order=`YXZ`,n.scale.setScalar(.9+i()*.25);let r=new Map,a=[];n.traverse(e=>{if(!e.isMesh)return;let t=e.material,n=re(e.geometry,`fish`),i=t.uuid+n;if(!r.has(i)){let e=ae(t,n,_,Z,!0);r.set(i,e),n&&a.push(e)}e.material=r.get(i)});let o=le(n,i,I++,t.bounds,a);o.id=e,o.ownedMaterials=[...r.values()],w.push(o),ue(o,H,0,Se,!0),g.add(n)}async function Re(e){let t=++F,r={},i=30;for(let{id:t}of Pe){let n=Math.min(i,Math.max(0,Math.floor(Number(e?.[t])||0)));n&&(r[t]=n,i-=n)}let a=Object.keys(r);try{let e=new Map(await Promise.all(a.map(async e=>[e,await Ie(e)])));if(t!==F||P)return;let n={};for(let e=w.length-1;e>=0;e--){let t=w[e];(n[t.id]||0)<(r[t.id]||0)?n[t.id]=(n[t.id]||0)+1:(w.splice(e,1),ke(t))}for(let t of a)for(let i=n[t]||0;i<r[t];i++)Le(t,e.get(t));Ce=r}catch(e){if(t!==F||P)return;throw n(e),e}}function ze(e=16){let t=Pe.map(e=>e.id);for(let e=t.length-1;e>0;e--){let n=Math.floor(i()*(e+1));[t[e],t[n]]=[t[n],t[e]]}let n={};for(let r=0;r<Math.min(30,e);r++){let e=t[r%t.length];n[e]=(n[e]||0)+1}return n}let Be=e=>(z=m.clamp(Number(e)||0,-1,1),Te(),z);return t(1),{species:Pe,defaultPopulation:ze,setPopulation:Re,setPan:Be,getPan:()=>z,panBy:e=>Be(z+e),setAutoPan:e=>{R=!!e},setBubbles:e=>{y.visible=!!e},getStats:()=>({fps:Math.round(K),fpsHistory:[...Q],frames:q,elapsed:H,pan:z,autoPan:R,fishCount:w.length,counts:{...Ce},renderScale:s.getPixelRatio(),contextLost:J,drawCalls:s.info.render.calls,triangles:s.info.render.triangles,camera:d.position.toArray(),viewport:[ye,be],eel:T.length>0,swimmers:w.map(e=>({id:e.id,position:e.root.position.toArray(),heading:e.root.rotation.y}))}),dispose:Ae}}var y={music:{file:`canon-guitar.mp3`,volume:.45},bubbles:{file:`bubbles.wav`,volume:.35}};function me({onError:e=()=>{}}={}){let t=new Map,n=new AbortController,r=!1,i=!1;for(let[e,{file:r,volume:i}]of Object.entries(y)){let o=new Audio;o.loop=!0,o.preload=`none`,o.volume=i,o.src=new URL(`./aquarium/audio/${r}`,document.baseURI).href;let s={kind:e,element:o,enabled:!1,generation:0,pending:!1,failed:!1};o.addEventListener(`error`,()=>{a(s,o.error||Error(`Audio could not be loaded.`))},{signal:n.signal}),t.set(e,s)}function a(t,n){i||!t.enabled||t.failed||(t.failed=!0,e(t.kind,n))}function o(e){let t=e.element;if(!r||!e.enabled||document.hidden){e.generation++,e.pending=!1,t.pause();return}if(e.pending||!t.paused||e.failed)return;let n=++e.generation;e.pending=!0,t.play().catch(t=>{n===e.generation&&a(e,t)}).finally(()=>{n===e.generation&&(e.pending=!1)})}function s(e,n){if(i)return;let r=t.get(e);r.enabled=!!n,r.enabled&&r.failed&&(r.failed=!1,r.element.error&&r.element.load()),o(r)}return document.addEventListener(`visibilitychange`,()=>{t.forEach(o)},{signal:n.signal}),{setMusic:e=>s(`music`,e),setBubbles:e=>s(`bubbles`,e),setVolume(e,n){!i&&t.has(e)&&Number.isFinite(n)&&(t.get(e).element.volume=Math.min(1,Math.max(0,n)))},unlock(){i||(r=!0,t.forEach(o))},dispose(){i=!0,n.abort();for(let e of t.values())e.generation++,e.element.pause(),e.element.removeAttribute(`src`),e.element.load()}}}var he={fish:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-fish"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z" />
  <path d="M18 12v.5" />
  <path d="M16 17.93a9.77 9.77 0 0 1 0-11.86" />
  <path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33" />
  <path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4" />
  <path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98" />
</svg>
`,left:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-chevron-left"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 18-6-6 6-6" />
</svg>
`,right:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-chevron-right"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m9 18 6-6-6-6" />
</svg>
`,pause:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-pause"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect x="14" y="3" width="5" height="18" rx="1" />
  <rect x="5" y="3" width="5" height="18" rx="1" />
</svg>
`,play:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-play"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
</svg>
`,close:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</svg>
`,shuffle:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-shuffle"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m18 14 4 4-4 4" />
  <path d="m18 2 4 4-4 4" />
  <path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" />
  <path d="M2 6h1.972a4 4 0 0 1 3.6 2.2" />
  <path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" />
</svg>
`,search:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-search"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m21 21-4.34-4.34" />
  <circle cx="11" cy="11" r="8" />
</svg>
`,minus:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-minus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
</svg>
`,plus:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-plus"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M5 12h14" />
  <path d="M12 5v14" />
</svg>
`,bubbles:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-bubbles"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M7.001 15.085A1.5 1.5 0 0 1 9 16.5" />
  <circle cx="18.5" cy="8.5" r="3.5" />
  <circle cx="7.5" cy="16.5" r="5.5" />
  <circle cx="7.5" cy="4.5" r="2.5" />
</svg>
`,music:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-music-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m19 6-5.2-3.9a.5.5 0 0 0-.8.4V18" />
  <circle cx="9" cy="18" r="4" />
</svg>
`,volume:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-volume-2"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
  <path d="M16 9a5 5 0 0 1 0 6" />
  <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
</svg>
`,mute:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-volume-x"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z" />
  <path d="m16.5 14.5 5-5" />
  <path d="m16.5 9.5 5 5" />
</svg>
`,maximize:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-maximize"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
</svg>
`,minimize:`<!-- @license lucide-static v1.82.0 - ISC -->
<svg
  class="lucide lucide-minimize"
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 3v3a2 2 0 0 1-2 2H3" />
  <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
  <path d="M3 16h3a2 2 0 0 1 2 2v3" />
  <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
</svg>
`};function b(e,t){e.setAttribute(`aria-hidden`,`true`),e.dataset.icon=t,e.innerHTML=he[t]}var x=e=>document.getElementById(e),S=x(`tank`),C=new Map([[x(`fish-panel`),x(`fish-button`)],[x(`audio-panel`),x(`audio-button`)]]),w=30,T=`marine-aquarium.preferences.v1`,E=new Map,D,O,k,ge,A,j=0,M=!1,N;for(let e of document.querySelectorAll(`[data-icon]`))b(e,e.dataset.icon);function _e(){try{return JSON.parse(localStorage.getItem(T))||{}}catch{return{}}}function P(){if(O)try{localStorage.setItem(T,JSON.stringify(O))}catch{}}function F(e){if(!e||typeof e!=`object`||!D.species.some(({id:t})=>Object.hasOwn(e,t)))return D.defaultPopulation(16);let t={},n=w;for(let{id:r}of D.species){let i=Number.isFinite(e[r])?Math.trunc(e[r]):0,a=Math.max(0,Math.min(n,i));t[r]=a,n-=a}return t}function I(e){clearTimeout(A),x(`notice`).textContent=e,x(`notice`).hidden=!1,A=setTimeout(()=>{x(`notice`).hidden=!0},3500)}var L=me({onError(e){O&&(O[e]=!1,R(),P()),I(e===`music`?`Guitar music could not play.`:`Bubble ambience could not play.`)}});function R(){x(`bubbles`).setAttribute(`aria-checked`,String(O.bubbles)),x(`music`).setAttribute(`aria-checked`,String(O.music)),b(x(`audio-icon`),O.music||O.bubbles?`volume`:`mute`)}function z(e){L.unlock(),O[e]=!O[e],e===`music`?L.setMusic(O.music):L.setBubbles(O.bubbles),R(),P()}function B(){document.body.classList.remove(`idle`),clearTimeout(ge),!D||k||N||(ge=setTimeout(()=>{k||N||x(`controls`).contains(document.querySelector(`:focus-visible`))||document.body.classList.add(`idle`)},5500))}function V(e,t=!1){let n=k;k=e;for(let[t,n]of C)t.hidden=t!==e,n.setAttribute(`aria-expanded`,String(t===e));e?e.querySelector(`.dismiss`).focus({preventScroll:!0}):t&&n&&C.get(n).focus({preventScroll:!0}),B()}function H(){let e=Object.values(O.counts).reduce((e,t)=>e+t,0);x(`fish-count`).textContent=e+` fish`,x(`population-summary`).textContent=e+` of 30 fish`;for(let[t,n]of E){let r=O.counts[t]||0;n.value.textContent=r,n.add.disabled=e>=w,n.remove.disabled=r===0}}async function U(){if(j++,H(),P(),!M){M=!0;try{let e;do{e=j;try{await D.setPopulation({...O.counts})}catch(t){if(e!==j)continue;console.error(t);let n=D.getStats().counts;O.counts=Object.fromEntries(D.species.map(({id:e})=>[e,n[e]||0])),H(),P(),I(`The selected fish could not be loaded.`)}}while(e!==j)}finally{M=!1}}}function W(e,t,n){let r=document.createElement(`button`);return r.type=`button`,r.className=`step-button`,r.setAttribute(`aria-label`,e),b(r.appendChild(document.createElement(`span`)),t),r.addEventListener(`click`,n),r}function G(){let e=x(`species-list`);for(let{id:t,name:n}of[...D.species].sort((e,t)=>e.name.localeCompare(t.name))){let r=document.createElement(`li`);r.className=`species-row`,r.dataset.name=n.toLowerCase();let i=document.createElement(`img`);i.loading=`lazy`,i.alt=``,i.src=`./aquarium/portraits/`+encodeURIComponent(t)+`.webp`;let a=document.createElement(`span`);a.className=`species-name`,a.textContent=n;let o=document.createElement(`div`);o.className=`stepper`;let s=W(`Remove one `+n,`minus`,()=>{O.counts[t]=Math.max(0,(O.counts[t]||0)-1),U()}),c=document.createElement(`span`);c.className=`quantity`;let l=W(`Add one `+n,`plus`,()=>{O.counts[t]=(O.counts[t]||0)+1,U()});o.append(s,c,l),r.append(i,a,o),e.append(r),E.set(t,{row:r,value:c,add:l,remove:s})}}function K(e){O.autoPan=e,O.pan=D.getPan(),D.setAutoPan(e),x(`auto`).setAttribute(`aria-pressed`,String(e)),b(x(`pan-icon`),e?`pause`:`play`),P()}function q(e){O.autoPan&&K(!1),O.pan=D.panBy(e),N||P()}async function J(){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{I(`Fullscreen is unavailable in this view.`)}}function Y(){for(let[e,t]of C)t.addEventListener(`click`,()=>V(k===e?null:e)),e.querySelector(`.dismiss`).addEventListener(`click`,()=>V(null,!0));x(`species-filter`).addEventListener(`input`,e=>{let t=e.target.value.trim().toLowerCase(),n=0;for(let{row:e}of E.values())e.hidden=!e.dataset.name.includes(t),e.hidden||n++;x(`empty-search`).hidden=!!n}),x(`shuffle`).addEventListener(`click`,()=>{let e=Object.values(O.counts).reduce((e,t)=>e+t,0);O.counts=D.defaultPopulation(e||16),U()}),x(`auto`).addEventListener(`click`,()=>K(!O.autoPan)),x(`left`).addEventListener(`click`,()=>q(-.16)),x(`right`).addEventListener(`click`,()=>q(.16));for(let e of[`music`,`bubbles`])x(e).addEventListener(`click`,()=>z(e));x(`fullscreen`).hidden=!document.fullscreenEnabled,x(`fullscreen`).addEventListener(`click`,J),document.addEventListener(`fullscreenchange`,()=>{b(x(`full-icon`),document.fullscreenElement?`minimize`:`maximize`),x(`fullscreen`).setAttribute(`aria-label`,document.fullscreenElement?`Exit fullscreen`:`Enter fullscreen`),B()}),S.addEventListener(`pointerdown`,e=>{e.isPrimary&&e.button===0&&(V(null),N={id:e.pointerId,x:e.clientX},S.setPointerCapture(e.pointerId),B())}),S.addEventListener(`pointermove`,e=>{if(!N||N.id!==e.pointerId)return;let t=e.clientX-N.x;Math.abs(t)<2||(N.x=e.clientX,q(-t/S.clientWidth*1.6))}),S.addEventListener(`lostpointercapture`,()=>{N=null,P(),B()}),document.addEventListener(`pointermove`,B,{passive:!0}),document.addEventListener(`pointerdown`,B,{passive:!0}),document.addEventListener(`focusin`,B),document.addEventListener(`keydown`,e=>{if(B(),e.key===`Escape`&&k)V(null,!0);else if(!(e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement)&&!(e.key===` `&&e.target.closest(`button`))){switch(e.key.toLowerCase()){case`arrowleft`:q(-.08);break;case`arrowright`:q(.08);break;case`p`:e.repeat||K(!O.autoPan);break;case`b`:e.repeat||z(`bubbles`);break;case`m`:e.repeat||z(`music`);break;case`f`:!e.repeat&&document.fullscreenEnabled&&J();break;case` `:e.repeat||V(k===x(`fish-panel`)?null:x(`fish-panel`));break;default:return}e.preventDefault()}});for(let e of[`pointerdown`,`keydown`])document.addEventListener(e,()=>L.unlock(),{once:!0,capture:!0});document.addEventListener(`visibilitychange`,()=>{document.hidden||B()})}async function ve(){try{new URLSearchParams(location.search),D=await pe(S,{onProgress:e=>{x(`load-progress`).value=Math.max(x(`load-progress`).value,e)},onError:e=>{console.error(e),I(`The aquarium encountered a rendering error.`)}});let e=_e();O={counts:F(e.counts),autoPan:typeof e.autoPan==`boolean`?e.autoPan:!matchMedia(`(prefers-reduced-motion: reduce)`).matches,pan:Number.isFinite(e.pan)?Math.max(-1,Math.min(1,e.pan)):0,music:e.music===!0,bubbles:e.bubbles===!0},D.setPan(O.pan),K(O.autoPan),await D.setPopulation({...O.counts}),G(),H(),L.setBubbles(O.bubbles),L.setMusic(O.music),R(),Y(),x(`loading`).hidden=!0,x(`controls`).hidden=!1,B()}catch(e){console.error(e),D?.dispose(),L.dispose(),x(`load-label`).textContent=/webgl|context/i.test(String(e))?`This aquarium needs WebGL 2. Enable graphics acceleration in your browser.`:`The aquarium could not load.`,x(`load-progress`).hidden=!0,x(`retry`).hidden=!1,x(`retry`).onclick=()=>location.reload()}}ve();
import{_ as e,a as t,c as n,d as r,f as i,g as a,h as o,i as s,l as c,m as l,n as u,o as d,p as ee,r as te,s as f,t as ne,u as re,v as ie,y as p}from"./three-DCmhRw2S.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function ae(e,t){let n=e.morphAttributes.position?.[0];if(!n||!t)return``;if(e.setAttribute(`poseDelta`,n),t===`fish`||t===`mantle`||t===`duster`){let t=e.morphAttributes.normal?.[0];e.setAttribute(`normalDelta`,t||new s(new Float32Array(n.count*3),3))}if(t===`mantle`){let t=e.morphAttributes.position[1];t&&(e.setAttribute(`secondPoseDelta`,t),e.setAttribute(`secondNormalDelta`,e.morphAttributes.normal?.[1]||e.getAttribute(`normalDelta`)))}return t}var m=`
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
}`,h=`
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
}`;function oe(t,n,r,i,a){let o={};return t.map&&(o.SKIN_MAP=1),n===`fish`&&(o.FISH_POSE=1),n===`eel`&&(o.EEL_POSE=1),(n===`duster`||n===`mantle`)&&(o.REEF_POSE=1),n===`mantle`&&(o.MANTLE_POSE=1),new e({name:t.name,defines:o,uniforms:{skin:{value:t.map},lightplay:{value:i},time:r,tint:{value:a&&t.map?new d(0xffffff):t.color?.clone()??new d(0xffffff)},alphaCut:{value:t.alphaTest||.006},opacity:{value:t.opacity??1},shine:{value:a?.14:.014},causticStrength:{value:a?.28:.36},swing:{value:0},verticalMix:{value:1}},vertexShader:m,fragmentShader:h,side:2,depthWrite:t.depthWrite,transparent:t.transparent})}function se(){let t=new e({depthTest:!1,depthWrite:!1,toneMapped:!1,vertexShader:`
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
    `}),i=new n(new r(2,2),t);return i.frustumCulled=!1,i.renderOrder=-100,i}function ce(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0,t/4294967296)}function le(e){let t=.5,n=new Float32Array(4160).fill(-8),r=[new p,new p,new p];return e.updateWorldMatrix(!0,!0),e.traverseVisible(e=>{if(!e.isMesh||e.userData.skipClearance)return;let i=e.geometry.attributes.position,a=e.geometry.index,o=a?a.count:i.count;for(let s=0;s<o;s+=3){for(let t=0;t<3;t++)r[t].fromBufferAttribute(i,a?a.getX(s+t):s+t).applyMatrix4(e.matrixWorld);let[o,c,l]=r,u=Math.max(0,Math.floor((Math.min(o.x,c.x,l.x)- -26)/t)),d=Math.min(103,Math.floor((Math.max(o.x,c.x,l.x)- -26)/t)),ee=Math.max(0,Math.floor((Math.min(o.y,c.y,l.y)- -7)/t)),te=Math.min(39,Math.floor((Math.max(o.y,c.y,l.y)- -7)/t)),f=Math.max(o.z,c.z,l.z);for(let e=ee;e<=te;e++)for(let t=u;t<=d;t++){let r=e*104+t;n[r]=Math.max(n[r],f)}}}),(e,r)=>{let i=f.clamp(Math.floor((e- -26)/t),1,102),a=f.clamp(Math.floor((r- -7)/t),1,38);return Math.max(n[(a-1)*104+i],n[a*104+i],n[a*104+i-1],n[a*104+i+1])}}function ue(e,t,n,r,i){let a=4.2+t()*4.3,o=((n*.61803398875+.5+(t()-.5)*.055)%1-.5)*34,s=t()*Math.PI*2,c=f.clamp(o-a*Math.sin(s),-22+a,22-a),l=Math.max(.1,r.max.x-r.min.x),u=[];return e.traverse(e=>{/^frame_(?:left|right)(?:low)?fin/i.test(e.name)&&u.push({part:e,rotation:e.rotation.clone(),sign:/right/i.test(e.name)?1:-1})}),{root:e,fins:u,materials:i,speed:.56+t()*.41,span:a,phase:s,center:c,height:-1.9+t()*4.4,depth:-1.1+t()*2.9,depthSwing:.65+t()*.97,clock:t()*Math.PI*2,beat:4.1+t()*1.1,clearance:Math.min(.8,l*e.scale.x*.24+.2)}}function de(e,t,n,r,i=!1){let a=e.phase+t*e.speed/e.span,o=e.clock+t*e.beat,s=e.center+e.span*Math.sin(a),c=e.height+.31*Math.sin(1.73*a+e.clock)+.15*Math.sin(2.6*a),l=e.depth+e.depthSwing*Math.cos(a),u=Math.max(l,r(s,c)+e.clearance),d=e.root,ee=i?-e.depthSwing*Math.sin(a)*e.speed/e.span:(u-d.position.z)*2.8,te=e.speed*Math.cos(a),f=e.speed/e.span*(.536*Math.cos(1.73*a+e.clock)+.39*Math.cos(2.6*a)),ne=Math.atan2(ee,-te),re=Math.atan2(Math.sin(ne-d.rotation.y),Math.cos(ne-d.rotation.y)),ie=i?1:1-Math.exp(-n*3.6);d.rotation.y+=ie*re,d.rotation.z=-Math.atan2(f,Math.max(.45,Math.hypot(te,ee)))*.7,d.rotation.x=.026*Math.sin(o*.5),d.position.set(s,c,i?u:d.position.z+(u-d.position.z)*(1-Math.exp(-n*2.8)));for(let t of e.materials)t.uniforms.swing.value=.42*Math.sin(o),t.uniforms.verticalMix.value=.75+.2*Math.sin(o*.53);for(let t of e.fins)t.part.rotation.y=t.rotation.y+t.sign*.24*Math.sin(o*1.3),t.part.rotation.z=t.rotation.z+.09*Math.cos(o*1.3)}function fe(n,r,a){let o=new Float32Array(288),c=new Float32Array(384);for(let e=0;e<96;e++)o.set([.8+(n()-.5)*.11,-3.2,-1.4+(n()-.5)*.25],3*e),c.set([n(),.076+n()*.095,n()*6.28,.04+n()*.075],4*e);let l=new t;l.setAttribute(`position`,new s(o,3)),l.setAttribute(`bubble`,new s(c,4));let u=new e({uniforms:{time:r,screenScale:a},transparent:!0,depthWrite:!1,vertexShader:`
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
      }`}),d=new i(l,u);return d.frustumCulled=!1,d.renderOrder=4,d}var pe=new Set([`CIRCLE`,`CLOCK`,`CLOCKETCHED`,`SECONDHAND`,`DIGICLOCK`,`CALENDAR`,`LOGO`]),g=`./`,me=e=>g+e.replace(/^\/+/,``);async function he(e,{onProgress:t=()=>{},onError:n=()=>{},seed:r}={}){let i=ce(r??crypto.getRandomValues(new Uint32Array(1))[0]),s=new u({canvas:e,antialias:!0,alpha:!1,powerPreference:`high-performance`});s.outputColorSpace=o;let d=new re(26.5,1,.1,100),m=new a,h=se();m.add(h);let g={value:0},he={value:800},_=fe(i,g,he);m.add(_);let ge=new ne,_e=new Set,v=new Set,y=new Set,b=new Set,x=new Map,S=[],C=[],w=[],T=[],E=new ee,D=new p,O=new p(0,-1,0),k,A,j,M,N=0,P=!1,F=0,ve=0,I=0,L=!0,R=0,z=1,B=9,V=0,H,U,W=0,G=0,K=0,q=!1,J=1,ye=0,Y=0,be=0,xe,X,Se,Ce={},Z,Q=[];function we(e){v.add(e.geometry);for(let t of Array.isArray(e.material)?e.material:[e.material])_e.add(t),t.map&&(y.add(t.map),t.map.anisotropy=Math.min(4,s.capabilities.getMaxAnisotropy()))}function $(){let t=Math.max(1,e.clientWidth),n=Math.max(1,e.clientHeight),r=Math.min(window.devicePixelRatio||1,t<800?1.6:1.8)*J;Y=t,be=n,s.setPixelRatio(r),s.setSize(t,n,!1),d.aspect=t/n;let i=17.4*Math.tan(f.degToRad(13.25));d.fov=f.radToDeg(2*Math.atan(Math.min(i,19.15/d.aspect)/17.4)),d.updateProjectionMatrix();let a=17.4*Math.tan(f.degToRad(d.fov/2))*d.aspect;B=Math.max(0,19.15-a),he.value=r*n/(2*Math.tan(f.degToRad(d.fov/2)))}function Te(){let e=R*B;d.position.set(e,.88,17.45),d.lookAt(e,.26,-2.4)}let Ee=e=>{e.preventDefault(),q=!0,H=void 0},De=()=>{q=!1,$(),H=void 0},Oe=()=>{H=void 0,U=void 0,W=0};function ke(e){m.remove(e.root);for(let t of e.ownedMaterials)t.dispose()}function Ae(){if(!P){P=!0,F++,cancelAnimationFrame(I),xe?.disconnect(),document.removeEventListener(`visibilitychange`,Oe),e.removeEventListener(`webglcontextlost`,Ee),e.removeEventListener(`webglcontextrestored`,De),S.splice(0).forEach(ke),h.material.dispose(),h.geometry.dispose(),_.material.dispose(),_.geometry.dispose();for(let e of b)e.dispose();for(let e of _e)e.dispose();for(let e of v)e.dispose();for(let e of y)e.dispose();s.dispose()}}let je;try{t(.04);let e=await fetch(me(`/aquarium/manifest.json`));if(!e.ok)throw Error(`Aquarium catalog returned HTTP ${e.status}`);je=await e.json();let n=await Promise.all([ge.loadAsync(me(je.sceneUrl),e=>{e.lengthComputable&&t(.1+.68*e.loaded/e.total)}),new ie().loadAsync(me(`/aquarium/textures/LIGHTPLAY.png`))]);X=n[0].scene,Z=n[1],y.add(Z),Z.wrapS=Z.wrapT=l,m.add(X);let r=new Map;for(let e of X.children)pe.has(e.name)&&(e.visible=!1),e.name===`FLOOR15TOP`&&(k=e),e.name===`MORAYEEL`&&(M=e),e.name===`STARSHAD`&&(j=e),e.name===`STARFISH`&&(A=e),e.traverse(t=>{if(e===A&&/^frame_arm[1-5]/i.test(t.name)&&T.push({node:t,rotation:t.rotation.clone(),phase:T.length*2*Math.PI/5}),!t.isMesh)return;we(t);let n=t.material,i=``;e===M&&(i=`eel`),e.name.startsWith(`CLAM`)&&(i=`mantle`),e.name.startsWith(`FEATHERDUSTER`)&&(i=`duster`);let a=ae(t.geometry,i),o=n.uuid+(a||e.name===`CRYSTAL`?e.name:``)+a+(e===A);if(!r.has(o)){let t=oe(n,a,g,Z,a===`eel`||e.name===`STARFISH`);if(e.name===`CRYSTAL`&&(t.uniforms.alphaCut.value=.004,t.uniforms.opacity.value*=.81,t.transparent=!0,t.depthWrite=!1),r.set(o,t),b.add(t),a===`eel`&&C.push(t),a===`mantle`||a===`duster`){let n=Number(e.name.match(/\d+$/)?.[0]??1);w.push({material:t,kind:a,phase:n*2.47,rate:.36+n*.075})}}t.material=r.get(o),e.name.includes(`SHAD`)&&(t.renderOrder=1,t.userData.skipClearance=!0,t.material.polygonOffset=!0,t.material.polygonOffsetFactor=-1,t.material.polygonOffsetUnits=-1)});X.updateWorldMatrix(!0,!0),Me(0),Se=le(X),t(.92),$(),Te(),s.render(m,d)}catch(e){throw Ae(),e}function Me(e){if(!k||!A||!j)return;let t=-3.7+.86*Math.sin(e*.014),n=-1.04+.15*Math.sin(e*.023);E.set(D.set(t,4,n),O);let r=E.intersectObject(k,!0)[0];if(!r)return;A.position.set(t,r.point.y+.015,n),j.position.set(t,r.point.y+.007,n);let i=r.face.normal.clone().transformDirection(r.object.matrixWorld);i.y<0&&i.negate();let a=.18*Math.sin(e*.017);for(let e of[A,j])e.quaternion.setFromUnitVectors(c.DEFAULT_UP,i),e.rotateY(a)}function Ne(t){if(P||(I=requestAnimationFrame(Ne),document.hidden||q))return;(e.clientWidth!==Y||e.clientHeight!==be)&&$();let n=H===void 0?0:Math.min(.1,(t-H)/1e3);H=t,V+=n,g.value=V,L&&B>.01&&(R+=z*n*.24/B,(R>=1||R<=-1)&&(R=f.clamp(R,-1,1),z*=-1)),Te();for(let e of S)de(e,V,n,Se);for(let e of C)e.uniforms.swing.value=.16+.64*(.5+.5*Math.sin(V*1.38));if(M){let e=(1+Math.cos(V*.19))*.5;M.position.set(-.38*e,.045*e,.33*e),M.rotation.y=.028*Math.sin(V*.57)}for(let e of w){let t=V*e.rate+e.phase;if(e.kind===`duster`)e.material.uniforms.swing.value=.055+.43*(.5+.5*Math.sin(t*.57))**5;else{let n=Math.sin(t);e.material.uniforms.swing.value=.34*Math.max(0,n),e.material.uniforms.verticalMix.value=.34*Math.max(0,-n)}}V>=N&&(Me(V),N=V+.25);for(let{node:e,rotation:t,phase:n}of T)e.rotation.y=t.y+.026*Math.sin(V*.31+n),e.rotation.z=t.z+.019*Math.sin(V*.27+n);s.render(m,d),K++,W++,U??=t,t-U>=1e3&&(G=W*1e3/(t-U),Q.push(Math.round(G)),Q.length>600&&Q.shift(),W=0,U=t,V-ye>7&&Q.slice(-4).every(e=>e<(Y<800?27:43))&&J>.65&&(J=Math.max(.65,J-.12),ye=V,$()))}xe=new ResizeObserver($),xe.observe(e),document.addEventListener(`visibilitychange`,Oe),e.addEventListener(`webglcontextlost`,Ee),e.addEventListener(`webglcontextrestored`,De),I=requestAnimationFrame(Ne);let Pe=je.fish.map(({id:e,name:t})=>({id:e,name:t})),Fe=new Map(je.fish.map(e=>[e.id,e]));async function Ie(e){if(!x.has(e)){let t=ge.loadAsync(me(Fe.get(e).url)).then(({scene:e})=>(e.traverse(e=>{e.isMesh&&we(e)}),{model:e,bounds:new te().setFromObject(e,!0)})).catch(t=>{throw x.delete(e),t});x.set(e,t)}return x.get(e)}function Le(e,t){let n=t.model.clone(!0);n.rotation.order=`YXZ`,n.scale.setScalar(.9+i()*.25);let r=new Map,a=[];n.traverse(e=>{if(!e.isMesh)return;let t=e.material,n=ae(e.geometry,`fish`),i=t.uuid+n;if(!r.has(i)){let e=oe(t,n,g,Z,!0);r.set(i,e),n&&a.push(e)}e.material=r.get(i)});let o=ue(n,i,ve++,t.bounds,a);o.id=e,o.ownedMaterials=[...r.values()],S.push(o),de(o,V,0,Se,!0),m.add(n)}async function Re(e){let t=++F,r={},i=30;for(let{id:t}of Pe){let n=Math.min(i,Math.max(0,Math.floor(Number(e?.[t])||0)));n&&(r[t]=n,i-=n)}let a=Object.keys(r);try{let e=new Map(await Promise.all(a.map(async e=>[e,await Ie(e)])));if(t!==F||P)return;let n={};for(let e=S.length-1;e>=0;e--){let t=S[e];(n[t.id]||0)<(r[t.id]||0)?n[t.id]=(n[t.id]||0)+1:(S.splice(e,1),ke(t))}for(let t of a)for(let i=n[t]||0;i<r[t];i++)Le(t,e.get(t));Ce=r}catch(e){if(t!==F||P)return;throw n(e),e}}function ze(e=16){let t=Pe.map(e=>e.id);for(let e=t.length-1;e>0;e--){let n=Math.floor(i()*(e+1));[t[e],t[n]]=[t[n],t[e]]}let n={};for(let r=0;r<Math.min(30,e);r++){let e=t[r%t.length];n[e]=(n[e]||0)+1}return n}let Be=e=>(R=f.clamp(Number(e)||0,-1,1),Te(),R);return t(1),{species:Pe,defaultPopulation:ze,setPopulation:Re,setPan:Be,getPan:()=>R,panBy:e=>Be(R+e),setAutoPan:e=>{L=!!e},setBubbles:e=>{_.visible=!!e},getStats:()=>({fps:Math.round(G),fpsHistory:[...Q],frames:K,elapsed:V,pan:R,autoPan:L,fishCount:S.length,counts:{...Ce},renderScale:s.getPixelRatio(),contextLost:q,drawCalls:s.info.render.calls,triangles:s.info.render.triangles,camera:d.position.toArray(),viewport:[Y,be],eel:C.length>0,swimmers:S.map(e=>({id:e.id,position:e.root.position.toArray(),heading:e.root.rotation.y}))}),dispose:Ae}}var _={music:{file:`canon-guitar.mp3`,volume:.45},bubbles:{file:`bubbles.wav`,volume:.35}};function ge({onError:e=()=>{}}={}){let t=new Map,n=new AbortController,r=!1,i=!1;for(let[e,{file:r,volume:i}]of Object.entries(_)){let o=new Audio;o.loop=!0,o.preload=`none`,o.volume=i,o.src=new URL(`./aquarium/audio/${r}`,document.baseURI).href;let s={kind:e,element:o,enabled:!1,generation:0,pending:!1,failed:!1};o.addEventListener(`error`,()=>{a(s,o.error||Error(`Audio could not be loaded.`))},{signal:n.signal}),t.set(e,s)}function a(t,n){i||!t.enabled||t.failed||(t.failed=!0,e(t.kind,n))}function o(e){let t=e.element;if(!r||!e.enabled||document.hidden){e.generation++,e.pending=!1,t.pause();return}if(e.pending||!t.paused||e.failed)return;let n=++e.generation;e.pending=!0,t.play().catch(t=>{n===e.generation&&a(e,t)}).finally(()=>{n===e.generation&&(e.pending=!1)})}function s(e,n){if(i)return;let r=t.get(e);r.enabled=!!n,r.enabled&&r.failed&&(r.failed=!1,r.element.error&&r.element.load()),o(r)}return document.addEventListener(`visibilitychange`,()=>{t.forEach(o)},{signal:n.signal}),{setMusic:e=>s(`music`,e),setBubbles:e=>s(`bubbles`,e),setVolume(e,n){!i&&t.has(e)&&Number.isFinite(n)&&(t.get(e).element.volume=Math.min(1,Math.max(0,n)))},unlock(){i||(r=!0,t.forEach(o))},dispose(){i=!0,n.abort();for(let e of t.values())e.generation++,e.element.pause(),e.element.removeAttribute(`src`),e.element.load()}}}var _e={fish:`<!-- @license lucide-static v1.82.0 - ISC -->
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
`};function v(e,t){e.setAttribute(`aria-hidden`,`true`),e.dataset.icon=t,e.innerHTML=_e[t]}var y=e=>document.getElementById(e),b=y(`tank`),x=new Map([[y(`fish-panel`),y(`fish-button`)],[y(`audio-panel`),y(`audio-button`)]]),S=30,C=`reverse-aquarium.preferences.v1`,w=`marine-aquarium.preferences.v1`,T=new Map,E,D,O,k,A,j=0,M=!1,N;for(let e of document.querySelectorAll(`[data-icon]`))v(e,e.dataset.icon);function P(){try{let e=localStorage.getItem(C);if(e!==null)return JSON.parse(e)||{};let t=localStorage.getItem(w);if(t===null)return{};let n=JSON.parse(t);try{localStorage.setItem(C,t),localStorage.removeItem(w)}catch{}return n||{}}catch{return{}}}function F(){if(D)try{localStorage.setItem(C,JSON.stringify(D))}catch{}}function ve(e){if(!e||typeof e!=`object`||!E.species.some(({id:t})=>Object.hasOwn(e,t)))return E.defaultPopulation(16);let t={},n=S;for(let{id:r}of E.species){let i=Number.isFinite(e[r])?Math.trunc(e[r]):0,a=Math.max(0,Math.min(n,i));t[r]=a,n-=a}return t}function I(e){clearTimeout(A),y(`notice`).textContent=e,y(`notice`).hidden=!1,A=setTimeout(()=>{y(`notice`).hidden=!0},3500)}var L=ge({onError(e){D&&(D[e]=!1,R(),F()),I(e===`music`?`Guitar music could not play.`:`Bubble ambience could not play.`)}});function R(){y(`bubbles`).setAttribute(`aria-checked`,String(D.bubbles)),y(`music`).setAttribute(`aria-checked`,String(D.music)),v(y(`audio-icon`),D.music||D.bubbles?`volume`:`mute`)}function z(e){L.unlock(),D[e]=!D[e],e===`music`?L.setMusic(D.music):L.setBubbles(D.bubbles),R(),F()}function B(){document.body.classList.remove(`idle`),clearTimeout(k),!E||O||N||(k=setTimeout(()=>{O||N||y(`controls`).contains(document.querySelector(`:focus-visible`))||document.body.classList.add(`idle`)},5500))}function V(e,t=!1){let n=O;O=e;for(let[t,n]of x)t.hidden=t!==e,n.setAttribute(`aria-expanded`,String(t===e));e?e.querySelector(`.dismiss`).focus({preventScroll:!0}):t&&n&&x.get(n).focus({preventScroll:!0}),B()}function H(){let e=Object.values(D.counts).reduce((e,t)=>e+t,0);y(`fish-count`).textContent=e+` fish`,y(`population-summary`).textContent=e+` of 30 fish`;for(let[t,n]of T){let r=D.counts[t]||0;n.value.textContent=r,n.add.disabled=e>=S,n.remove.disabled=r===0}}async function U(){if(j++,H(),F(),!M){M=!0;try{let e;do{e=j;try{await E.setPopulation({...D.counts})}catch(t){if(e!==j)continue;console.error(t);let n=E.getStats().counts;D.counts=Object.fromEntries(E.species.map(({id:e})=>[e,n[e]||0])),H(),F(),I(`The selected fish could not be loaded.`)}}while(e!==j)}finally{M=!1}}}function W(e,t,n){let r=document.createElement(`button`);return r.type=`button`,r.className=`step-button`,r.setAttribute(`aria-label`,e),v(r.appendChild(document.createElement(`span`)),t),r.addEventListener(`click`,n),r}function G(){let e=y(`species-list`);for(let{id:t,name:n}of[...E.species].sort((e,t)=>e.name.localeCompare(t.name))){let r=document.createElement(`li`);r.className=`species-row`,r.dataset.name=n.toLowerCase();let i=document.createElement(`img`);i.loading=`lazy`,i.alt=``,i.src=`./aquarium/portraits/`+encodeURIComponent(t)+`.webp`;let a=document.createElement(`span`);a.className=`species-name`,a.textContent=n;let o=document.createElement(`div`);o.className=`stepper`;let s=W(`Remove one `+n,`minus`,()=>{D.counts[t]=Math.max(0,(D.counts[t]||0)-1),U()}),c=document.createElement(`span`);c.className=`quantity`;let l=W(`Add one `+n,`plus`,()=>{D.counts[t]=(D.counts[t]||0)+1,U()});o.append(s,c,l),r.append(i,a,o),e.append(r),T.set(t,{row:r,value:c,add:l,remove:s})}}function K(e){D.autoPan=e,D.pan=E.getPan(),E.setAutoPan(e),y(`auto`).setAttribute(`aria-pressed`,String(e)),v(y(`pan-icon`),e?`pause`:`play`),F()}function q(e){D.autoPan&&K(!1),D.pan=E.panBy(e),N||F()}async function J(){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{I(`Fullscreen is unavailable in this view.`)}}function ye(){for(let[e,t]of x)t.addEventListener(`click`,()=>V(O===e?null:e)),e.querySelector(`.dismiss`).addEventListener(`click`,()=>V(null,!0));y(`species-filter`).addEventListener(`input`,e=>{let t=e.target.value.trim().toLowerCase(),n=0;for(let{row:e}of T.values())e.hidden=!e.dataset.name.includes(t),e.hidden||n++;y(`empty-search`).hidden=!!n}),y(`shuffle`).addEventListener(`click`,()=>{let e=Object.values(D.counts).reduce((e,t)=>e+t,0);D.counts=E.defaultPopulation(e||16),U()}),y(`auto`).addEventListener(`click`,()=>K(!D.autoPan)),y(`left`).addEventListener(`click`,()=>q(-.16)),y(`right`).addEventListener(`click`,()=>q(.16));for(let e of[`music`,`bubbles`])y(e).addEventListener(`click`,()=>z(e));y(`fullscreen`).hidden=!document.fullscreenEnabled,y(`fullscreen`).addEventListener(`click`,J),document.addEventListener(`fullscreenchange`,()=>{v(y(`full-icon`),document.fullscreenElement?`minimize`:`maximize`),y(`fullscreen`).setAttribute(`aria-label`,document.fullscreenElement?`Exit fullscreen`:`Enter fullscreen`),B()}),b.addEventListener(`pointerdown`,e=>{e.isPrimary&&e.button===0&&(V(null),N={id:e.pointerId,x:e.clientX},b.setPointerCapture(e.pointerId),B())}),b.addEventListener(`pointermove`,e=>{if(!N||N.id!==e.pointerId)return;let t=e.clientX-N.x;Math.abs(t)<2||(N.x=e.clientX,q(-t/b.clientWidth*1.6))}),b.addEventListener(`lostpointercapture`,()=>{N=null,F(),B()}),document.addEventListener(`pointermove`,B,{passive:!0}),document.addEventListener(`pointerdown`,B,{passive:!0}),document.addEventListener(`focusin`,B),document.addEventListener(`keydown`,e=>{if(B(),e.key===`Escape`&&O)V(null,!0);else if(!(e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement)&&!(e.key===` `&&e.target.closest(`button`))){switch(e.key.toLowerCase()){case`arrowleft`:q(-.08);break;case`arrowright`:q(.08);break;case`p`:e.repeat||K(!D.autoPan);break;case`b`:e.repeat||z(`bubbles`);break;case`m`:e.repeat||z(`music`);break;case`f`:!e.repeat&&document.fullscreenEnabled&&J();break;case` `:e.repeat||V(O===y(`fish-panel`)?null:y(`fish-panel`));break;default:return}e.preventDefault()}});for(let e of[`pointerdown`,`keydown`])document.addEventListener(e,()=>L.unlock(),{once:!0,capture:!0});document.addEventListener(`visibilitychange`,()=>{document.hidden||B()})}async function Y(){try{new URLSearchParams(location.search),E=await he(b,{onProgress:e=>{y(`load-progress`).value=Math.max(y(`load-progress`).value,e)},onError:e=>{console.error(e),I(`The aquarium encountered a rendering error.`)}});let e=P();D={counts:ve(e.counts),autoPan:typeof e.autoPan==`boolean`?e.autoPan:!matchMedia(`(prefers-reduced-motion: reduce)`).matches,pan:Number.isFinite(e.pan)?Math.max(-1,Math.min(1,e.pan)):0,music:e.music===!0,bubbles:e.bubbles===!0},E.setPan(D.pan),K(D.autoPan),await E.setPopulation({...D.counts}),G(),H(),L.setBubbles(D.bubbles),L.setMusic(D.music),R(),ye(),y(`loading`).hidden=!0,y(`controls`).hidden=!1,B()}catch(e){console.error(e),E?.dispose(),L.dispose(),y(`load-label`).textContent=/webgl|context/i.test(String(e))?`This aquarium needs WebGL 2. Enable graphics acceleration in your browser.`:`The aquarium could not load.`,y(`load-progress`).hidden=!0,y(`retry`).hidden=!1,y(`retry`).onclick=()=>location.reload()}}Y();
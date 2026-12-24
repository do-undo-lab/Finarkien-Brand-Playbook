/*! glimm 0.5.0 | MIT License | Copyright (c) 2026 Noman Ijaz - iamnoman.com | https://glimm.dev */
(()=>{var $=e=>e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4),J=e=>e<=.0031308?e*12.92:1.055*Math.pow(e,.4166666666666667)-.055,Me=(e,a,t)=>{let s=.4122214708*e+.5363325363*a+.0514459929*t,r=.2119034982*e+.6806995451*a+.1073969566*t,o=.0883024619*e+.2817188376*a+.6299787005*t,i=Math.cbrt(s),n=Math.cbrt(r),h=Math.cbrt(o);return[.2104542553*i+.793617785*n-.0040720468*h,1.9779984951*i-2.428592205*n+.4505937099*h,.0259040371*i+.7827717662*n-.808675766*h]},ve=(e,a,t)=>{let s=e+.3963377774*a+.2158037573*t,r=e-.1055613458*a-.0638541728*t,o=e-.0894841775*a-1.291485548*t,i=s*s*s,n=r*r*r,h=o*o*o;return[4.0767416621*i-3.3077115913*n+.2309699292*h,-1.2684380046*i+2.6097574011*n-.3413193965*h,-.0041960863*i-.7034186147*n+1.707614701*h]},G=e=>{let[a,t,s]=Me($(e[0]),$(e[1]),$(e[2]));return{L:a,C:Math.sqrt(t*t+s*s),H:Math.atan2(s,t)}},Y=({L:e,C:a,H:t})=>{let s=a*Math.cos(t),r=a*Math.sin(t),[o,i,n]=ve(e,s,r),h=c=>Math.max(0,Math.min(1,c));return[h(J(o)),h(J(i)),h(J(n))]},ce=({L:e,C:a,H:t})=>ve(e,a*Math.cos(t),a*Math.sin(t)).every(r=>r>=-1e-4&&r<=1.0001),C=e=>{let a=parseInt(e.replace("#",""),16);return[(a>>16&255)/255,(a>>8&255)/255,(a&255)/255]},Fe=(e,a,t)=>{let s=a-e;return s>Math.PI&&(s-=2*Math.PI),s<-Math.PI&&(s+=2*Math.PI),e+s*t},Ce=(e,a,t)=>{let r=e.C<1e-4?a.H:e.H,o=a.C<1e-4?e.H:a.H;return{L:e.L+(a.L-e.L)*t,C:e.C+(a.C-e.C)*t,H:Fe(r,o,t)}};function oe(e,a){if(e.length===0)return[];if(e.length===1){let r=Y(e[0]);return Array.from({length:a},()=>r)}let t=[],s=e.length;for(let r=0;r<a;r++){let i=r/(a-1)*(s-1),n=Math.min(s-2,Math.floor(i)),h=i-n;t.push(Y(Ce(e[n],e[n+1],h)))}return t}var ee=e=>Math.max(0,Math.min(1,e));function _e(e){return e.split("/")[0].trim().split(/[\s,]+/).filter(Boolean)}function y(e,a=1){if(e===void 0||e==="none")return 0;let t=parseFloat(e);return Number.isFinite(t)?e.endsWith("%")?t/100*a:t:NaN}function he(e){if(e===void 0||e==="none")return 0;let a=parseFloat(e);return e.endsWith("rad")?a*180/Math.PI:e.endsWith("grad")?a*.9:e.endsWith("turn")?a*360:a}function Ue(e,a,t){let s=i=>(i+e/30)%12,r=a*Math.min(t,1-t),o=i=>t-r*Math.max(-1,Math.min(s(i)-3,9-s(i),1));return[o(0),o(8),o(4)]}function Be(e){let a=/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(e);if(a){let i=a[1];return i.length<=4&&(i=[...i].map(n=>n+n).join("")),C(i.slice(0,6))}let t=/^([a-z]+)\((.*)\)$/i.exec(e);if(!t)return null;let s=t[1].toLowerCase(),r=_e(t[2]),o=null;if(s==="rgb"||s==="rgba")o=[y(r[0],255)/255,y(r[1],255)/255,y(r[2],255)/255];else if(s==="hsl"||s==="hsla")o=Ue((he(r[0])%360+360)%360,ee(y(r[1],100)/100),ee(y(r[2],100)/100));else if(s==="oklch")o=Y({L:y(r[0]),C:y(r[1],.4),H:he(r[2])*Math.PI/180});else if(s==="oklab"){let i=y(r[0]),n=y(r[1],.4),h=y(r[2],.4);o=Y({L:i,C:Math.hypot(n,h),H:Math.atan2(h,n)})}return!o||o.some(i=>!Number.isFinite(i))?null:o.map(ee)}var R;function Ie(e){if(typeof document>"u")return null;if(R===void 0){let r=document.createElement("canvas");r.width=r.height=1;try{R=r.getContext("2d",{willReadFrequently:!0})}catch{R=null}}if(!R||(R.fillStyle="#010203",R.fillStyle=e,R.fillStyle==="#010203"&&e.toLowerCase()!=="#010203"))return null;R.clearRect(0,0,1,1),R.fillRect(0,0,1,1);let[a,t,s]=R.getImageData(0,0,1,1).data;return[a/255,t/255,s/255]}function ae(e,a,t=0){let s=e.trim();if(!s||t>8)return null;let r=/^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]*))?\)$/.exec(s);if(r){if(typeof document>"u")return null;let o=getComputedStyle(a??document.documentElement).getPropertyValue(r[1]).trim();return o?ae(o,a,t+1):r[2]?ae(r[2],a,t+1):null}return Be(s)??Ie(s)}var re={red:"#FF3D7F",orange:"#FF7A1A",yellow:"#FFD600",green:"#C2FF3D",mint:"#00FFA8",teal:"#00E5D6",cyan:"#1FC8FF",blue:"#2E70FF",indigo:"#7B4FFF",purple:"#D33CFF",pink:"#FF3DC0",brown:"#D8A87B"};var je=Object.fromEntries(Object.entries(re).map(([e,a])=>[e,G(C(a))]));function De(e,a){let t=o=>o[0][0]*(o[1][1]*o[2][2]-o[1][2]*o[2][1])-o[0][1]*(o[1][0]*o[2][2]-o[1][2]*o[2][0])+o[0][2]*(o[1][0]*o[2][1]-o[1][1]*o[2][0]),s=t(e);if(Math.abs(s)<1e-9)return null;let r=o=>e.map((i,n)=>i.map((h,c)=>c===o?a[n]:h));return[t(r(0))/s,t(r(1))/s,t(r(2))/s]}function ne(e){let a=e.length,t=.5,s=e.map((f,d)=>d/(a-1)),r=s.map(f=>Math.cos(2*Math.PI*t*f)),o=s.map(f=>Math.sin(2*Math.PI*t*f)),i=r.reduce((f,d)=>f+d,0),n=o.reduce((f,d)=>f+d,0),h=r.reduce((f,d)=>f+d*d,0),c=o.reduce((f,d)=>f+d*d,0),v=r.reduce((f,d,b)=>f+d*o[b],0),x=[[a,i,n],[i,h,v],[n,v,c]],M=f=>{let d=e.map(E=>E[f]),b=d.reduce((E,D)=>E+D,0),P=d.reduce((E,D,H)=>E+D*r[H],0),I=d.reduce((E,D,H)=>E+D*o[H],0),T=De(x,[b,P,I]);if(!T)return{a:b/a,b:0,d:0};let[S,w,A]=T,O=Math.sqrt(w*w+A*A),V=(Math.atan2(-A,w)/(2*Math.PI)+1)%1;return{a:S,b:O,d:V}},_=M(0),U=M(1),B=M(2);return{a:[_.a,U.a,B.a],b:[_.b,U.b,B.b],c:[t,t,t],d:[_.d,U.d,B.d]}}var Le=(e,a)=>{let t=oe([G(C(e)),G(C(a))],17);return t[0]=C(e),t[t.length-1]=C(a),ne(t)};function N(e){if(e.length===0)return Le(re.indigo,re.cyan);if(e.length===1)return{a:C(e[0]),b:[0,0,0],c:[1,1,1],d:[0,0,0]};let a=e.map(s=>G(C(s))),t=oe(a,17);return ne(t)}var j={spectrum:{a:[.74,.72,.76],b:[.5,.52,.48],c:[1,1,1],d:[.92,.25,.58]},prism:N(["#00C0E8","#6155F5","#CB30E0"]),berry:N(["#FF2D55","#CB30E0"]),lagoon:N(["#0088FF","#00C0E8","#34C759"]),citrus:N(["#34C759","#FFCC00","#FF8D28"]),azure:N(["#00C0E8","#0088FF","#6155F5"]),ember:N(["#FFCC00","#FF8D28","#FF2D55"])},Ve=.65,de=30*Math.PI/180;function fe(e){let a=Math.min(1,Math.max(Ve,e.L)),t={...e,L:a,C:e.L>0?e.C*Math.max(1,a/e.L):e.C};if(ce(t))return t;let s=0,r=t.C;for(let o=0;o<16;o++){let i=(s+r)/2;ce({...t,C:i})?s=i:r=i}return{...t,C:s}}function ke(e,a){let t=Array.isArray(e)?e:[e],s=[];for(let o of t){let i=ae(o,a);i?s.push(i):typeof document<"u"&&console.warn(`[glimm] "${o}" isn't a colour glimm can read; leaving it out of the palette`)}if(!s.length)return null;let r=s.map(o=>fe(G(o)));if(r.length===1){let[o]=r;r=o.C<.02?[o,o]:[-de,0,de].map(i=>fe({...o,H:o.H+i}))}return ne(oe(r,17))}function q(e,a){return e?typeof e=="string"&&Object.prototype.hasOwnProperty.call(j,e)?j[e]:typeof e=="string"||Array.isArray(e)?ke(e,a)??j.spectrum:e:j.spectrum}var Ne=`
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }
`,Oe=`
precision mediump float;
uniform vec2 uRes;
uniform float uFeather; // device px faded at the canvas edges, 0 = off
uniform float uTime;
uniform float uProgress;
uniform float uAlpha;
uniform float uBandTight;
uniform float uPosStart;
uniform float uPosEnd;
uniform float uHueShift;
uniform vec2  uDirV;     // the band's travel, a unit vector in device px (y up)
uniform vec2  uPerpV;    // across the travel, a unit vector in device px (y up)
uniform vec2  uAxisRange;  // min projection of the canvas on uDirV, and its length
uniform vec2  uCrossRange; // the same across it
uniform float uVertical;   // 1 when the travel is mostly up or down (for the hue only)
uniform float uWaveAmount;   // 0..2, multiplies edge wave displacement
uniform float uRippleAmount; // 0..2, multiplies vertical ripple intensity
uniform float uWaveSpeed;    // 0..3, multiplies all time-based motion
uniform float uBrightness;   // 0..1.5, scales the band's RGB before composite
uniform float uSwellAmount;  // 0..1, depth/iridescence intensity. 0 = flat band.
uniform float uCurve;        // how far the band's ends trail its middle, in travel-axis UV
uniform float uSpan;         // 0..1, share of the cross axis the band covers, centred
uniform float uCenter;       // where the curve and span centre on the cross axis, in UV
uniform vec3 uPalA;
uniform vec3 uPalB;
uniform vec3 uPalC;
uniform vec3 uPalD;

#define PI 3.14159265359

vec3 pal(in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d) {
  return a + b * cos(2.0 * PI * (c * t + d));
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  // Along the travel (0 where the band enters, 1 where it leaves) and across
  // it. Any direction, so a band can run from a corner as well as an edge.
  float axis  = (dot(gl_FragCoord.xy, uDirV) - uAxisRange.x) / uAxisRange.y;
  float cross = (dot(gl_FragCoord.xy, uPerpV) - uCrossRange.x) / uCrossRange.y;
  // The colours run along the screen's own axes, as they always have
  float hueAxis = mix(uv.x, uv.y, uVertical);

  float pos = uPosStart + uProgress * (uPosEnd - uPosStart);

  float tw = uTime * uWaveSpeed;

  // One shallow bend keeps the silhouette organic without reading as a
  // wave. It moves less than 0.5% of the viewport and drifts slowly enough
  // to feel shaped rather than animated; richer motion stays inside the
  // foil texture below instead of distorting the band's sides.
  float waveX = sin(cross * 4.2 + tw * 0.08 + 0.3) * 0.004;
  waveX *= uWaveAmount;

  // Curve: the ends trail the middle on a parabola, reaching uCurve at the
  // edges of the span. Span: the band covers only the middle of the cross
  // axis and fades out towards its ends.
  float c = (cross - uCenter) / max(0.5 * uSpan, 0.001);
  float cc = clamp(c, -1.0, 1.0);
  float lag = uCurve * cc * cc;
  float spanMask = uSpan >= 1.0 ? 1.0 : 1.0 - smoothstep(0.45, 1.0, abs(c));

  float d = (axis - pos) - waveX + lag;
  // Measured square to the band, not along its run: a curved band's slanted
  // ends would otherwise come out thinner than its middle, which then reads
  // as a bump of colour
  float bend = 2.0 * uCurve * cc / max(0.5 * uSpan, 0.001) * step(abs(c), 1.0) * uAxisRange.y / uCrossRange.y;
  d /= sqrt(1.0 + bend * bend);
  float band = exp(-d * d * uBandTight);

  // Analytic slope of the band's pseudo-elevation map along the travel
  // axis only. We deliberately ignore the cross-axis chain-rule term
  // (\u2202waveX/\u2202cross) \u2014 letting the high-frequency edge wobble leak into
  // the normal made iridescence shimmer at the wave's frequency, which
  // read as "too wavy". Keeping the cross slope at zero gives a clean
  // left\u2192right hue sweep that matches the iOS name-drop feel.
  float dhDaxis = -2.0 * d * uBandTight * band;
  vec2 slope = dhDaxis * uDirV;

  // Synthesised surface normal. The 0.18 gain controls perceived
  // height \u2014 higher = steeper flanks, more dramatic iridescent shift.
  vec3 N = normalize(vec3(-slope.x * 0.18, slope.y * 0.18, 1.0));

  // Keep a short, faint wake behind the crest, in the travel direction.
  // The old saturating trail tinted the entire revealed page until fade-out.
  float behind = max(-d, 0.0);
  float trail = smoothstep(0.0, 0.08, behind)
              * (1.0 - smoothstep(0.12, 0.65, behind)) * 0.10;

  float midpointFocus = 4.0 * uProgress * (1.0 - uProgress);
  float halo = exp(-d * d * 2.5) * 0.05 * midpointFocus;
  float intensity = max(band, trail) * spanMask;
  intensity = clamp(intensity + halo * (1.0 - band), 0.0, 1.0);

  // Keep the crest continuous to the viewport edges. A vertical fade here
  // exposes the hard snapshot boundary at the top and bottom of a wipe.
  float vfade = 1.0;

  // Hue rotates with the synthesised normal \u2014 the trick that reads as
  // iOS-name-drop iridescence \u2014 but on a deliberately gentle scale so
  // the foil shift looks calm, not strobing.
  // Ripple changes the foil texture, not the edge geometry. Keeping those
  // responsibilities separate lets the band stay calm while its colour
  // still feels alive.
  float ripple = sin(cross * 12.0 + hueAxis * 3.0 + tw * 0.40)
               * 0.015 * uRippleAmount;
  float t = N.x * 0.12 + N.y * 0.08
          + hueAxis * 0.90 + cross * 0.16
          + ripple + uHueShift + uTime * 0.04;
  // Low-pass the cosine palette across neighbouring samples. This keeps
  // adjacent hues flowing into one another instead of forming hard colour
  // lanes when the surface normal changes around the crest.
  vec3 col = pal(t, uPalA, uPalB, uPalC, uPalD) * 0.50
           + pal(t - 0.18, uPalA, uPalB, uPalC, uPalD) * 0.25
           + pal(t + 0.18, uPalA, uPalB, uPalC, uPalD) * 0.25;
  col *= uBrightness;

  // Fixed key light + camera looking down +z. View-independent because
  // there's no real camera; this gives a stable highlight that travels
  // across the crest as the band moves, instead of one that wobbles with
  // viewport size.
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 L = normalize(vec3(0.35, 0.55, 0.9));
  vec3 H = normalize(L + V);
  float NdotH = clamp(dot(N, H), 0.0, 1.0);
  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - NdotV, 3.0);
  float spec    = pow(NdotH, 80.0);

  // Edge fade: as the band's traversal progress nears 0 or 1 (entering or
  // exiting the screen) the band reads at 20% alpha; at midpoint it's at
  // 100%. Softens the band's appearance/disappearance so it doesn't pop
  // into existence at full strength.
  float entryFade = mix(0.2, 1.0, 4.0 * uProgress * (1.0 - uProgress));

  // Body \u2014 palette colour where the band has presence. Premultiplied.
  float bodyA = intensity * vfade * uAlpha * entryFade;
  vec3  bodyPM = col * bodyA;

  // Highlights are emissive \u2014 they add light without occluding the page,
  // gated to the band's body so they only fire on the crest, not the wake.
  float highMask = band * spanMask * vfade * uAlpha * entryFade * uSwellAmount;
  vec3  highEmit = (col * fresnel * 0.55 + vec3(spec) * 1.1) * highMask;
  float highA    = (fresnel * 0.4 + spec * 0.9) * highMask;

  // Fade to nothing at the canvas edges, so a sweep inside a container has

  // no hard border. Off (0) when the canvas fills the viewport.

  vec2 edgeDist = min(gl_FragCoord.xy, uRes - gl_FragCoord.xy);

  float edgeFade = uFeather > 0.0 ? smoothstep(0.0, uFeather, min(edgeDist.x, edgeDist.y)) : 1.0;

  gl_FragColor = vec4(bodyPM + highEmit, min(bodyA + highA, 1.0)) * edgeFade;
}
`;function He(e,a=[.5,.5],t=1,s=1){switch(e){case"ltr":return[1,0];case"rtl":return[-1,0];case"ttb":return[0,1];case"btt":return[0,-1]}let r=(.5-a[0])*t,o=(.5-a[1])*s,i=Math.hypot(r,o);return i<1e-6?[1,0]:[r/i,o/i]}function We(e,a,t){let s=[[0,0],[a,0],[0,t],[a,t]],r=[-e[1],e[0]];(r[0]<-1e-9||Math.abs(r[0])<=1e-9&&r[1]<0)&&(r=[-r[0],-r[1]]);let o=s.map(([n,h])=>n*e[0]+h*e[1]),i=s.map(([n,h])=>n*r[0]+h*r[1]);return{dir:[e[0],e[1]],perp:r,axisMin:Math.min(...o),L:Math.max(1e-6,Math.max(...o)-Math.min(...o)),crossMin:Math.min(...i),A:Math.max(1e-6,Math.max(...i)-Math.min(...i)),angle:Math.atan2(e[0],-e[1])*180/Math.PI}}var pe=e=>Math.max(.2,Math.sqrt(4.6/Math.max(.1,e)));function me(e,a,t){return{start:-(t?pe(e):.2),end:1+pe(e)+Math.max(0,a)}}function we(e={}){if(typeof window>"u")return null;let a=e.canvas??document.createElement("canvas"),t=a.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0});if(!t)return null;let s=(u,g)=>{let p=t.createShader(u);return p?(t.shaderSource(p,g),t.compileShader(p),t.getShaderParameter(p,t.COMPILE_STATUS)?p:(console.error("[glimm] shader compile error:",t.getShaderInfoLog(p)),t.deleteShader(p),null)):null},r=s(t.VERTEX_SHADER,Ne);if(!r)return null;let o=s(t.FRAGMENT_SHADER,Oe);if(!o)return t.deleteShader(r),null;let i=t.createProgram();if(!i)return t.deleteShader(r),t.deleteShader(o),null;if(t.attachShader(i,r),t.attachShader(i,o),t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))return console.error("[glimm] shader link error:",t.getProgramInfoLog(i)),t.deleteProgram(i),t.deleteShader(r),t.deleteShader(o),null;t.useProgram(i);let n=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,n),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let h=t.getAttribLocation(i,"a");t.enableVertexAttribArray(h),t.vertexAttribPointer(h,2,t.FLOAT,!1,0,0);let c=u=>t.getUniformLocation(i,u),v=c("uRes"),x=c("uFeather"),M=c("uTime"),_=c("uProgress"),U=c("uAlpha"),B=c("uBandTight"),f=c("uPosStart"),d=c("uPosEnd"),b=c("uHueShift"),P=c("uDirV"),I=c("uPerpV"),T=c("uAxisRange"),S=c("uCrossRange"),w=c("uVertical"),A=c("uWaveAmount"),O=c("uRippleAmount"),V=c("uWaveSpeed"),E=c("uBrightness"),D=c("uSwellAmount"),H=c("uCurve"),Ae=c("uSpan"),xe=c("uCenter"),Pe=c("uPalA"),Te=c("uPalB"),Se=c("uPalC"),ye=c("uPalD");t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let m=(u,g,p)=>Math.max(g,Math.min(p,u)),l={progress:0,alpha:0,palette:e.palette??q(void 0),bandTight:m(e.bandTight??14,.1,200),direction:e.direction??"ltr",origin:e.origin??[.5,.5],waveAmount:m(e.waveAmount??0,0,2),rippleAmount:m(e.rippleAmount??1,0,2),waveSpeed:m(e.waveSpeed??1,0,3),brightness:m(e.brightness??1,0,1.5),swellAmount:m(e.swellAmount??.55,0,1),curve:e.curve??0,span:m(e.span??1,.05,1),center:e.center??.5},Re=Math.random()*.4,K=e.feather??"auto",Z=0,Q=!1,se=()=>{let u=Math.min(window.devicePixelRatio||1,2),g=a.getBoundingClientRect(),p=g.width>=window.innerWidth-1&&g.height>=window.innerHeight-1;Q=!p,K==="auto"?Z=p?0:Math.min(24,.15*Math.min(g.width,g.height))*u:Z=Math.max(0,K)*u},ie=()=>{se();let u=Math.min(window.devicePixelRatio||1,2),g=a.getBoundingClientRect(),p=Math.max(1,Math.round(g.width*u)),k=Math.max(1,Math.round(g.height*u));(a.width!==p||a.height!==k)&&(a.width=p,a.height=k,t.viewport(0,0,p,k))};ie();let le=new ResizeObserver(ie);le.observe(a);let Ee=performance.now(),L=0,X=!1,ue=()=>{if(L=0,X||l.alpha===0)return;let u=(performance.now()-Ee)/1e3,g=me(l.bandTight,l.curve,Q),p=a.width,k=a.height,z=He(l.direction,l.origin,p,k),F=We([z[0],-z[1]],p,k);t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.uniform2f(v,a.width,a.height),t.uniform1f(x,Z),t.uniform1f(M,u),t.uniform1f(_,l.progress),t.uniform1f(U,l.alpha),t.uniform1f(B,l.bandTight),t.uniform1f(f,g.start),t.uniform1f(d,g.end),t.uniform2f(P,F.dir[0],F.dir[1]),t.uniform2f(I,F.perp[0],F.perp[1]),t.uniform2f(T,F.axisMin,F.L),t.uniform2f(S,F.crossMin,F.A),t.uniform1f(w,Math.abs(z[1])>Math.abs(z[0])?1:0),t.uniform1f(A,l.waveAmount),t.uniform1f(O,l.rippleAmount),t.uniform1f(V,l.waveSpeed),t.uniform1f(E,l.brightness),t.uniform1f(D,l.swellAmount),t.uniform1f(H,l.curve),t.uniform1f(Ae,l.span),t.uniform1f(xe,l.center),t.uniform1f(b,Re),t.uniform3f(Pe,l.palette.a[0],l.palette.a[1],l.palette.a[2]),t.uniform3f(Te,l.palette.b[0],l.palette.b[1],l.palette.b[2]),t.uniform3f(Se,l.palette.c[0],l.palette.c[1],l.palette.c[2]),t.uniform3f(ye,l.palette.d[0],l.palette.d[1],l.palette.d[2]),t.drawArrays(t.TRIANGLE_STRIP,0,4),L=requestAnimationFrame(ue)};return{canvas:a,setProgress:u=>{l.progress=m(u,0,1)},setAlpha:u=>{X||(l.alpha=m(u,0,1.5),l.alpha>0?L||(L=requestAnimationFrame(ue)):(cancelAnimationFrame(L),L=0,t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT)))},setPalette:u=>{l.palette=u},setBandTight:u=>{l.bandTight=m(u,.1,200)},setDirection:u=>{l.direction=u},setOrigin:u=>{l.origin=[u[0],u[1]]},setWaveAmount:u=>{l.waveAmount=m(u,0,2)},setRippleAmount:u=>{l.rippleAmount=m(u,0,2)},setWaveSpeed:u=>{l.waveSpeed=m(u,0,3)},setBrightness:u=>{l.brightness=m(u,0,1.5)},setSwellAmount:u=>{l.swellAmount=m(u,0,1)},setCenter:u=>{l.center=u},setCurve:u=>{l.curve=u},setSpan:u=>{l.span=m(u,.05,1)},setFeather:u=>{K=u,se()},getProgress:()=>l.progress,getTravel:()=>({direction:l.direction,origin:l.origin,curve:l.curve,span:l.span,center:l.center,...me(l.bandTight,l.curve,Q)}),getAlpha:()=>l.alpha,destroy:()=>{X||(X=!0,cancelAnimationFrame(L),le.disconnect(),t.deleteProgram(i),t.deleteBuffer(n),t.deleteShader(r),t.deleteShader(o))}}}function te(e,a,t,s){let r=n=>3*(1-n)*(1-n)*n*e+3*(1-n)*n*n*t+n*n*n,o=n=>3*(1-n)*(1-n)*n*a+3*(1-n)*n*n*s+n*n*n,i=n=>3*(1-4*n+3*n*n)*e+3*(2*n-3*n*n)*t+3*n*n;return n=>{if(n<=0)return 0;if(n>=1)return 1;let h=n;for(let c=0;c<8;c++){let v=r(h)-n;if(Math.abs(v)<1e-6)break;let x=i(h);if(Math.abs(x)<1e-6)break;h-=v/x}return o(h)}}var ge={linear:e=>e,easeOutQuart:e=>1-Math.pow(1-e,4),easeOutCubic:e=>1-Math.pow(1-e,3),easeInCubic:e=>e*e*e,easeInOutCubic:e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,easeOutExpo:e=>e===1?1:1-Math.pow(2,-10*e),easeInOutQuint:e=>e<.5?16*e*e*e*e*e:1-Math.pow(-2*e+2,5)/2,snap:te(1,0,.35,.95),ease:te(.25,.1,.25,1),back:te(.175,.885,.32,1.1)},Ge=e=>e?typeof e=="function"?e:ge[e]:ge.easeOutQuart,Xe=e=>1-Math.pow(1-e,4),ze=e=>e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;function be(e,a={}){let t=W(a.sweepMs,1100,0),s=W(a.outroMs,220,0),r=W(a.midpoint,.56,0,1),o=Ge(a.easing??"ease")??Xe,i=W(a.peakAlpha,1,0,1.5);a.palette&&e.setPalette(q(a.palette)),a.bandTight!==void 0&&e.setBandTight(a.bandTight),a.direction&&e.setDirection(a.direction),a.origin&&e.setOrigin?.(a.origin),a.waveAmount!==void 0&&e.setWaveAmount(a.waveAmount),a.rippleAmount!==void 0&&e.setRippleAmount(a.rippleAmount),a.waveSpeed!==void 0&&e.setWaveSpeed(a.waveSpeed),a.brightness!==void 0&&e.setBrightness(a.brightness),a.swellAmount!==void 0&&e.setSwellAmount(a.swellAmount);let n=!1,h=0,c,v,x,M,_=new Promise(d=>{M=d}),U=new Promise(d=>{v=d}),B=new Promise(d=>{x=d}),f=(d,b)=>new Promise((P,I)=>{c=P;let T=performance.now(),S=()=>{if(n){P();return}try{let w=d===0?1:Math.min(1,(performance.now()-T)/d);b(w),n||w===1?P():h=requestAnimationFrame(S)}catch(w){I(w)}};h=requestAnimationFrame(S)});return(async()=>{let d=e.getProgress(),b=d>=.999?0:Math.max(0,Math.min(1,d));e.setAlpha(i),e.setProgress(b);let P=1-b,I=Math.max(80,t*P),T=!1,S=Promise.resolve(),w=()=>{T=!0,S=Promise.resolve().then(()=>{if(!n)return a.onMidpoint?.()}).then(()=>{}),S.then(v,A=>{console.error("[glimm] midpoint callback failed:",A),v()})};await f(I,A=>{let O=W(o(A),A,0,1),V=b+P*O;e.setProgress(V),!T&&V>=r&&w()}),!n&&(T||w(),await Promise.race([S.catch(()=>{}),_]),!n&&(await f(s,A=>e.setAlpha(i*(1-ze(A)))),!n&&(e.setProgress(0),a.onComplete?.(),x())))})().catch(d=>{console.error("[glimm] sweep callback failed:",d),n||(e.setAlpha(0),e.setProgress(0))}).finally(()=>{v(),x()}),{midpoint:U,done:B,cancel:()=>{n=!0,cancelAnimationFrame(h),c?.(),M(),v(),x()}}}function W(e,a,t,s=1/0){return Number.isFinite(e)?Math.max(t,Math.min(s,e)):a}window.glimm={createShader:we,playSweep:be,resolvePalette:q};})();

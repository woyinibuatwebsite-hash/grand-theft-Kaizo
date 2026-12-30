import { T, V } from './art.js'
import { clamp } from './core.js'

// A linear-light scene buffer, quarter-size glow and a final depth-aware pass.
// No canvas screenshots or network textures are involved in the frame pipeline.
const vert = `
varying vec2 st;
void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }`
const threshold = `
varying vec2 st;
uniform sampler2D frame;
uniform vec2 pixel;
uniform float night;
vec3 fetchBright(vec2 uv){
  vec3 c=texture2D(frame,uv).rgb;
  float y=dot(c,vec3(.22,.63,.15));
  return c*smoothstep(mix(.48,.17,night),mix(.96,.67,night),y);
}
void main(){
 vec2 d=pixel*1.18; vec2 e=d*vec2(1.,-1.);
 gl_FragColor=vec4(.25*(fetchBright(st+d)+fetchBright(st-d)+fetchBright(st+e)+fetchBright(st-e)),1.);
}`
const blur = `
varying vec2 st;
uniform sampler2D lightPass;
uniform vec2 axis;
void main(){
 vec3 col=texture2D(lightPass,st).rgb*.186;
 for(int i=1;i<=4;i++){
  vec2 d=axis*(float(i)*1.72-.63);
  float w=i==1?.201:(i==2?.132:(i==3?.057:.017));
  col+=(texture2D(lightPass,st+d).rgb+texture2D(lightPass,st-d).rgb)*w;
 }
 gl_FragColor=vec4(col,1.);
}`
const finish = `
varying vec2 st;
uniform vec2 pixel;
uniform sampler2D frame,zbuffer,lightPass;
uniform mat4 invP;
uniform float night,speed,grade,focus,glare;
uniform vec2 sunSpot;
uniform bool full;
float hash(vec2 p){return fract(52.982*(fract(dot(p,vec2(.06711056,.00583715)))));}
float luma(vec3 c){return dot(c,vec3(.22,.67,.11));}
vec3 sampleScene(vec2 uv){return texture2D(frame,uv).rgb;}
vec3 positionAt(vec2 uv){
 float z=texture2D(zbuffer,uv).r;
 vec4 v=invP*vec4(uv*2.-1.,z*2.-1.,1.);
 return v.xyz/v.w;
}
float occlusion(vec3 p,vec3 n,float seed){
 float fade=1.-smoothstep(9.,47.,-p.z);
 if(fade<.003)return 1.;
 vec2 dir=vec2(cos(seed),sin(seed));
 vec2 radius=vec2(pixel.x/pixel.y,1.)*clamp(.45/max(-p.z,1.),.007,.099);
 float hits=0.;
 for(int i=0;i<10;i++){
  dir=mat2(-.737,.675,-.675,-.737)*dir;
  vec3 delta=positionAt(st+dir*radius*(.09+.091*float(i)))-p;
  float d=length(delta);
  hits+=max(0.,dot(n,delta)/(.002+d)-.088)*(1.-smoothstep(.045,.82,d));
 }
 return 1.-min(.51,hits*.159)*fade;
}
void main(){
 float grain=hash(gl_FragCoord.xy);
 vec2 offset=st-.5;
 vec3 p=positionAt(st);
 vec3 normal=normalize(cross(dFdx(p),dFdy(p))+vec3(0.,0.,.0000001));
 vec3 c=sampleScene(st);
 vec3 north=sampleScene(st+vec2(0,pixel.y)),south=sampleScene(st-vec2(0,pixel.y));
 vec3 east=sampleScene(st+vec2(pixel.x,0)),west=sampleScene(st-vec2(pixel.x,0));
 vec3 adj=(north+south+east+west)*.25;
 float contrast=abs(luma(north+south-east-west));
 float disagreement=abs(luma(c-adj));
 c=mix(max(vec3(0.),c+.21*(c-adj)),mix(c,adj,.46),smoothstep(.046,.19,disagreement));
 if(contrast>.22){
   vec2 dir=vec2(luma(north-south),luma(west-east));
   dir=dir/(max(abs(dir.x),abs(dir.y))+.034)*pixel*.68;
   c=mix(c,(sampleScene(st+dir)+sampleScene(st-dir))*.5,.31);
 }
 if(full){
   if(focus>0.&&-p.z>focus+.48){
     float r=smoothstep(focus+.48,focus+5.,-p.z)*.006;
     for(int i=0;i<7;i++){float a=float(i)*2.4;
      c+=sampleScene(st+vec2(cos(a)*pixel.x/pixel.y,sin(a))*r*sqrt((1.+float(i))/7.));}
     c*=.125;
   }
   if(speed>.025){
     vec2 motion=offset*speed*.046*smoothstep(.185,.65,length(offset));
     c=(c*2.+sampleScene(st-motion*.29)+sampleScene(st-motion*.67)+sampleScene(st-motion))*.2;
   }
   c*=occlusion(p,normal,grain*6.2831);
   vec3 halo=texture2D(lightPass,st).rgb;
   c+=halo*(.145+night*.48);
   if(glare>.01){
     vec2 v=(st-sunSpot)*vec2(pixel.y/pixel.x,1.);
     vec2 g=offset+(sunSpot-.5)*.67;
     c+=vec3(.164,.052,.018)*glare*exp(-3.5*length(v));
     c+=vec3(.053,.021,.009)*glare*exp(-41.*abs(v.y)-2.*abs(v.x));
     c+=vec3(.011,.028,.03)*glare*(1.-smoothstep(.016,.058,length(g*vec2(pixel.y/pixel.x,1.))));
   }
 }
 // Warm highlights, cooler shaded concrete, smooth highlight shoulder.
 float lum=luma(c);
 c=mix(vec3(lum),c,1.+grade*.083);
 c=max(c,vec3(0.));
 c=c*(1.06+.115*grade)/(1.+.19*c);
 c=pow(c,vec3(1.046,1.02,1.03))+.002*vec3(.82,1.38,3.7);
 c+=vec3(.002,.005,.006)*(1.-smoothstep(.0,.22,lum));
 c*=1.-.31*smoothstep(.065,.63,dot(offset,offset));
 vec3 outColor=linearToOutputTexel(vec4(c,1.)).rgb;
 gl_FragColor=vec4(outColor+(grain-.5)*.009,1.);
}`
export function film(renderer) {
  const rt = new T.WebGLRenderTarget(4, 4, { colorSpace: T.SRGBColorSpace })
  rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType)
  const glow = new T.WebGLRenderTarget(2, 2, { depthBuffer: false }),
    tmp = glow.clone()
  const uniforms = {
    frame: { value: rt.texture },
    lightPass: { value: glow.texture },
    zbuffer: { value: rt.depthTexture },
    axis: { value: new T.Vector2() },
    pixel: { value: new T.Vector2() },
    full: { value: true },
    night: { value: 0 },
    speed: { value: 0 },
    grade: { value: 1 },
    focus: { value: 0 },
    glare: { value: 0 },
    sunSpot: { value: new T.Vector2() },
    invP: { value: new T.Matrix4() },
  }
  const pass = (code) =>
    new T.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: code,
      uniforms,
      depthTest: false,
      depthWrite: false,
    })
  const cut = pass(threshold),
    soften = pass(blur),
    composite = pass(finish)
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), composite),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  quad.frustumCulled = false
  function draw(material, target) {
    renderer.setRenderTarget(target)
    quad.material = material
    renderer.render(quad, flat)
  }
  const sun = V()
  function render(scene, cam, mood, fast, speed, focus) {
    const w = renderer.domElement.width,
      h = renderer.domElement.height
    const samples = !fast && w * h <= 2050000 ? Math.min(4, renderer.capabilities.maxSamples) : 0
    if (samples !== rt.samples) {
      rt.dispose()
      rt.samples = samples
    }
    rt.setSize(w, h)
    uniforms.full.value = !fast
    uniforms.pixel.value.set(1 / w, 1 / h)
    uniforms.invP.value.copy(cam.projectionMatrixInverse)
    uniforms.night.value = mood?.night || 0
    uniforms.grade.value = mood?.sunset || 0.4
    uniforms.speed.value = speed
    uniforms.focus.value = focus
    uniforms.glare.value = 0
    if (mood) {
      sun.copy(mood.sun).multiplyScalar(630).add(cam.position).project(cam)
      if (sun.z < 1 && sun.z > 0 && Math.abs(sun.x) < 1.1 && Math.abs(sun.y) < 1.05) {
        uniforms.sunSpot.value.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5)
        uniforms.glare.value = mood.sunset * (1 - mood.cloud)
      }
    }
    renderer.setRenderTarget(rt)
    renderer.render(scene, cam)
    if (!fast) {
      let a = Math.ceil(w / 4),
        b = Math.ceil(h / 4)
      glow.setSize(a, b)
      tmp.setSize(a, b)
      draw(cut, glow)
      uniforms.lightPass.value = glow.texture
      uniforms.axis.value.set(1 / a, 0)
      draw(soften, tmp)
      uniforms.lightPass.value = tmp.texture
      uniforms.axis.value.set(0, 1 / b)
      draw(soften, glow)
      uniforms.lightPass.value = glow.texture
    }
    draw(composite, null)
  }
  return { render }
}

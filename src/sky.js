import { T, V, C, group, place, box, glow } from './art.js'
import { PI, clamp, mix, rng } from './core.js'
const noise = `
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){return noise(p)*.52+noise(p*2.09)*.28+noise(p*4.22)*.14+noise(p*8.51)*.06;}
uniform float day, sunset, t, overcast;
uniform vec3 sun;

varying vec3 pos;`
const skyFrag =
  noise +
  `
void main(){
 vec3 d=normalize(pos-cameraPosition);
 float h=max(.0,d.y),s=max(.0,dot(d,sun)),q=length(d-sun);
 vec3 horizon=mix(vec3(.12,.14,.29),vec3(.87,.94,.99),day);
 horizon=mix(horizon,vec3(1.,.7,.48),sunset);
 vec3 top=mix(vec3(.018,.033,.11),vec3(.06,.54,.87),day);
 top=mix(top,vec3(.23,.33,.68),sunset);
 vec3 sky=mix(horizon,top,smoothstep(.0,.55,pow(h,.8)));
 sky+=vec3(.27,.046,.041)*sin(min(h*8.,3.14))*sunset;
 if(h>0.01){
   vec2 uv=d.xz/(h+.09)*vec2(1.31,2.94)+t*.009;
   float mist=fbm(uv);
   float cloud=smoothstep(.546-overcast*.21,.72,mist)*smoothstep(.025,.225,h);
   vec3 shade=mix(vec3(.21,.23,.38),vec3(1.,.985,.948),day);
   shade=mix(shade,mix(vec3(1.,.76,.64),vec3(.8,.44,.56),smoothstep(.51,.747,mist)),sunset);
   sky=mix(sky,shade,cloud*.84);
   sky+=step(.998,hash(floor(d.xz/(h+.15)*450.)))*(1.-day)*.59;
 }
 sky=mix(sky,mix(vec3(.076,.096,.16),vec3(.44,.52,.63),day),overcast*.76);
 sky+=vec3(1.,.63,.29)*(.58*exp(-q*10.)+.23*pow(s,9.))*day*(1.-overcast);
 vec3 vSun=mat3(viewMatrix)*sun, vRay=mat3(viewMatrix)*d;
 float disc=length(vRay.xy/max(.001,-vRay.z)-vSun.xy/max(.001,-vSun.z));
 sky+=vec3(1.,.96,.74)*step(.9,s)*(1.-smoothstep(.059,.062,disc))*(1.-overcast*.94);
 sky+=vec3(.82,.88,1.)*(1.-smoothstep(.026,.029,length(d+sun)))*(1.-overcast);
 gl_FragColor=vec4(sky,1.);
}`
const seaFrag =
  noise +
  `
void main(){
 vec3 e=normalize(cameraPosition-pos);
 vec2 uv=pos.xz;
 float a=fbm(uv*vec2(.49,1.76)+vec2(t*.31,t*.5)),b=noise(uv*vec2(1.,5.)-t*.55);
 vec3 n=normalize(vec3((a-.48)*.33,1.,(b-.47)*.16));
 float l=max(0.,dot(sun,reflect(-e,n)));
 float fres=pow(1.-max(0.,dot(n,e)),3.);
 vec3 color=mix(vec3(.02,.43,.52),vec3(.28,.74,.76),a);
 color=mix(color,mix(vec3(.42,.72,.88),vec3(.95,.58,.53),sunset),fres);
 color=mix(vec3(.03,.1,.2),color,day)*(1.-overcast*.38);
 color+=vec3(1.,.83,.6)*pow(l,115.)*1.5*(1.-overcast);
 float edge=1.-smoothstep(40.,42.5,pos.x+sin(uv.y*.7+t)*.4);
 if(pos.x>39.8)color+=edge*smoothstep(.455,.65,a+.091*sin(t*1.7))*.55;
 gl_FragColor=vec4(color,1.);
}`
export function skyWorld(scene, sunlight = true) {
  const rand = rng(51),
    u = {
      day: { value: 1 },
      sunset: { value: 0 },
      t: { value: 0 },
      overcast: { value: 0 },
      sun: { value: V() },
    }
  const shader = (f) =>
    new T.ShaderMaterial({
      uniforms: u,
      depthWrite: f === seaFrag,
      side: T.DoubleSide,
      vertexShader: `
 varying vec3 pos;
 void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
      fragmentShader: f,
    })
  const sky = new T.Mesh(new T.SphereGeometry(1180, 36, 23), shader(skyFrag))
  scene.add(sky)
  sky.renderOrder = -4
  let ocean = new T.Mesh(new T.PlaneGeometry(2200, 2200), shader(seaFrag))
  scene.add(ocean)
  ocean.rotation.x = -PI / 2
  ocean.position.y = -0.232
  let hemi = new T.HemisphereLight(0xfff5ff, 0xffc1a5, 1.96),
    sun = new T.DirectionalLight(0xffdf99, 3)
  scene.add(hemi, sun, sun.target)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -28, right: 28, bottom: -28, top: 28, near: 1, far: 170 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = 0.026
  scene.fog = new T.FogExp2('#ffa985', 0.0043)
  let rainGeo = new T.BufferGeometry(),
    rainPts = []
  for (let j = 0; j < 820; j++) {
    let x = rand() * 32 - 16,
      y = rand() * 30,
      z = rand() * 32 - 16
    rainPts.push(x, y, z, x + 0.098, y - 0.613, z)
  }
  rainGeo.setAttribute('position', new T.Float32BufferAttribute(rainPts, 3))
  let rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({ color: '#baddff', transparent: true, opacity: 0.38, depthWrite: false }),
  )
  scene.add(rain)
  let birds = group(scene)
  for (let i = 0; i < 13; i++) {
    let b = group(birds, rand() * 28, rand() * 4, rand() * 26)
    for (let s of [-1, 1]) box(b, '#493d55', s * 0.381, 0, 0, 0.834, 0.099, 0.235, 0, s * 0.193)
  }
  let overcast = 0,
    wet = 0
  function update(p, time, t, climate, dt, cam) {
    const a = ((time / 60 - 6) * PI) / 12,
      h = Math.sin(a),
      day = clamp((h + 0.135) * 4.3),
      sunset = clamp(1 - Math.abs(h - 0.065) * 2.57) * day
    u.sun.value.set(-0.686 * Math.cos(a), h, Math.cos(a)).normalize()
    overcast = mix(overcast, [0, 0.54, 0.7, 1, 0.69][climate], clamp(dt * 0.72))
    wet = mix(wet, climate === 2 ? 0.54 : climate === 3 ? 1 : 0, clamp(dt))
    u.day.value = day
    u.t.value = t
    u.sunset.value = sunset
    u.overcast.value = overcast
    sky.position.copy(cam.position)
    const fog = scene.fog
    fog.color
      .copy(C('#323554'))
      .lerp(C('#c6dfed'), day)
      .lerp(C('#ffad98'), sunset * 0.87)
      .lerp(C('#71869e'), overcast * 0.77)
    fog.density = 0.00342 + overcast * 0.003 + (climate === 4 ? 0.009 : 0)
    hemi.color
      .copy(C('#8c9cff'))
      .lerp(C('#e6ecff'), day)
      .lerp(C('#ffe1ec'), sunset * 0.42)
    hemi.groundColor.copy(C('#b97d8f')).lerp(C('#ffcebc'), day * 0.79)
    hemi.intensity = (1.12 + day * 0.85) * (1 - 0.21 * overcast)
    sun.color.copy(C('#b9cdff')).lerp(C('#fff0d2'), day).lerp(C('#ffc285'), sunset)
    sun.intensity = (0.44 + day * 2.14) * (1 - 0.76 * overcast) + (climate === 3 && t % 7.41 < 0.15 ? 4 : 0)
    sun.target.position.set(p.x, 0, p.z)
    sun.position
      .set(-0.63 * Math.cos(a), 0.48 + Math.abs(h) * 0.68, Math.cos(a) * 0.916)
      .normalize()
      .multiplyScalar(75)
      .add(sun.target.position)
    rain.position.set(p.x, -13 + ((t * 16) % 12) * -1 + 12, p.z)
    rain.material.opacity = wet * 0.53
    rain.visible = wet > 0.045
    birds.position.set(
      12 + Math.cos(t * 0.053) * 29,
      12 + Math.sin(t * 0.62),
      -33 + Math.sin(t * 0.053) * 32,
    )
    for (let [i, b] of birds.children.entries())
      for (let [k, w] of b.children.entries())
        w.rotation.z = (2 * k - 1) * (0.17 + 0.42 * Math.sin(t * 4 + i))
    return { night: 1 - day, wet }
  }
  return { update, sun, hemi }
}

import { T, tex, V, box, rod, glow, cyl, model, group, oval, label } from './art.js'
import { rng, clamp, PI, TAU } from './core.js'

// World-space maps keep the grain and joints aligned where road chunks meet.
function aggregate(asphalt) {
  let rand = rng(asphalt ? 617 : 36)
  const tile = tex(768, 768, (ctx, w, h) => {
    const base = asphalt ? 105 : 193
    const data = ctx.createImageData(w, h)
    const dots = data.data
    for (let i = 0; i < dots.length; i += 4) {
      let n = base + (rand() + rand() - 1) * (asphalt ? 67 : 42)
      dots[i] = n
      dots[i + 1] = n
      dots[i + 2] = n
      dots[i + 3] = 255
    }
    ctx.putImageData(data, 0, 0)
    for (let i = 0; i < 145; i++) {
      let r = rand() * 133,
        x = rand() * w,
        y = rand() * w
      const a = ctx.createRadialGradient(x, y, 0, x, y, r + 0.1)
      a.addColorStop(0, rand() > 0.4 ? '#0f193114' : '#fff8f313')
      a.addColorStop(1, '#31282400')
      ctx.fillStyle = a
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    if (!asphalt) {
      for (let row = 0; row < 8; row++)
        for (let col = 0; col < 5; col++) {
          const x = col * 192 - (row % 2 ? 96 : 0),
            y = row * 96
          ctx.fillStyle = rand() > 0.5 ? '#69574619' : '#ebdfce18'
          ctx.fillRect(x, y, 192, 96)
          ctx.strokeStyle = '#423c3690'
          ctx.lineWidth = 1.97
          ctx.strokeRect(x + 0.5, y + 0.5, 191, 95)
          ctx.strokeStyle = '#fff3e49f'
          ctx.lineWidth = 1.3
          ctx.strokeRect(x + 2.7, y + 2.7, 186, 90)
        }
    }
    for (let n = 0; n < (asphalt ? 14 : 4); n++) {
      let x = rand() * w,
        y = rand() * h,
        a = rand() * TAU
      ctx.strokeStyle = asphalt ? '#0a0d184d' : '#28181128'
      ctx.lineWidth = rand() * 1.8 + 0.21
      ctx.beginPath()
      ctx.moveTo(x, y)
      for (let j = 0; j < 12; j++) {
        a += (rand() - 0.5) * 1.8
        x += Math.sin(a) * rand() * 18
        y += Math.cos(a) * rand() * 18
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  })
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.anisotropy = 8
  return tile
}
export function surfaces() {
  const reflection = new T.WebGLRenderTarget(16, 16, { colorSpace: T.SRGBColorSpace })
  const matrix = new T.Matrix4(),
    mirror = new T.PerspectiveCamera()
  const params = {
    uReflection: { value: reflection.texture },
    uMatrix: { value: matrix },
    uReflect: { value: 0 },
    uWet: { value: 0 },
    uNight: { value: 0 },
    uSun: { value: V() },
    uDusk: { value: 0 },
    uT: { value: 0 },
  }
  function paving(road) {
    const tile = aggregate(road)
    const material = new T.MeshStandardMaterial({
      map: tile,
      color: road ? '#9698ae' : '#eee2d7',
      roughness: road ? 0.768 : 0.77,
    })
    material.customProgramCacheKey = () => (road ? 'avenue' : 'brick')
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, params)
      shader.vertexShader =
        'varying vec3 worldPt;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
    #include <project_vertex>
    worldPt=(modelMatrix*vec4(transformed,1.)).xyz;`,
        )
      shader.fragmentShader =
        `
    varying vec3 worldPt;
    uniform sampler2D uReflection;
    uniform mat4 uMatrix;
    uniform vec3 uSun;
    uniform float uReflect,uWet,uNight,uDusk,uT;
    const float road=ROAD;
    float droplet(vec2 p){
      vec2 a=fract(p)-.5;
      float v=fract(sin(dot(floor(p),vec2(171.13,91.72)))*1339.54);
      float phase=fract(v+uT*1.5);
      return sin((length(a)-phase*.52)*60.)*(1.-phase)*(1.-smoothstep(.03,.49,length(a)));
    }
   `.replace('ROAD', road ? '1.' : '0.') +
        shader.fragmentShader
          .replace(
            '#include <map_fragment>',
            `
    vec2 m=worldPt.xz;
    vec2 uvGround=m*mix(.137,.092,road);
    float grain=texture2D(map,uvGround).r;
    float n=texture2D(map,m*.032+.27).r;
    diffuseColor.rgb*=grain*.8+n*.2;
    vec2 lane=abs(mod(m+48.,96.)-48.);
    float track=min(lane.x,lane.y);
    float rubber=1.-smoothstep(.07,.69,abs(abs(track-2.41)-.77));
    diffuseColor.rgb*=1.-road*.175*rubber;
    diffuseColor.rgb*=1.-road*.38*smoothstep(6.4,7.8,track);
    float water=clamp((n-.3)*.78+grain*.3+road*.27,.0,1.);
    float pool=smoothstep(.12,.438,water)*uWet;
    diffuseColor.rgb*=1.-pool*.55;
   `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
    vec3 e=normalize(cameraPosition-worldPt);
    float grazing=pow(1.-clamp(e.y,.0,1.),3.);
    float wave=sin(dot(m,vec2(2.43,.37))+n*7.)*.18;
    if(uWet>.2)wave+=droplet(m*1.36)*uWet;
    vec3 wn=normalize(vec3((grain-n)*.06,1.,(grain-n+wave)*.05));
    float glint=pow(max(0.,dot(uSun,reflect(-e,wn))),75.);
    outgoingLight+=vec3(1.,.51,.22)*uDusk*(.11+.34*pool)*glint;
    if(uReflect>.5){
      vec4 clip=uMatrix*vec4(worldPt,1.);
      vec2 v=clip.xy/clip.w*.5+.5;
      float mixWeight=smoothstep(.0,.083,min(min(v.x,v.y),min(1.-v.x,1.-v.y)));
      vec2 delta=vec2((grain-n)*.019,.016*(wave+grain-n));
      float ripple=.003+.006*grain;
      vec3 ref=texture2D(uReflection,v+delta).rgb*.52+
        texture2D(uReflection,v+delta*.56+vec2(0,ripple)).rgb*.24+
        texture2D(uReflection,v+delta*.76-vec2(0,ripple)).rgb*.24;
      float intensity=(.071+.56*pool)*(.51+grazing);
      outgoingLight=mix(outgoingLight,ref,mixWeight*intensity);
    }
    float blue=1.-smoothstep(0.,8.,abs(m.x+11.));
    outgoingLight+=uNight*blue*vec3(.105,.022,.118)*(.58+.42*cos(m.y*.463));
    #include <opaque_fragment>
   `,
          )
    }
    return material
  }
  const asphalt = paving(true),
    pave = paving(false)
  let last = -10,
    prev = V(0, -100, 0),
    lastDir = V(),
    dir = V(),
    omitted = []
  function prepare(scene) {
    omitted = []
    scene.traverse((o) => {
      if (o.material === asphalt || o.material === pave || o.userData.noMirror) omitted.push(o)
    })
  }
  function reflect(renderer, scene, cam, mood, t, quality, low) {
    const { sun, sunset, night, wet } = mood
    params.uT.value = t
    params.uWet.value = wet
    params.uNight.value = night
    params.uDusk.value = sunset
    params.uSun.value.copy(sun)
    const enabled = !low && (quality === 'Tinggi' || wet > 0.14)
    params.uReflect.value = +enabled
    if (!enabled) {
      last = -10
      return
    }
    cam.getWorldDirection(dir)
    if (
      t >= last &&
      t - last < 0.089 &&
      prev.distanceToSquared(cam.position) < 0.76 &&
      dir.dot(lastDir) > 0.999
    )
      return
    prev.copy(cam.position)
    lastDir.copy(dir)
    last = t
    const w = Math.min(698, Math.ceil(renderer.domElement.width * 0.41))
    reflection.setSize(w, Math.ceil(w / cam.aspect))
    mirror.copy(cam, false)
    mirror.position.y = -cam.position.y + 0.036
    mirror.up.set(0, -1, 0)
    mirror.lookAt(mirror.position.x + dir.x, mirror.position.y - dir.y, mirror.position.z + dir.z)
    mirror.updateMatrixWorld()
    matrix.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    const visible = omitted.filter((o) => o.visible)
    const shadows = renderer.shadowMap.autoUpdate
    try {
      for (const o of visible) o.visible = false
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(reflection)
      renderer.render(scene, mirror)
    } finally {
      renderer.shadowMap.autoUpdate = shadows
      for (const o of visible) o.visible = true
      renderer.setRenderTarget(null)
    }
  }
  return { pave, asphalt, prepare, reflect }
}
export function streetDetails(g, z) {
  // Curb stones, storm drains, a tactile walking strip and roadside wayfinding.
  for (let k = -21; k <= 21; k += 3) {
    box(g, '#754d43', 7.778, 0.145, k, 0.238, 0.012, 0.025)
    box(g, '#bd895b', 8.109, 0.116, k, 0.256, 0.017, 2.94)
    for (let i = -1; i <= 1; i++) box(g, '#efbe81', 8.105 + i * 0.072, 0.129, k, 0.024, 0.01, 2.78)
  }
  for (let k of [-14, 11]) {
    box(g, '#232639', 7.602, -0.012, k, 0.357, 0.025, 0.96)
    for (let j = 0; j < 11; j++) box(g, '#585560', 7.602, 0.005, k + j * 0.086 - 0.443, 0.33, 0.024, 0.044)
  }
  if (z % 96 !== 0) {
    const q = group(g, 8.34, 0, -10)
    box(q, '#193047', 0.535, 4.169, 0.0, 1.163, 2.264, 0.062)
    for (let j = 0; j < 2; j++) box(q, '#494050', 0.53, 3.04 + 2.26 * j, 0, 1.237, 0.049, 0.094)
    for (let j = 0; j < 14; j++) {
      let a = (j * TAU) / 14
      rod(
        q,
        glow(j % 2 ? '#ff5597' : '#ffcb61'),
        [0.54 + 0.424 * Math.cos(a), 4.7 + 0.43 * Math.sin(a), 0.041],
        [0.54 + 0.424 * Math.cos(a + 0.45), 4.7 + 0.43 * Math.sin(a + 0.45), 0.041],
        0.033,
      )
    }
    label(q, 'BAY', 0.537, 4.65, 0.05, 0.797, 0.485, '#ffe9ae', null, 0, 'italic 900')
    label(q, 'SAGARA', 0.537, 3.95, 0.05, 0.998, 0.349, '#fff0df', null)
    for (let j = 0; j < 5; j++)
      box(
        q,
        glow(j % 2 ? '#ffa45f' : '#4fdad4'),
        0.54,
        3.311 + j * 0.091,
        0.045,
        0.94 - j * 0.12,
        0.035,
        0.04,
      )
  }
  // Lighting on the promenade, suspended from the palm trunks.
  for (let s = 0; s < 2; s++) {
    if ((z === -48 && s === 1) || (z === 0 && s === 0)) continue
    const at = (u) => [14.96, 4.92 - 1.071 * Math.sin(u * PI), -17 + s * 17 + 17 * u]
    for (let i = 1; i <= 17; i++) {
      let a = at(i / 17)
      rod(g, '#302531', at((i - 1) / 17), a, 0.012, 0.012, 5)
      rod(g, '#352e39', a, [a[0], a[1] - 0.102, a[2]], 0.022, 0.035)
      oval(g, glow(i % 4 === 0 ? '#ffa671' : '#fff0ae'), a[0], a[1] - 0.171, a[2], 0.069, 0.09, 0.069, 6)
    }
  }
}

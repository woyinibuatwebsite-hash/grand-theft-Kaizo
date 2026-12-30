import { T, V, box, bake, glow, group, label, model, oval, rod, cyl, tex, blob } from './art.js'
import { clamp, mix, PI, TAU } from './core.js'

const vehicleLight = { uSun: { value: V(0.58, 0.25, -0.72) }, uNight: { value: 0 }, uDusk: { value: 1 } }
export function vehicleWeather(mood) {
  vehicleLight.uSun.value.copy(mood.sun)
  vehicleLight.uNight.value = mood.night
  vehicleLight.uDusk.value = mood.sunset
}
// Specular horizon and skyline for curved paint and the laminated windscreen.
// The surface normal and view vector are evaluated independently on each pixel.
const finishes = new Map()
function lacquer(color, glass = false) {
  const key = color + glass
  if (finishes.has(key)) return finishes.get(key)
  const m = new T.MeshStandardMaterial({
    color,
    roughness: glass ? 0.14 : 0.263,
    metalness: glass ? 0.61 : 0.27,
    side: T.DoubleSide,
  })
  m.customProgramCacheKey = () => (glass ? 'laminate' : 'clearcoat')
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, vehicleLight)
    s.fragmentShader =
      'uniform vec3 uSun; uniform float uNight,uDusk;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 eye=normalize(vViewPosition);
    vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float f=pow(clamp(1.-dot(eye,normal),0.,1.),3.1);
    float v=atan(r.x,r.z)*9.55;
    float id=fract(sin(floor(v)*39.15)*283.661);
    float heights=.035+.46*id*id;
    float sky=smoothstep(heights-.024,heights+.03,r.y);
    vec3 env=mix(vec3(.32,.58,.83),vec3(1.,.46,.28),uDusk);
    env=mix(env,vec3(.2,.38,.67),smoothstep(.13,.64,r.y));
    env*=1.-.87*uNight;
    float win=step(.35,fract(v*4.))*step(.41,fract(r.y*32.));
    vec3 city=vec3(.031,.048,.08)*(1.+1.45*id)+win*vec3(.09,.118,.127)*(.26+id);
    city+=uNight*step(.91,fract(sin(floor(32.*r.y)+floor(v*4.))*258.6))*vec3(.68,.35,.09)*win;
    env=mix(city,env,sky);
    env=mix(env,vec3(.048,.034,.046),1.-smoothstep(-.23,.01,r.y));
    float spec=pow(max(dot(r,uSun),.0),87.);
    env+=vec3(1.,.58,.31)*spec*(1.-uNight)*1.78;
    float glass=GLASS;
    outgoingLight=outgoingLight*(1.-.63*glass)+env*(.061+.433*f+.247*glass);
    outgoingLight+=vec3(.184,.106,.099)*pow(1.-abs(r.y-.15)*.75,12.)*.38;
    #include <opaque_fragment>
  `.replace('GLASS', glass ? '1.0' : '0.0'),
      )
  }
  finishes.set(key, m)
  return m
}
function surface(parent, material, rows) {
  let p = [],
    n = rows[0].length,
    ind = []
  for (let row of rows) for (let v of row) p.push(...v)
  for (let r = 1; r < rows.length; r++)
    for (let i = 1; i < n; i++) {
      let a = r * n + i
      ind.push(a - n - 1, a - 1, a, a, a - n, a - n - 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setIndex(ind)
  geo.computeVertexNormals()
  const mesh = model(parent, geo, material, 0, 0, 0)
  mesh.userData.keep = mesh.userData.baked = true
  return mesh
}
const dark = '#0c101a',
  trim = '#252936',
  chrome = '#aab4bd'
const zAxles = [-1.419, 1.373]
function rimSet(root, s, z, r) {
  const wheel = group(root, s * 0.881, r, z),
    rim = group(wheel),
    offset = s * 0.142
  function ring(rad, thickness, material, x) {
    const a = model(rim, new T.TorusGeometry(rad, thickness, 8, 44), material, s * x, 0, 0)
    a.rotation.y = Math.PI / 2
  }
  function disc(rad, x, width, color) {
    cyl(rim, color, s * x, 0, 0, rad, width, rad, 32).rotation.z = PI / 2
  }
  disc(r - 0.012, 0, 0.219, '#15151c')
  for (let x of [-0.082, -0.025, 0.03, 0.084]) ring(r - 0.029, 0.028, '#13151b', x)
  ring(0.304, 0.053, '#141620', 0.087)
  disc(0.263, 0.113, 0.021, '#161a26')
  disc(0.216, 0.126, 0.02, '#545968')
  ring(0.259, 0.015, '#9d9486', 0.134)
  ring(0.236, 0.007, '#4b4a4d', 0.145)
  for (let j = 0; j < 10; j++) {
    let phi = (j * TAU) / 10
    const p = (angle, r) => [offset, Math.sin(angle) * r, Math.cos(angle) * r]
    rod(rim, '#a38c71', p(phi, 0.051), p(phi + 0.19, 0.249), 0.029, 0.014, 6)
    rod(rim, '#dec4a3', p(phi + 0.242, 0.131), p(phi + 0.19, 0.244), 0.012, 0.009, 5)
    for (let t = 0; t < 3; t++) discHole(phi + t * 0.18)
    function discHole(a) {
      oval(rim, trim, s * 0.138, Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0.005, 0.012, 0.012, 5)
    }
  }
  disc(0.072, 0.151, 0.03, trim)
  disc(0.045, 0.173, 0.011, '#c29a6f')
  for (let j = 0; j < 5; j++)
    oval(
      rim,
      chrome,
      offset + s * 0.028,
      0.059 * Math.cos((j * TAU) / 5),
      0.059 * Math.sin((j * TAU) / 5),
      0.01,
      0.01,
      0.01,
      5,
    )
  box(wheel, '#fe5634', s * 0.139, 0.0, -0.172, 0.019, 0.196, 0.055)
  bake(rim)
  return { wheel, rim, z }
}
export function grandTourer(root, frame, c, color, r) {
  const shell = group(frame),
    windows = group(frame),
    parts = group(shell)
  const coat = lacquer(color),
    glass = lacquer('#112236', true)
  const profile = [
    [-2.289, 0.704, 0.463],
    [-2.227, 0.877, 0.54],
    [-2.048, 0.945, 0.62],
    [-1.817, 0.987, 0.69],
    [-1.4, 0.992, 0.738],
    [-1.08, 0.977, 0.783],
    [-0.735, 0.963, 0.834],
    [-0.263, 0.953, 0.826],
    [0.384, 0.954, 0.813],
    [0.779, 0.98, 0.849],
    [1.08, 1.012, 0.899],
    [1.454, 1.036, 0.926],
    [1.803, 1.019, 0.898],
    [2.091, 0.965, 0.877],
    [2.208, 0.89, 0.891],
    [2.249, 0.813, 0.878],
  ]
  function at(z) {
    const i = Math.max(
      1,
      profile.findIndex((n) => n[0] >= z - 0.0001),
    )
    let a = profile[i - 1],
      b = profile[i],
      u = clamp((z - a[0]) / (b[0] - a[0]))
    return [mix(a[1], b[1], u), mix(a[2], b[2], u)]
  }
  let zs = profile.map((v) => v[0])
  for (let base of zAxles) for (let j = 0; j <= 26; j++) zs.push(base - 0.427 * Math.cos((PI * j) / 26))
  zs.sort((a, b) => a - b)
  const lines = []
  for (let z of zs) {
    const [w, y] = at(z),
      d = Math.min(...zAxles.map((v) => Math.abs(v - z)))
    const b =
      d <= 0.4271
        ? 0.363 + Math.sqrt(Math.max(0, 0.427 ** 2 - d * d))
        : 0.181 + 0.051 * clamp(Math.abs(z) - 1)
    const f = y + 0.026 + 0.093 * Math.exp(-d * d * 4.5),
      edge = Math.max(f - 0.137, b + 0.008),
      inset = d < 0.425 ? 0.017 : 0.058
    let row = [
      [w - inset, b, z],
      [w - 0.009, mix(b, edge, 0.33), z],
      [w - 0.013, edge, z],
      [w, f - 0.074, z],
      [w - 0.022, f - 0.023, z],
      [w - 0.069, f, z],
      [w - 0.133, f + 0.004, z],
      [w - 0.236, mix(y, f, 0.54), z],
      [w - 0.394, y + 0.019, z],
      [0.204, y + 0.006, z],
    ]
    lines.push([...row.map(([x, y, z]) => [-x, y, z]), [0, y + 0.011, z], ...row.reverse()])
  }
  surface(shell, coat, lines)
  for (let end of [lines[0], lines.at(-1)]) {
    const z = end[0][2]
    surface(shell, coat, [end, end.map(([x, y]) => [x * 0.99, 0.16, z * 0.993])])
  }
  box(parts, dark, 0, 0.203, 0, 1.48, 0.114, 4.03)
  for (let z of zAxles)
    for (let s of [-1, 1]) {
      let rows = []
      for (let j = 0; j <= 32; j++) {
        let a = (PI * j) / 32,
          u = z - 0.43 * Math.cos(a),
          y = 0.355 + 0.43 * Math.sin(a),
          x = at(u)[0]
        rows.push([
          [s * (x + 0.004), y, u],
          [s * 0.73, y - 0.01, u],
        ])
        if (j > 0) {
          let prev = rows[j - 1][0]
          rod(parts, trim, prev, rows[j][0], 0.016, 0.016, 6)
        }
      }
      surface(shell, lacquer(dark), rows)
    }
  // A single swept glass area connects the raked windshield to the rear hatch.
  const canopy = [
    [-1.144, 0.755, 0.767, 0.79],
    [-1.01, 0.727, 0.794, 0.887],
    [-0.489, 0.622, 0.812, 1.209],
    [-0.351, 0.608, 0.816, 1.261],
    [0.08, 0.602, 0.821, 1.303],
    [0.41, 0.616, 0.82, 1.278],
    [0.677, 0.64, 0.853, 1.186],
    [1.404, 0.75, 0.922, 0.939],
  ]
  const canopyRow = ([z, w, b, y]) => [
    [-0.862, b, z],
    [-w - 0.045, y - 0.03, z],
    [-w, y, z],
    [-w * 0.54, y + 0.039, z],
    [0, y + 0.053, z],
    [w * 0.54, y + 0.039, z],
    [w, y, z],
    [w + 0.045, y - 0.03, z],
    [0.862, b, z],
  ]
  surface(windows, glass, canopy.map(canopyRow))
  surface(
    windows,
    coat,
    canopy.slice(2, 7).map(([z, w, b, y]) => canopyRow([z, w + 0.003, b, y + 0.012]).slice(1, -1)),
  )
  const blinkers = []
  for (const s of [-1, 1]) {
    const pt = (x, y, z) => [s * x, y, z]
    const roof = canopy.map(([z, w, b, y]) => pt(w + 0.033, y - 0.012, z))
    for (let i = 1; i < roof.length; i++) rod(parts, color, roof[i - 1], roof[i], 0.031)
    rod(parts, trim, pt(0.856, 0.828, 0.478), roof[5], 0.035)
    rod(parts, color, pt(0.861, 0.855, 0.711), roof[6], 0.065)
    rod(parts, color, pt(0.837, 0.877, 1.09), roof[6], 0.11)
    rod(parts, trim, pt(0.87, 0.819, -0.931), pt(0.863, 0.839, 0.661), 0.017)
    rod(parts, dark, pt(0.842, 0.827, -0.58), pt(1, 0.854, -0.524), 0.035)
    oval(parts, color, 1.026 * s, 0.882, -0.511, 0.126, 0.058, 0.095, 14)
    oval(parts, trim, 1.027 * s, 0.879, -0.457, 0.111, 0.045, 0.053, 14)
    box(parts, trim, s * 0.958, 0.19, 0, 0.095, 0.091, 1.996)
    box(parts, trim, s * 0.95, 0.691, 0.399, 0.028, 0.039, 0.196, 0, 0, 0.04)
    rod(parts, dark, pt(0.953, 0.247, 0.515), pt(0.992, 0.694, 0.72), 0.014)
    rod(parts, dark, pt(0.958, 0.247, 0.512), pt(0.958, 0.278, -0.884), 0.018)
    for (let j = 0; j < 4; j++)
      box(
        parts,
        trim,
        s * (0.983 + 0.003 * j),
        0.649 - 0.061 * j,
        0.812 - j * 0.024,
        0.047,
        0.032,
        0.209,
        0,
        0,
        -0.28,
      )
    for (let j = 0; j < 3; j++)
      box(parts, dark, s * 0.54, 0.767 + 0.008 * j, -1.317 + j * 0.074, 0.251, 0.026, 0.038, 0, 0, -0.109)
    box(parts, dark, s * 0.657, 0.486, -2.269, 0.445, 0.135, 0.12, -s * 0.201, 0, -0.28)
    for (let i = 0; i < 2; i++)
      box(parts, glow('#f3fdff'), s * 0.655, 0.476 + i * 0.049, -2.329, 0.346, 0.019, 0.041, -s * 0.2)
    box(parts, dark, s * 0.677, 0.277, -2.256, 0.434, 0.19, 0.108, -s * 0.17)
    // Rear aero supports and a curved two-tone lip.
    rod(parts, trim, pt(0.562, 0.826, 1.982), pt(0.584, 1.018, 2.062), 0.033, 0.026)
    box(parts, dark, s * 0.917, 1.019, 2.044, 0.035, 0.095, 0.274, 0, 0, 0.143)
    const pipe = (col, rad, d, z) =>
      (cyl(parts, col, s * 0.711, 0.272, z, rad, d, rad, 24).rotation.x = PI / 2)
    pipe('#87899b', 0.089, 0.17, 2.23)
    pipe('#181721', 0.068, 0.025, 2.316)
    blinkers.push(box(frame, glow('#ffae27'), s * 0.753, 0.54, 2.273, 0.236, 0.034, 0.016))
  }
  box(parts, dark, 0, 0.205, -2.257, 1.741, 0.066, 0.121)
  box(parts, dark, 0, 0.322, -2.298, 0.81, 0.197, 0.063)
  box(parts, dark, 0, 0.301, 2.208, 1.761, 0.27, 0.129)
  for (let j = -3; j <= 3; j++)
    box(parts, '#252b33', j * 0.154, 0.195, 2.237, 0.033, 0.115, 0.235, 0, 0, 0.12)
  box(parts, dark, 0, 0.687, 2.238, 1.765, 0.208, 0.059)
  box(parts, '#490c1f', 0, 0.721, 2.265, 1.696, 0.093, 0.02)
  box(parts, '#171924', 0, 1.038, 2.062, 1.806, 0.034, 0.218, 0, 0, 0.076)
  box(parts, color, 0, 1.048, 2.174, 1.795, 0.016, 0.019)
  label(parts, 'K E S T R E L', 0, 0.641, 2.274, 0.435, 0.063, '#ded7c6', null)
  label(parts, 'SB  •  1300', 0, 0.442, 2.287, 0.458, 0.139, '#212138', '#f6c275')
  const tail = new T.MeshBasicMaterial({ color: '#ff2247' })
  box(frame, tail, 0, 0.742, 2.278, 1.712, 0.018, 0.011)
  for (let s of [-1, 1])
    for (let i = 0; i < 5; i++)
      box(frame, tail, s * (0.488 + i * 0.077), 0.708, 2.278, 0.049, 0.063, 0.014, 0, -s * 0.477)
  const wheels = []
  for (let z of zAxles) for (let s of [-1, 1]) wheels.push(rimSet(root, s, z, r))
  bake(parts)
  return { shell, windows, blinkers, wheels, tail }
}

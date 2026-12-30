import {
  T,
  box,
  group,
  cyl,
  rod,
  oval,
  skin,
  glow,
  mat,
  blob,
  label,
  bake,
  model,
  polygon,
  tex,
  dispose,
} from './art.js'
import { PI, TAU, paint, clothes, clamp } from './core.js'
const mirrorGlass = new T.ShaderMaterial({
  vertexShader: `
 varying vec3 ref;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  ref=reflect(normalize(p.xyz-cameraPosition),normalize(mat3(modelMatrix)*normal));
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
  fragmentShader: `
 varying vec3 ref;
 void main(){
  vec3 r=normalize(ref);
  float f=smoothstep(-.14,.78,r.y);
  vec3 c=mix(vec3(.055,.064,.123),vec3(.205,.295,.419),f);
  c+=vec3(.17,.118,.112)*pow(max(0.,1.-abs(r.y-.28)),5.);
  c+=vec3(.047,.058,.063)*smoothstep(.64,.66,sin(r.x*18.+r.y*23.));
  gl_FragColor=vec4(c,1.);
 }`,
})
const trim = '#171b29',
  sole = '#faf6e8',
  glass = '#233b51'
export function person(parent, id = 0, color = 0, extra = false) {
  const root = group(parent),
    body = group(root),
    female = id % 2 === 0,
    hood = clothes[color],
    hair = female ? '#381c28' : '#241c25',
    flesh = ['#c88155', '#a8684a', '#db916b', '#7c4537'][id % 4]
  const waist = group(body, 0, 0.89, 0),
    torso = group(waist),
    head = group(waist, 0, 0.61, -0.008)
  const cloth = female ? '#24273c' : '#26344a',
    accent = female ? '#f2e6d0' : '#222d42'
  skin(torso, cloth, [
    [-0.11, 0.151, 0.103, 0.013],
    [-0.03, 0.179, 0.129, 0.012],
    [0.083, 0.15, 0.108],
    [0.11, 0.147, 0.1],
  ])
  skin(torso, hood, [
    [0.058, 0.162, 0.127],
    [0.09, 0.181, 0.139],
    [0.24, 0.176, 0.129],
    [0.37, 0.206, 0.141, -0.009],
    [0.46, 0.224, 0.118],
    [0.5, 0.178, 0.101],
    [0.53, 0.09, 0.086],
  ])
  cyl(torso, accent, 0, 0.083, 0, 0.175, 0.044, 0.175, 14).scale.z = 0.133
  cyl(torso, hood, 0, 0.083, 0, 0.178, 0.016, 0.178, 14).scale.z = 0.136
  rod(torso, flesh, [0, 0.49, 0], [0, 0.63, 0], 0.066)
  oval(torso, accent, 0, 0.51, 0.012, 0.122, 0.046, 0.101)
  box(torso, '#f5d6a3', 0, 0.28, -0.137, 0.014, 0.34, 0.014)
  if (!extra) {
    box(torso, trim, 0.099, 0.128, -0.106, 0.127, 0.092, 0.068, -0.45)
    box(torso, '#dfae55', 0.095, 0.144, -0.145, 0.035, 0.016, 0.015)
    for (let j = 0; j < 3; j++)
      box(torso, accent, 0, 0.165 + j * 0.032, 0.14, 0.22 - 0.032 * j, 0.011, 0.007)
    oval(torso, '#fc8952', 0, 0.316, 0.127, 0.113, 0.104, 0.011, 18)
    label(torso, female ? 'KZ' : '87', 0, 0.315, 0.143, 0.234, 0.144, '#fff9dd', null, 0, 'italic 900')
    label(torso, 'SAGARA', 0, 0.444, 0.119, 0.206, 0.057, '#fff9dd', null)
    box(torso, '#ffd952', 0.109, 0.404, -0.126, 0.062, 0.057, 0.015)
  }
  skin(head, flesh, [
    [0, 0.053, 0.06, -0.039],
    [0.043, 0.087, 0.096, -0.022],
    [0.118, 0.109, 0.106, -0.018],
    [0.193, 0.106, 0.111, -0.007],
    [0.239, 0.069, 0.083],
  ])
  oval(head, hair, 0, 0.201, 0.019, 0.122, 0.105, 0.128)
  oval(head, hair, 0, 0.148, 0.078, 0.114, 0.109, 0.075)
  for (let s of [-1, 1]) {
    oval(head, flesh, s * 0.108, 0.103, 0.006, 0.016, 0.032, 0.019)
    oval(head, hair, s * 0.099, 0.158, 0.008, 0.021, 0.064, 0.065)
    box(head, trim, s * 0.044, 0.114, -0.118, 0.031, 0.009, 0.008, s * -0.22)
    box(head, hair, s * 0.044, 0.14, -0.117, 0.047, 0.009, 0.008, s * -0.21, s * 0.09)
    if (!extra) oval(head, '#ffd877', s * 0.119, 0.081, 0.008, 0.008, 0.014, 0.009)
  }
  oval(head, flesh, 0, 0.091, -0.126, 0.017, 0.025, 0.016)
  box(head, '#783734', 0, 0.048, -0.113, 0.046, 0.006, 0.005)
  let pony = group(waist, 0, 0.845, 0.118)
  if (female) {
    oval(pony, hair, 0, 0.023, 0.017, 0.079, 0.077, 0.075)
    rod(pony, '#fbad42', [0, 0.014, 0.014], [0, 0.031, 0.061], 0.061)
    skin(pony, hair, [
      [-0.323, 0.025, 0.03, 0.158, 0.043],
      [-0.27, 0.068, 0.051, 0.131, 0.028],
      [-0.13, 0.086, 0.065, 0.112],
      [-0.024, 0.071, 0.078, 0.089],
      [0.04, 0.051, 0.056, 0.055],
    ])
    for (let s of [-1, 1])
      rod(head, hair, [s * 0.089, 0.205, -0.06], [s * 0.101, 0.025, -0.055], 0.031, 0.008)
  } else {
    for (let j = 0; j < 9; j++)
      oval(
        head,
        hair,
        Math.sin(j * 0.7) * 0.078,
        0.245 + Math.sin(j) * 0.012,
        Math.cos(j * 0.7) * 0.086,
        0.047,
        0.057,
        0.057,
        7,
      )
    if (!extra) {
      rod(head, trim, [-0.14, 0.12, 0], [-0.103, 0.23, 0], 0.019)
      for (let s of [-1, 1]) oval(head, '#1d3441', s * 0.123, 0.098, 0, 0.033, 0.052, 0.048)
    }
  }
  bake(head)
  bake(pony)
  bake(torso)
  const limbs = []
  for (let s of [-1, 1]) {
    let upper = group(waist, s * 0.094, -0.012, 0.006),
      lower = group(upper, 0, -0.409, -0.012)
    skin(lower, cloth, [
      [-0.374, 0.05, 0.048, 0.014],
      [-0.322, 0.059, 0.064, 0.01],
      [-0.16, 0.069, 0.083, 0.013],
      [-0.028, 0.066, 0.079],
      [0.043, 0.067, 0.064],
    ])
    cyl(lower, accent, 0, -0.319, 0.012, 0.061, 0.032)
    oval(lower, sole, 0, -0.395, -0.033, 0.071, 0.071, 0.139)
    box(lower, sole, 0, -0.438, -0.035, 0.136, 0.028, 0.252)
    box(lower, hood, 0, -0.415, 0.067, 0.142, 0.034, 0.054)
    box(lower, hood, 0, -0.402, -0.057, 0.143, 0.021, 0.043, 0, -s * 0.1, -0.31)
    skin(upper, cloth, [
      [-0.451, 0.059, 0.072, -0.013],
      [-0.35, 0.074, 0.083, -0.009],
      [-0.14, 0.093, 0.108],
      [0.014, 0.087, 0.103],
      [0.055, 0.072, 0.083],
    ])
    if (!extra) {
      box(upper, '#41485c', s * 0.079, -0.201, 0.015, 0.035, 0.134, 0.134)
      box(upper, cloth, s * 0.089, -0.161, 0.01, 0.033, 0.036, 0.138)
    }
    let arm = group(waist, s * 0.212, 0.426, 0),
      fore = group(arm, s * 0.015, -0.272, 0.018)
    arm.rotation.z = s * 0.09
    oval(arm, accent, 0, -0.025, 0, 0.083, 0.1, 0.095)
    rod(arm, accent, [0, -0.026, 0], [s * 0.015, -0.281, 0.018], 0.082, 0.063)
    for (let j = 0; j < 2; j++)
      cyl(arm, hood, s * 0.006, -0.108 - j * 0.036, 0.007, 0.079 - 0.004 * j, 0.017)
    rod(fore, accent, [0, 0.01, 0], [0, -0.227, -0.024], 0.07, 0.052)
    cyl(fore, hood, 0, -0.222, -0.024, 0.055, 0.046)
    oval(fore, flesh, 0, -0.295, -0.039, 0.041, 0.077, 0.051)
    if (!extra) {
      oval(fore, flesh, -s * 0.025, -0.289, -0.078, 0.024, 0.041, 0.022)
      cyl(fore, trim, 0, -0.252, -0.029, 0.047, 0.02)
    }
    for (let o of [lower, upper, fore, arm]) bake(o)
    limbs.push({ s, upper, lower, arm, fore })
  }
  let phone = group(limbs[1].fore, 0, -0.313, -0.072)
  box(phone, '#121826', 0, 0, 0, 0.086, 0.016, 0.17)
  box(phone, glow('#92eff7'), 0, -0.01, 0, 0.077, 0.007, 0.149)
  phone.visible = false
  let shade = blob(root, 0, 0, 0.96, 0.63)
  if (!female) body.scale.set(1.1, 1.061, 1.06)
  function pose(t, spd, jump = false, crouch = false, holding = false, swim = false, sit = false) {
    const run = clamp(spd / 5),
      phase = t,
      step = Math.sin(phase) * run
    waist.position.y = 0.89 + 0.048 * Math.abs(step) - 0.218 * crouch - 0.32 * sit + 0.006 * Math.sin(phase)
    waist.rotation.x = -0.07 * run - 0.19 * crouch - 0.11 * jump - (swim ? 1.16 : 0)
    torso.rotation.y = -step * 0.175
    head.rotation.y = holding ? -0.23 : 0.1 * Math.cos(t * 0.33)
    head.rotation.x = holding ? -0.41 : 0.03 * Math.cos(t)
    pony.rotation.x = 0.14 + run * (0.39 + 0.12 * Math.sin(t * 2))
    pony.rotation.z = step * 0.17
    phone.visible = !!holding
    for (let { s, upper, lower, arm, fore } of limbs) {
      upper.rotation.z = s * 0.051
      upper.rotation.x =
        step * 0.88 * s + 0.6 * crouch + (jump ? (s > 0 ? 0.95 : 0.2) : 0) + (sit ? 1.46 : 0)
      lower.rotation.x =
        -0.085 -
        run * (0.34 + 0.61 * Math.max(0, -s * Math.cos(phase))) -
        1.1 * crouch -
        0.74 * jump -
        (sit ? 1.43 : 0)
      arm.rotation.x = swim ? t + s * 1.6 : holding && s > 0 ? 0.54 : jump ? -1.22 : -step * s * 0.77 - 0.08
      fore.rotation.x = holding && s > 0 ? 1.52 + 0.045 * Math.sin(t * 3) : 0.21 + 0.76 * run
      arm.rotation.z = s * (jump ? 0.89 : 0.093)
      fore.rotation.z = holding && s > 0 ? -0.44 : 0
    }
    shade.visible = !swim
  }
  pose(0, 0)
  return { root, body, pose, shade }
}
function loft(p, c, rows) {
  // Cross sections [z, width, lower edge, upper edge, top width]
  let points = rows.map(([z, w, b, t, r = w * 0.88]) => [
    [-w, b, z],
    [w, b, z],
    [w, t - 0.066, z],
    [r, t, z],
    [-r, t, z],
    [-w, t - 0.066, z],
  ])
  let tri = []
  for (let i = 1; i < points.length; i++)
    for (let j = 0; j < 6; j++) {
      let a = points[i - 1],
        b = points[i],
        k = (j + 1) % 6
      tri.push(a[j], a[k], b[k], a[j], b[k], b[j])
    }
  for (let k = 1; k < 5; k++)
    tri.push(
      points[0][0],
      points[0][k + 1],
      points[0][k],
      points.at(-1)[0],
      points.at(-1)[k],
      points.at(-1)[k + 1],
    )
  return polygon(p, c, tri)
}
export function carMesh(p, c, simple = false) {
  const root = group(p),
    frame = group(root),
    rigid = group(frame)
  const sport = c.type === 0,
    suv = c.type === 2,
    cop = c.type === 3,
    color = cop ? '#eaf1f7' : paint[c.paint],
    h = sport ? 0.8 : suv ? 1.12 : 0.95,
    roof = sport ? 1.28 : suv ? 1.8 : 1.49
  const dark = '#141925',
    r = suv ? 0.419 : 0.36
  box(rigid, dark, 0, 0.275, 0, 1.86, 0.22, 4.23)
  let shell = group(frame)
  loft(shell, color, [
    [-2.29, 0.814, 0.24, h - 0.213],
    [-2.13, 0.951, 0.196, h - 0.12],
    [-1.47, 0.985, 0.219, h - 0.046],
    [-0.76, 0.928, 0.222, h],
    [0.38, 0.936, 0.217, h + 0.018],
    [1.33, 1, 0.218, h + 0.057],
    [2.09, 0.964, 0.236, h + 0.072],
    [2.228, 0.884, 0.272, h - 0.008],
  ])
  loft(rigid, dark, [
    [-2.316, 0.845, 0.127, 0.239],
    [-2.06, 0.97, 0.124, 0.24],
    [1.99, 0.959, 0.14, 0.26],
    [2.237, 0.903, 0.187, 0.315],
  ])
  let zf = sport ? -0.455 : -0.583,
    zr = suv ? 1.45 : sport ? 0.655 : 0.836,
    zb = suv ? 1.89 : 1.588
  let windows = group(frame)
  let windowMat = mirrorGlass
  loft(windows, windowMat, [
    [-1.233, 0.823, h - 0.048, h + 0.023],
    [zf, 0.771, h - 0.03, roof - 0.017, 0.68],
    [zr, 0.779, h - 0.03, roof - 0.02, 0.685],
    [zb, 0.873, h - 0.006, h + 0.068],
  ])
  loft(rigid, color, [
    [zf - 0.026, 0.711, roof - 0.061, roof + 0.021],
    [0.067, 0.747, roof - 0.033, roof + 0.062],
    [zr + 0.095, 0.749, roof - 0.046, roof + 0.032],
  ])
  for (let s of [-1, 1]) {
    rod(rigid, color, [s * 0.828, h, -1.233], [s * 0.7, roof - 0.008, zf], 0.044)
    rod(rigid, color, [s * 0.838, h + 0.04, zb], [s * 0.715, roof, zr], 0.099, 0.063)
    box(rigid, dark, s * 0.78, (roof + h) * 0.5, 0.437, 0.065, roof - h, 0.084, 0, s * 0.126)
    box(rigid, dark, s * 0.892, h, -0.564, 0.284, 0.043, 0.076)
    oval(rigid, color, s * 1.018, h + 0.073, -0.579, 0.133, 0.069, 0.102, 8)
    box(rigid, dark, s * 0.942, h - 0.103, 0.474, 0.022, 0.032, 0.177)
    box(rigid, cop ? '#245194' : dark, s * 0.943, cop ? 0.621 : 0.236, 0, 0.022, cop ? 0.247 : 0.088, 1.995)
    box(rigid, dark, s * 0.659, h - 0.22, -2.238, 0.479, 0.148, 0.091, -s * 0.17)
    box(rigid, glow('#fff3c2'), s * 0.654, h - 0.201, -2.286, 0.393, 0.056, 0.077, -s * 0.17)
    box(rigid, dark, s * 0.768, 0.348, 2.215, 0.293, 0.186, 0.069)
    cyl(rigid, '#9fa9b8', s * 0.734, 0.256, 2.236, 0.081, 0.168).rotation.x = PI / 2
    cyl(rigid, dark, s * 0.734, 0.256, 2.323, 0.059, 0.011).rotation.x = PI / 2
    if (sport) {
      box(rigid, dark, s * 0.624, h + 0.079, 1.961, 0.075, 0.173, 0.126)
      box(rigid, dark, s * 0.922, h + 0.153, 1.974, 0.037, 0.142, 0.346, 0, 0, 0.11)
    }
  }
  if (sport) box(rigid, dark, 0, h + 0.167, 1.966, 1.84, 0.045, 0.243, 0, 0, 0.107)
  box(rigid, dark, 0, h - 0.138, 2.229, 1.755, 0.219, 0.035)
  box(rigid, dark, 0, 0.35, -2.287, 0.772, 0.202, 0.045)
  if (!simple) {
    label(rigid, 'SB  •  ' + String(1300 + c.id), 0, 0.41, 2.27, 0.472, 0.142, '#27303b', '#ffdc83')
    label(
      rigid,
      sport ? 'K E S T R E L' : suv ? 'B A T U' : 'L U M A',
      0,
      h - 0.121,
      2.267,
      0.431,
      0.089,
      '#fff',
      null,
    )
    for (let i = -2; i < 3; i++) box(rigid, '#384253', i * 0.137, 0.219, 2.235, 0.036, 0.122, 0.16)
  }
  let lights = group(frame),
    tail = new T.MeshBasicMaterial({ color: '#fe3c38' })
  for (let s of [-1, 1]) {
    box(lights, tail, s * 0.608, h - 0.118, 2.258, 0.49, 0.055, 0.027)
    box(lights, tail, s * 0.817, h - 0.149, 2.259, 0.068, 0.104, 0.026)
  }
  let blinkers = [-1, 1].map((s) =>
    box(lights, glow('#ffac27'), s * 0.822, h - 0.205, 2.266, 0.13, 0.042, 0.031),
  )
  let bar = []
  if (cop) {
    box(rigid, dark, 0, roof + 0.085, 0.026, 1.21, 0.057, 0.36)
    for (let s of [-1, 1])
      bar.push(box(lights, new T.MeshBasicMaterial(), s * 0.279, roof + 0.163, 0.02, 0.523, 0.112, 0.284))
  }
  const wheels = []
  for (let s of [-1, 1])
    for (let z of [-1.43, 1.405]) {
      let wheel = group(root, s * 0.901, r, z),
        rim = group(wheel)
      const disc = (col, rx, w, x) => (cyl(rim, col, s * x, 0, 0, rx, w, rx, 16).rotation.z = PI / 2)
      disc('#121420', r, 0.236, 0)
      disc('#768099', r * 0.68, 0.018, 0.121)
      disc(dark, r * 0.58, 0.021, 0.127)
      disc('#ffbb65', r * 0.177, 0.026, 0.145)
      if (!simple)
        for (let i = 0; i < 6; i++)
          box(rim, '#c7c7c9', s * 0.146, 0, 0, 0.018, 0.052, r * 1.22, 0, 0, (i * PI) / 6)
      bake(rim)
      wheels.push({ wheel, rim, z })
    }
  bake(rigid)
  bake(shell)
  let bars = []
  let inside = group(frame),
    steering = group(inside, -0.398, h + 0.041, -0.726)
  if (!simple) {
    loft(inside, color, [
      [-2.29, 0.814, 0.24, h - 0.213],
      [-2.13, 0.951, 0.196, h - 0.12],
      [-1.47, 0.985, 0.219, h - 0.046],
      [-1.226, 0.949, 0.222, h],
    ])
    box(inside, trim, 0, h - 0.263, -0.447, 1.78, 0.292, 0.736)
    box(inside, trim, 0, h - 0.143, -1.047, 1.786, 0.342, 0.54)
    box(inside, '#363648', 0, h + 0.018, -1.06, 1.758, 0.033, 0.53)
    box(inside, '#6b6774', 0, h + 0.037, -0.93, 1.719, 0.014, 0.016)
    for (let s of [-1, 1])
      for (let i = 0; i < 6; i++)
        box(inside, trim, s * 0.628, h + 0.039, -0.812 + i * 0.021, 0.197, 0.012, 0.012)
    box(inside, '#434a61', 0, h - 0.098, -0.769, 1.742, 0.038, 0.018)
    box(inside, trim, 0, h + 0.071, -0.744, 0.287, 0.17, 0.061)
    label(inside, 'SAGARA', 0, h + 0.073, -0.711, 0.244, 0.106, '#8bfff1', '#103c51')
    box(inside, trim, -0.391, h + 0.064, -0.837, 0.459, 0.146, 0.132)
    for (let i = 0; i < 13; i++) {
      box(inside, '#34384a', -0.561 + i * 0.028, h + 0.083, -0.768, 0.017, 0.032, 0.007)
      bars.push(
        box(
          inside,
          glow(i > 9 ? '#ff9873' : '#5ddccc'),
          -0.561 + i * 0.028,
          h + 0.083,
          -0.763,
          0.017,
          0.032,
          0.007,
        ),
      )
    }
    model(steering, new T.TorusGeometry(0.154, 0.019, 8, 32), trim, 0, 0, 0)
    box(steering, trim, 0, 0, 0, 0.288, 0.034, 0.019)
    box(steering, trim, 0, -0.072, 0, 0.038, 0.144, 0.029)
    box(steering, '#393b4f', 0, 0, 0.013, 0.105, 0.067, 0.026)
    label(steering, 'KZ', 0, 0, 0.027, 0.056, 0.027, '#ffb37d', null, 0, 'italic bold')
    for (let x of [-0.106, 0.106]) box(steering, '#737783', x, 0, 0.012, 0.05, 0.016, 0.012)
    for (let s of [-1, 1]) {
      box(inside, trim, s * 0.868, h - 0.23, 0.09, 0.127, 0.507, 1.559)
      box(inside, trim, s * 0.399, h - 0.066, 0.468, 0.557, 0.709, 0.178)
      box(inside, trim, s * 0.399, h + 0.277, 0.457, 0.302, 0.211, 0.136)
    }
  }
  inside.visible = false
  let shade = blob(root, 0, 0, 3.56, 6.43, 0.029)
  function setPose(t, steer = 0, brake = false, pov = false) {
    root.position.set(c.x, 0.038, c.z)
    root.rotation.y = -c.a
    windows.visible = !pov
    shell.visible = !pov
    inside.visible = pov
    if (pov) bars.forEach((b, i) => (b.visible = i <= (Math.abs(c.speed) % 9) * 1.19 + 1))
    steering.rotation.z = -steer * 1.6
    tail.color.set(brake ? '#ffb192' : '#ff273e')
    blinkers.forEach((b, j) => (b.visible = c.blink === j * 2 - 1 && t % 0.8 < 0.4))
    bar.forEach((b, j) =>
      b.material.color.set(t % 0.44 < 0.22 !== !!j ? (j ? '#239dff' : '#ff2042') : '#354a65'),
    )
    frame.rotation.z = -steer * 0.051 * clamp(Math.abs(c.speed) / 12)
    frame.rotation.x = brake ? -0.017 : 0.005 * Math.sin(t * 9) * clamp(c.speed / 13)
    for (let { wheel, rim, z } of wheels) {
      if (z < 0) wheel.rotation.y = -steer * 0.36
      rim.rotation.x = -(c.travel || 0) / r
    }
  }
  setPose(0)
  return { root, setPose, h, roof, shade }
}

// A compact open launch. Coordinates share the car frame, with the bow at -Z.
export function launchMesh(parent, c) {
  const root = group(parent),
    frame = group(root),
    hull = group(frame),
    color = paint[c.paint]
  loft(hull, '#e1e7e9', [
    [-3.53, 0.014, 0.41, 0.54],
    [-2.1, 0.992, -0.36, 0.62],
    [-0.9, 1.28, -0.497, 0.589],
    [2.83, 1.23, -0.4, 0.506],
  ])
  loft(hull, color, [
    [-3.57, 0.048, 0.29, 0.46],
    [-2.11, 1.022, 0.26, 0.42],
    [-0.9, 1.305, 0.21, 0.39],
    [2.85, 1.27, 0.19, 0.377],
  ])
  box(hull, '#ae7c56', 0, 0.58, 0.49, 2.27, 0.097, 4.34)
  for (let j = -6; j <= 6; j++) box(hull, '#744337', j * 0.167, 0.634, 0.49, 0.012, 0.015, 4.29)
  for (let s of [-1, 1]) {
    box(hull, '#c3c7d3', s * 1.12, 0.693, 0.804, 0.198, 0.349, 3.98)
    box(hull, '#ecdfce', s * 0.559, 0.89, 0.46, 0.692, 0.39, 0.819)
    box(hull, '#e6d9be', s * 0.559, 1.18, 0.866, 0.701, 0.794, 0.15)
    box(hull, color, s * 0.559, 1.385, 0.774, 0.684, 0.146, 0.047)
    rod(hull, '#546376', [s * 1.09, 0.82, -0.515], [s * 0.973, 1.377, -0.365], 0.043)
    rod(hull, '#deeaf3', [s * 1.11, 0.74, -0.981], [s * 0.25, 0.791, -3.18], 0.045)
  }
  box(hull, trim, 0, 1.029, -0.598, 2.14, 0.6, 0.54)
  box(hull, '#1983a1', 0, 1.205, -0.303, 0.579, 0.18, 0.036)
  box(hull, '#1b2331', 0, 0.192, 3.14, 0.521, 1.36, 0.67)
  box(hull, color, 0, 0.62, 3.14, 0.56, 0.378, 0.709)
  label(hull, 'ARUS', 0, 0.619, 3.51, 0.491, 0.193, 'white', null)
  let wheel = model(frame, new T.TorusGeometry(0.159, 0.024, 6, 18), trim, -0.423, 1.156, -0.177)
  box(hull, trim, -0.423, 1.155, -0.184, 0.319, 0.031, 0.044)
  let shield = box(
    frame,
    new T.MeshStandardMaterial({ color: '#71b3c9', transparent: true, opacity: 0.37 }),
    0,
    1.24,
    -0.441,
    1.954,
    0.45,
    0.033,
    0,
    0,
    0.279,
  )
  const wake = group(frame)
  for (let s of [-1, 1])
    for (let j = 0; j < 13; j++)
      oval(
        wake,
        glow('#c5ffff'),
        s * (0.83 + j * 0.12),
        -0.144,
        2.24 + j * 0.27,
        0.128 + (j % 3) * 0.081,
        0.066,
        0.414,
        6,
      )
  bake(hull)
  bake(wake)
  let m = null
  return {
    root,
    h: 1.32,
    setPose(t, steer = 0, brake = false, pov = false) {
      root.position.set(c.x, -0.066 + Math.sin(1.71 * t) * 0.072, c.z)
      root.rotation.y = -c.a
      frame.rotation.z = 0.018 * Math.sin(t * 1.79) - steer * 0.084
      frame.rotation.x = 0.021 * Math.sin(t * 0.88) + Math.abs(c.speed) * 0.001
      wheel.rotation.z = -steer * 0.63
      if (c.pilot != null && m?.id !== c.pilot) {
        if (m) dispose(m.root)
        m = person(frame, c.pilot, c.pilot === 0 ? 0 : 3, true)
        m.id = c.pilot
        m.root.position.set(-0.54, 0.462, 0.377)
        m.pose(1, 0, false, false, false, false, true)
      }
      if (m) m.root.visible = !pov && c.pilot != null
      wake.visible = Math.abs(c.speed) > 2
      wake.position.y = 0.057 * Math.cos(t * 8)
      wake.scale.z = 1 + 0.066 * Math.cos(t * 11)
    },
  }
}

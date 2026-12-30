import {
  Car,
  Smartphone,
  Users,
  Map,
  Pause,
  Camera,
  Sun,
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudFog,
  Moon,
  Shield,
  Heart,
  Star,
  Gamepad2,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
  Footprints,
  Phone,
  ChevronLeft,
  House,
  X,
  Save,
  Play,
  Settings,
  Volume2,
  MapPin,
  BriefcaseBusiness,
  Compass,
  MessageCircle,
  Banknote,
  Radio,
  Clock,
  ShoppingBag,
  Shirt,
  NotebookPen,
  Newspaper,
  Contact,
  Images,
  Route,
  CloudSun,
  Square,
  RotateCcw,
  Repeat2,
  Check,
  Send,
  Menu,
  Sunset,
  Navigation,
  Music,
  Backpack,
  CarTaxiFront,
  LayoutGrid,
  Wrench,
  Hand,
  Signal,
  TriangleAlert,
  ChevronsUp,
  RefreshCw,
  ArrowLeftRight,
  Plus,
  Minus,
  Bike,
  ArrowUpFromLine,
  Flag,
  Package,
  LocateFixed,
  Ellipsis,
  Expand,
  BookOpen,
  VolumeX,
} from 'lucide'
const icons = {
  car: Car,
  phone: Smartphone,
  swap: Users,
  map: Map,
  pause: Pause,
  camera: Camera,
  sun: Sun,
  cloud: Cloud,
  rain: CloudDrizzle,
  storm: CloudLightning,
  fog: CloudFog,
  moon: Moon,
  armor: Shield,
  heart: Heart,
  star: Star,
  game: Gamepad2,
  up: ArrowUp,
  down: ArrowDown,
  back: ChevronLeft,
  step: Footprints,
  calls: Phone,
  home: House,
  close: X,
  save: Save,
  play: Play,
  options: Settings,
  volume: Volume2,
  pin: MapPin,
  work: BriefcaseBusiness,
  compass: Compass,
  messages: MessageCircle,
  bank: Banknote,
  radio: Radio,
  clock: Clock,
  market: ShoppingBag,
  wardrobe: Shirt,
  notes: NotebookPen,
  news: Newspaper,
  contacts: Contact,
  gallery: Images,
  route: Route,
  weather: CloudSun,
  stop: Square,
  reset: RotateCcw,
  flip: Repeat2,
  ok: Check,
  send: Send,
  menu: Menu,
  sunset: Sunset,
  nav: Navigation,
  music: Music,
  bag: Backpack,
  taxi: CarTaxiFront,
  apps: LayoutGrid,
  garage: Wrench,
  hand: Hand,
  signal: Signal,
  alert: TriangleAlert,
  boost: ChevronsUp,
  turn: RefreshCw,
  transfer: ArrowLeftRight,
  plus: Plus,
  minus: Minus,
  jump: ArrowUpFromLine,
  flag: Flag,
  package: Package,
  locate: LocateFixed,
  more: Ellipsis,
  full: Expand,
  help: BookOpen,
  mute: VolumeX,
}
const svgs = {}
export function icon(id, n = 21, fill = false) {
  let k = [id, n, fill].join()
  if (!svgs[k]) {
    let data = icons[id] || icons.apps
    svgs[k] =
      '<svg width="' +
      n +
      '" height="' +
      n +
      '" viewBox="0 0 24 24" fill="' +
      (fill ? 'currentColor' : 'none') +
      '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      data[2]
        .map(
          ([type, attrs]) =>
            '<' +
            type +
            ' ' +
            Object.entries(attrs)
              .map(([a, v]) => a + '="' + v + '"')
              .join(' ') +
            '/>',
        )
        .join('') +
      '</svg>'
  }
  return svgs[k]
}
export const el = (id) => document.getElementById(id)
export const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const put = (id, v) => {
  let a = el(id)
  if (a._v !== v) {
    a._v = v
    a.innerHTML = v
  }
}
export const money = (n) => '$' + Math.floor(n).toLocaleString('en-US')
export const btn = (key, label, svg = '', cls = 'btn') =>
  '<button class="' + cls + '" data-do="' + key + '">' + (svg ? icon(svg) : '') + label + '</button>'
export const line = (key, label, svg = '', tail = '') =>
  btn(key, '<span>' + label + '</span>' + tail, svg, 'line')
export const row = (...a) => '<div class="row">' + a.join('') + '</div>'
export const hint = (t) => '<p class="hint">' + t + '</p>'
export const field = (id, ph, val = '', kind = 'text') =>
  '<input autocomplete="off" id="' +
  id +
  '" type="' +
  kind +
  '" value="' +
  esc(val) +
  '" maxlength="180" placeholder="' +
  ph +
  '">'
export const skyIcon = (s) =>
  s.climate
    ? ['sun', 'cloud', 'rain', 'storm', 'fog'][s.climate]
    : s.time < 360 || s.time >= 1140
      ? 'moon'
      : 'sun'

import * as THREE from 'three'
import { WebGLPathTracer, GradientEquirectTexture } from 'three-gpu-pathtracer'
const q = new URLSearchParams(location.search),
    what = q.get('m'),
    samples = +(q.get('s') ?? 150)
const V = THREE,
    scene = new V.Scene()
const std = (o) => new V.MeshPhysicalMaterial({ roughness: 0.5, ...o })
function grain(base, dark, w = 1024, h = 256) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const g = c.getContext('2d')
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 260; i++) {
        g.strokeStyle = dark
        g.globalAlpha = 0.05 + rnd() * 0.18
        g.lineWidth = 0.5 + rnd() * 2.2
        const y = rnd() * h,
            a = rnd() * 9,
            b = rnd() * 4,
            p = rnd() * 6
        g.beginPath()
        for (let x = 0; x <= w; x += 16) {
            const t = (x / w) * Math.PI * 2
            g.lineTo(x, y + a * Math.sin(t + p) + b * Math.sin(3 * t + 2 * p))
        }
        g.stroke()
    }
    const t = new V.CanvasTexture(c)
    t.colorSpace = V.SRGBColorSpace
    t.wrapS = t.wrapT = V.RepeatWrapping
    return t
}
const add = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], to = scene) => {
    const m = new V.Mesh(geo, mat)
    m.position.set(...p)
    m.rotation.set(...r)
    to.add(m)
    return m
}
const area = (w, h, i, p, look, col = '#ffffff') => {
    const l = new V.RectAreaLight(col, i, w, h)
    l.position.set(...p)
    l.lookAt(...look)
    scene.add(l)
}
const env = new GradientEquirectTexture()
env.topColor.set('#ffffff')
env.bottomColor.set('#b9b6b0')
env.update()
scene.environment = env
scene.environmentIntensity = 0.75
let cam,
    W = 800,
    H = 304
const lampGlow = (i) =>
    new V.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffd58a', emissiveIntensity: i })
if (what === 'fan') {
    const wood = std({
        map: grain('#54372a', '#1d0f09'),
        roughness: 0.42,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
    })
    wood.map.repeat.set(1, 1)
    const plain = std({
        color: '#3a241b',
        roughness: 0.4,
        clearcoat: 0.3,
        clearcoatRoughness: 0.35,
    })
    const curve = (pts) => {
        const c = new V.SplineCurve(pts.map((p) => new V.Vector2(...p))).getPoints(400)
        return (x) => {
            let k = c.findIndex((p) => p.x >= x)
            if (k < 1) k = k < 0 ? c.length - 1 : 1
            const a = c[k - 1],
                b = c[k]
            return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1)
        }
    }
    const lead = curve([
            [0.1, -0.05],
            [0.35, -0.078],
            [0.65, -0.112],
            [0.88, -0.118],
            [1.1, -0.1],
        ]),
        trail = curve([
            [0.1, 0.05],
            [0.4, 0.056],
            [0.7, 0.068],
            [0.9, 0.074],
            [1.1, 0.07],
        ])
    const NU = 120,
        NV = 40,
        P = [],
        U = [],
        I = []
    for (let a = 0; a <= NU; a++) {
        const t = a / NU,
            x = 0.1 + 0.97 * Math.sin((t * Math.PI) / 2),
            e = x > 0.93 ? Math.sqrt(Math.max(0, 1 - ((x - 0.93) / 0.14) ** 2)) : 1,
            y0 = lead(x),
            y1 = trail(x),
            mid = (y0 + y1) / 2,
            half = ((y1 - y0) / 2) * e,
            th = 0.0095 * Math.sqrt(e),
            ang = -0.34 + 0.18 * x
        for (let b = 0; b <= NV; b++) {
            const v = (b / NV) * Math.PI * 2,
                cy = Math.sign(Math.cos(v)) * Math.abs(Math.cos(v)) ** 0.7,
                cz = Math.sign(Math.sin(v)) * Math.abs(Math.sin(v)) ** 0.7,
                y = mid + half * cy,
                z = th * cz
            P.push(
                x,
                y * Math.cos(ang) - z * Math.sin(ang),
                y * Math.sin(ang) + z * Math.cos(ang) + 0.045 * x * x,
            )
            U.push(x, y * 3)
        }
    }
    for (let a = 0; a < NU; a++)
        for (let b = 0; b < NV; b++) {
            const k = a * (NV + 1) + b,
                l = k + NV + 1
            I.push(k, l, k + 1, l, l + 1, k + 1)
        }
    const g = new V.BufferGeometry()
    g.setAttribute('position', new V.Float32BufferAttribute(P, 3))
    g.setAttribute('uv', new V.Float32BufferAttribute(U, 2))
    g.setIndex(I)
    g.computeVertexNormals()
    {
        const n = g.attributes.normal
        for (let a = 0; a <= NU; a++) {
            const k = a * (NV + 1),
                l = k + NV
            const v = new V.Vector3()
                .fromBufferAttribute(n, k)
                .add(new V.Vector3().fromBufferAttribute(n, l))
                .normalize()
            n.setXYZ(k, v.x, v.y, v.z)
            n.setXYZ(l, v.x, v.y, v.z)
        }
    }
    wood.side = V.DoubleSide
    const rot = +(q.get('r') ?? 14)
    for (let i = 0; i < 5; i++) {
        const pivot = new V.Group()
        pivot.rotation.y = V.MathUtils.degToRad(i * 72 + rot)
        pivot.userData.i = i
        pivot.name = 'blade'
        scene.add(pivot)
        add(g, wood, [0, 0, 0], [-Math.PI / 2, 0, 0], pivot)
    }
    const L = (pts) =>
        new V.LatheGeometry(
            new V.SplineCurve(pts.map((p) => new V.Vector2(...p))).getPoints(60),
            96,
        )
    const up = (pts) => L([...pts].reverse())
    add(
        up([
            [0.105, 0.42],
            [0.105, 0.36],
            [0.108, 0.28],
            [0.13, 0.16],
            [0.165, 0.06],
            [0.175, 0.03],
        ]),
        plain,
    )
    add(new V.CylinderGeometry(0.112, 0.112, 0.15, 96), plain, [0, 0.46, 0])
    add(
        L([
            [0.0, -0.05],
            [0.12, -0.05],
            [0.165, -0.042],
            [0.178, -0.02],
            [0.178, 0.02],
            [0.165, 0.035],
            [0, 0.036],
        ]),
        plain,
    )
    add(
        new V.TorusGeometry(0.142, 0.006, 16, 96),
        std({ color: '#b9b3aa', metalness: 1, roughness: 0.3 }),
        [0, -0.049, 0],
        [Math.PI / 2, 0, 0],
    )
    add(new V.SphereGeometry(0.138, 64, 32), lampGlow(2.2), [0, -0.045, 0]).scale.y = 0.16
    cam = new V.PerspectiveCamera(+(q.get('f') ?? 11.2), W / H, 0.1, 50)
    cam.position.set(0, -1.75, 5.1)
    cam.lookAt(0, 0.125, 0)
    area(3, 2, 5, [-3, 0.6, 3], [0, 0, 0])
    area(3, 3, 3, [2.5, -3, 2.5], [0, 0, 0], '#fff3e4')
}
if (what === 'spot') {
    W = 96
    H = 112
    // white fixtures go on dark bands, black ones on light bands
    const white = q.get('tone') === 'white'
    const body = std(
            white ? { color: '#f4f2ee', roughness: 0.5 } : { color: '#232120', roughness: 0.42 },
        ),
        rim = std(
            white
                ? { color: '#d9d5cf', roughness: 0.4 }
                : { color: '#7a746f', metalness: 1, roughness: 0.3 },
        ),
        g = new V.Group()
    g.position.set(0, 0.32, 0)
    g.rotation.set(-0.12, 0, V.MathUtils.degToRad(+(q.get('t') ?? 0)))
    scene.add(g)
    add(new V.BoxGeometry(0.42, 0.1, 0.18), body, [0, 0.56, 0])
    add(new V.CylinderGeometry(0.025, 0.025, 0.26, 24), rim, [0, 0.42, 0])
    add(new V.CylinderGeometry(0.135, 0.135, 0.46, 96), body, [0, -0.22, 0], [0, 0, 0], g)
    add(new V.TorusGeometry(0.122, 0.014, 24, 96), rim, [0, -0.452, 0], [Math.PI / 2, 0, 0], g)
    const glow = lampGlow(1.6)
    glow.emissive.set('#ffc65c')
    glow.color.set('#000')
    add(new V.CylinderGeometry(0.112, 0.112, 0.01, 64), glow, [0, -0.455, 0], [0, 0, 0], g)
    cam = new V.OrthographicCamera(-0.44, 0.44, 0.6, -0.427, 0.1, 50)
    cam.position.set(0, -2.2, 8)
    cam.lookAt(0, 0, 0)
    scene.environmentIntensity = white ? 0.85 : 0.7
    area(1.2, 4, white ? 11 : 9, [-4, 2, 3], [0, 0, 0])
    area(1, 4, white ? 4 : 7, [4, 1, 1], [0, 0, 0], '#ffdca6')
}
const r = new V.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
r.setPixelRatio(+(q.get('d') ?? 1))
r.setSize(W, H)
r.toneMapping = V.ACESFilmicToneMapping
r.toneMappingExposure = 1
r.setClearColor(0, 0)
document.body.append(r.domElement)
cam.updateProjectionMatrix?.()
scene.updateMatrixWorld(true)
cam.updateMatrixWorld()
const pt = new WebGLPathTracer(r)
pt.tiles.set(1, 1)
pt.bounces = 4
pt.filterGlossyFactor = 0.6
pt.renderDelay = 0
pt.fadeDuration = 0
pt.minSamples = 1
pt.renderToCanvas = true
pt.rasterizeScene = false
pt.setScene(scene, cam)
window.info = r
    .getContext()
    .getParameter(
        r.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 7937,
    )
window.frame = async (rot) => {
    scene.traverse((o) => {
        if (o.name === 'blade') o.rotation.y = V.MathUtils.degToRad(o.userData.i * 72 + rot)
    })
    scene.updateMatrixWorld(true)
    pt.setScene(scene, cam)
    await run(samples)
    return r.domElement.toDataURL()
}
const run = (n) =>
    new Promise((ok) => {
        const go = () => {
            for (let i = 0; i < 4; i++) pt.renderSample()
            window.n = pt.samples
            pt.samples < n ? setTimeout(go) : ok()
        }
        go()
    })
await run(samples)
window.done = true

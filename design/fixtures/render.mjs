import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const [port, ...jobs] = process.argv.slice(2),
    sleep = (t) => new Promise((r) => setTimeout(r, t))
const c = spawn(
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    [
        '--headless=new',
        '--remote-debugging-port=' + port,
        '--user-data-dir=' + process.cwd() + '/profile-' + port,
        '--use-angle=d3d11',
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        'about:blank',
    ],
    { stdio: 'ignore' },
)
setTimeout(() => {
    console.log('TIMEOUT')
    c.kill()
    process.exit(1)
}, 400000)
for (let i = 0; i < 40; i++) {
    try {
        await fetch(`http://127.0.0.1:${port}/json/version`)
        break
    } catch {
        await sleep(250)
    }
}
for (const j of jobs) {
    const [name, qs] = j.split('='.repeat(2))
    const t = await (
        await fetch(
            `http://127.0.0.1:${port}/json/new?http://127.0.0.1:4392/scene.html?${qs}`.replace(
                'new?http://127.0.0.1:4392/scene.html?' + qs,
                'new?' + encodeURIComponent('http://127.0.0.1:4392/scene.html?' + qs),
            ),
            { method: 'PUT' },
        )
    ).json()
    const ws = new WebSocket(t.webSocketDebuggerUrl)
    await new Promise((r) => (ws.onopen = r))
    let id = 0
    const w = new Map()
    ws.onmessage = (m) => {
        const d = JSON.parse(m.data)
        if (d.id) w.get(d.id)(d.result)
        else if (d.method === 'Runtime.exceptionThrown')
            (console.log('EXC', d.params.exceptionDetails.exception?.description),
                c.kill(),
                process.exit(1))
        else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error')
            console.log('ERR', JSON.stringify(d.params.args).slice(0, 500))
    }
    const send = (method, params = {}) =>
            new Promise((r) => {
                w.set(++id, r)
                ws.send(JSON.stringify({ id, method, params }))
            }),
        ev = async (e) =>
            (await send('Runtime.evaluate', { expression: e, returnByValue: true })).result.value
    await send('Runtime.enable')
    const t0 = Date.now()
    let first
    while (!(await ev('window.done')) && Date.now() - t0 < 80000) {
        await sleep(300)
        first ??= (await ev('window.n')) >= 1 ? Date.now() - t0 : undefined
    }
    console.log(
        name,
        await ev('window.info'),
        'samples',
        await ev('window.n'),
        Date.now() - t0 + 'ms',
        'first sample',
        first,
    )
    const u = await ev("document.querySelector('canvas')?.toDataURL()")
    if (u) writeFileSync(name + '.png', Buffer.from(u.split(',')[1], 'base64'))
    const N = +(new URLSearchParams(qs).get('frames') ?? 0),
        r0 = +(new URLSearchParams(qs).get('r') ?? 14)
    const st = +(new URLSearchParams(qs).get('step') ?? 1),
        of = +(new URLSearchParams(qs).get('off') ?? 0)
    for (let i = of; i < N; i += st) {
        const o = (
            await send('Runtime.evaluate', {
                expression: `window.frame(${r0 + (i * 72) / N})`,
                awaitPromise: true,
                returnByValue: true,
            })
        ).result.value
        writeFileSync(
            `frames/${String(i).padStart(3, '0')}.png`,
            Buffer.from(o.split(',')[1], 'base64'),
        )
    }
    if (N) console.log(N, 'frames', Date.now() - t0 + 'ms')
    ws.close()
    await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`)
}
c.kill()
process.exit(0)

import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const root = process.argv[2]
http.createServer(async (q, s) => {
    try {
        const p = decodeURI(q.url.split('?')[0])
        if (p.includes('..')) throw 0
        const b = await readFile(root + p)
        s.writeHead(200, {
            'content-type':
                { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' }[
                    extname(p)
                ] ?? 'application/octet-stream',
        })
        s.end(b)
    } catch {
        s.writeHead(404)
        s.end()
    }
}).listen(4392, '127.0.0.1')

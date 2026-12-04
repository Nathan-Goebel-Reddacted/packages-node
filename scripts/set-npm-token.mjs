import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const REGISTRY_LINE = '//registry.npmjs.org/:_authToken='
const npmrc = join(homedir(), '.npmrc')

function readToken() {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      let raw = ''
      process.stdin.on('data', chunk => { raw += chunk })
      process.stdin.on('end', () => resolve(raw.trim()))
      return
    }
    process.stdout.write('npm token: ')
    process.stdin.setRawMode(true)
    process.stdin.resume()
    process.stdin.setEncoding('utf8')
    let token = ''
    process.stdin.on('data', key => {
      if (key === '\r' || key === '\n') {
        process.stdin.setRawMode(false)
        process.stdin.pause()
        process.stdout.write('\n')
        resolve(token.trim())
      } else if (key === '\u0003') {
        process.stdin.setRawMode(false)
        reject(new Error('aborted'))
      } else if (key === '\u007f' || key === '\b') {
        token = token.slice(0, -1)
      } else {
        token += key
      }
    })
  })
}

const token = await readToken()
if (!token) {
  console.error('No token given, nothing changed.')
  process.exit(1)
}

const lines = existsSync(npmrc)
  ? readFileSync(npmrc, 'utf8').split(/\r?\n/).filter(line => !line.startsWith(REGISTRY_LINE))
  : []

while (lines.length && lines[lines.length - 1] === '') lines.pop()
lines.push(REGISTRY_LINE + token, '')

writeFileSync(npmrc, lines.join('\n'), { mode: 0o600 })
console.log(`Token written to ${npmrc}`)

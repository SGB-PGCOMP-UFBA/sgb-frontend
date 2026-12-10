import { readFileSync } from 'fs'
import { join } from 'path'

const ROOT = join(__dirname, '..', '..')

function envKeys(fileName: string): string[] {
  return readFileSync(join(ROOT, fileName), 'utf-8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line !== '' && !line.startsWith('#'))
    .map(line => line.split('=')[0].trim())
    .sort()
}

describe('arquivos de ambiente', () => {
  const exampleKeys = envKeys('.env.example')
  const e2eKeys = envKeys('.env.e2e')

  it('quando o .env.example ganha uma variável, o .env.e2e também a tem', () => {
    const missing = exampleKeys.filter(key => !e2eKeys.includes(key))
    expect(missing).toEqual([])
  })

  it('o .env.e2e não tem variável que o .env.example não declara', () => {
    const extra = e2eKeys.filter(key => !exampleKeys.includes(key))
    expect(extra).toEqual([])
  })
})

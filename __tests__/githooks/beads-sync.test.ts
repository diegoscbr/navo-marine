/** @jest-environment node */
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const HOOKS = join(process.cwd(), '.githooks')

describe('.githooks', () => {
  let folder: string

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'beads-sync-'))
    mkdirSync(join(folder, 'bin'))
  })
  afterEach(() => rmSync(folder, { recursive: true, force: true }))

  /** Runs a hook with a fake bd that records each sync and exits with syncExit. */
  function run(hook: string, options: { syncExit?: number; database?: boolean; args?: string[]; env?: object } = {}) {
    const { syncExit = 0, database = true, args = [], env = {} } = options
    if (database) mkdirSync(join(folder, 'embeddeddolt'))
    const bd = join(folder, 'bin', 'bd')
    writeFileSync(
      bd,
      `#!/bin/sh
if [ "$1" = where ]; then printf '{\\n  "path": "${folder}",\\n  "prefix": "navo"\\n}\\n'; exit 0; fi
echo "$@" >> "${folder}/calls"
exit ${syncExit}
`,
    )
    chmodSync(bd, 0o755)
    const result = spawnSync(join(HOOKS, hook), args, {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${join(folder, 'bin')}:${process.env.PATH}`, ...env },
    })
    return { ...result, synced: existsSync(join(folder, 'calls')) }
  }

  it.each(['pre-push', 'post-merge'])('%s syncs without output', (hook) => {
    expect(run(hook)).toMatchObject({ status: 0, synced: true, stderr: '' })
  })

  it.each([
    ['rebase', true],
    ['amend', false],
  ])('post-rewrite after %s: synced is %s', (reason, synced) => {
    expect(run('post-rewrite', { args: [reason] })).toMatchObject({ status: 0, synced })
  })

  it.each([
    [1, /bd sync/],
    [2, /conflict/],
  ])('warns but lets Git continue when bd sync exits %i', (syncExit, message) => {
    const result = run('pre-push', { syncExit })
    expect(result.status).toBe(0)
    expect(result.stderr).toMatch(message)
  })

  it('does not sync without a local database', () => {
    const result = run('pre-push', { database: false })
    expect(result).toMatchObject({ status: 0, synced: false })
    expect(result.stderr).toMatch(/no local database/)
  })

  it('does not start itself again', () => {
    expect(run('pre-push', { env: { NAVO_BEADS_SYNC: '1' } })).toMatchObject({ status: 0, synced: false })
  })
})

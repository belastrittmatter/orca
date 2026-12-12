import { describe, expect, it } from 'vitest'
import type { PluginListEntry } from '../list/plugin-list-entries'
import { pluginSourceReadmeUrl } from './plugin-source-links'

const MIRROR = 'https://github.com/stablyai/orca-community-mirror.git'
const COMMIT = '87d2b2227e4aeb3816864d8d96b03ae276342da2'

function catalogEntry(
  pluginKey: string,
  source: { url: string; path?: string },
  release: { repository?: string; sourceUnavailable?: true }
): PluginListEntry {
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: only the fields the builder reads
  return {
    pluginKey,
    installed: null,
    listing: { pluginKey, source, release: { commit: COMMIT, ...release } }
  } as unknown as PluginListEntry
}

function installedEntry(
  pluginKey: string,
  source: Record<string, unknown>,
  publisher = 'acme'
): PluginListEntry {
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: only the fields the builder reads
  return {
    pluginKey,
    publisher,
    installed: { source: { resolvedCommit: COMMIT, ...source } },
    listing: null
  } as unknown as PluginListEntry
}

describe('pluginSourceReadmeUrl', () => {
  it('links a mirrored plugin to its author repository, since the mirror has no branches', () => {
    const entry = catalogEntry(
      '0xskars.todo-kanso',
      { url: MIRROR },
      { repository: 'https://github.com/0xskars/todo-kanso' }
    )
    expect(pluginSourceReadmeUrl(entry)).toBe(
      `https://github.com/0xskars/todo-kanso/tree/${COMMIT}#readme`
    )
  })

  it('drops the fetched path when switching to the author repository', () => {
    const entry = catalogEntry(
      '0xskars.todo-kanso',
      { url: MIRROR, path: 'plugins/todo' },
      { repository: 'https://github.com/0xskars/todo-kanso' }
    )
    expect(pluginSourceReadmeUrl(entry)).toBe(
      `https://github.com/0xskars/todo-kanso/tree/${COMMIT}#readme`
    )
  })

  it('keeps the fetched repository and path when there is no author repository', () => {
    const entry = catalogEntry(
      'orca.midnight-theme',
      { url: 'https://github.com/stablyai/orca-plugins.git', path: 'plugins/midnight-theme' },
      {}
    )
    expect(pluginSourceReadmeUrl(entry)).toBe(
      `https://github.com/stablyai/orca-plugins/tree/${COMMIT}/plugins/midnight-theme#readme`
    )
  })

  it('builds GitLab author links with the -/tree form', () => {
    const entry = catalogEntry(
      'acme.demo',
      { url: MIRROR },
      { repository: 'https://gitlab.com/acme/demo' }
    )
    expect(pluginSourceReadmeUrl(entry)).toBe(
      `https://gitlab.com/acme/demo/-/tree/${COMMIT}#readme`
    )
  })

  it('falls back to the fetched source when the author repository is unavailable', () => {
    const entry = catalogEntry(
      '0xskars.todo-kanso',
      { url: MIRROR },
      { repository: 'https://github.com/0xskars/todo-kanso', sourceUnavailable: true }
    )
    expect(pluginSourceReadmeUrl(entry)).toBe(
      `https://github.com/stablyai/orca-community-mirror/tree/${COMMIT}#readme`
    )
  })

  it('keeps the path when the repository claim spells the same repository differently', () => {
    const entry = catalogEntry(
      'orca.midnight-theme',
      { url: 'https://github.com/stablyai/orca-plugins.git', path: 'plugins/midnight-theme' },
      { repository: 'https://github.com/stablyai/orca-plugins' }
    )
    expect(pluginSourceReadmeUrl(entry)).toBe(
      `https://github.com/stablyai/orca-plugins/tree/${COMMIT}/plugins/midnight-theme#readme`
    )
  })

  it('links an installed marketplace plugin to its author repository without the path', () => {
    const entry = installedEntry('acme.demo', {
      kind: 'marketplace',
      marketplace: 'community',
      url: MIRROR,
      path: 'plugins/demo',
      authorRepository: 'https://github.com/acme/demo'
    })
    expect(pluginSourceReadmeUrl(entry)).toBe(`https://github.com/acme/demo/tree/${COMMIT}#readme`)
  })

  it('keeps the path for an installed git plugin', () => {
    const entry = installedEntry('acme.demo', {
      kind: 'git',
      url: 'https://github.com/acme/mono.git',
      path: 'packages/demo'
    })
    expect(pluginSourceReadmeUrl(entry)).toBe(
      `https://github.com/acme/mono/tree/${COMMIT}/packages/demo#readme`
    )
  })
})

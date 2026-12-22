// @vitest-environment node
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { makeRawAssets } from './make-raw-assets.mjs'
import media from '../src/content/media.json'

describe('makeRawAssets', () => {
  it('creates the folders and a checklist, idempotently', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'raw-'))
    makeRawAssets(media.slots, root)
    makeRawAssets(media.slots, root)
    expect(fs.existsSync(path.join(root, '07-du-lich', 'ta-xua'))).toBe(true)
    expect(fs.existsSync(path.join(root, '05-du-an', 'smartbilliard'))).toBe(true)
    const md = fs.readFileSync(path.join(root, 'CHECKLIST.md'), 'utf8')
    const line = '- [ ] `P7.ta-xua.clouds`'
    expect(md).toContain(line)
    expect(md.split(line).length - 1).toBe(1)
  })
})

import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

/** 包内样式单独发布：dist/bits.css，使用方 import 'ew-solid-bits/styles.css' */
await mkdir(path.join(root, 'dist'), { recursive: true })
await copyFile(path.join(root, 'src/bits.css'), path.join(root, 'dist/bits.css'))

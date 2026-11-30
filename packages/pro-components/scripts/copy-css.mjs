import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

/** 包内样式单独发布：dist/pro.css，使用方 import 'ew-solid-pro/styles.css' */
await mkdir(path.join(root, 'dist'), { recursive: true })
await copyFile(path.join(root, 'src/pro.css'), path.join(root, 'dist/pro.css'))

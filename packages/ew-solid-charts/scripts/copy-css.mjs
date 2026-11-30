import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

/** 包内样式单独发布：dist/charts.css，使用方 import 'ew-solid-charts/styles.css' */
await mkdir(path.join(root, 'dist'), { recursive: true })
await copyFile(path.join(root, 'src/charts.css'), path.join(root, 'dist/charts.css'))

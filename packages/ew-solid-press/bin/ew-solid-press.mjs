#!/usr/bin/env node
import { run } from '../dist/cli.mjs'

run(process.argv.slice(2)).catch(error => {
  console.error(`[ew-solid-press] ${error?.message ?? error}`)
  process.exit(1)
})
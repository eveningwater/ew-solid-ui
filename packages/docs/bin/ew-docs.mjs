#!/usr/bin/env node
import { run } from '../dist/cli.mjs'

run(process.argv.slice(2)).catch(error => {
  console.error(`[ew-solid-docs] ${error?.message ?? error}`)
  process.exit(1)
})
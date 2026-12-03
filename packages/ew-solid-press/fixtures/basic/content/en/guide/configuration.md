---
title: Configuration
description: Reference for the ew-solid-press config file
---

## Top level

| Key | Type | Description |
| --- | --- | --- |
| `title` | `string` | Site title, required |
| `base` | `string` | Deployment base path |
| `locales` | `object` | Locale directories and prefixes |
| `themeConfig` | `object` | Nav, sidebar, outline, search |

::: warning
`base` must start and end with a slash.
:::
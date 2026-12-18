# UTMKit

[![CI](https://github.com/darhaiderimam/utmkit/actions/workflows/ci.yml/badge.svg)](https://github.com/darhaiderimam/utmkit/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-black?logo=vercel&logoColor=white)](https://utmkit-two.vercel.app/)

**UTMKit** is a Next.js portfolio tool for performance marketing ops: build canonical UTM tracked URLs and audit Meta / Google Ads CSV exports for tracking hygiene issues.

## Live demo

**https://utmkit-two.vercel.app/**

![UTMKit screenshot](docs/screenshot.png)

## Features

- **UTM Link Builder** — base URL + source / medium / campaign / content / term → canonical URL with copyable result; validates required UTMs; optional naming pattern `{client}_{channel}_{offer}_{YYYYMM}`
- **CSV Auditor** — upload or paste Meta/Google Ads exports; flags missing UTMs, empty final URLs, broken naming conventions, duplicate campaign names; prioritized severity list
- **Pages** — Home, Builder, Auditor
- **JSON API** — `POST /api/utm/build`, `POST /api/audit/csv`, `GET /api/health`, `GET /openapi.yaml`

## Stack

- Next.js 14 (App Router) + TypeScript + React
- Pure Node (no PHP)
- Vitest unit tests for core logic in `lib/`
- GitHub Actions CI (lint / typecheck / tests)
- OpenAPI 3 + Docker Compose on port **8092**
- MIT License

## Deploy on Vercel

Import this GitHub repo in Vercel. Framework: **Next.js** (auto-detected). Build: `npm run build`.

## Quick start

### Local (recommended for development)

```bash
npm install
npm run dev
```

Open [http://localhost:8092](http://localhost:8092).

### Docker Compose

```bash
docker compose up --build -d
```

Open [http://localhost:8092](http://localhost:8092).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server on port 8092 |
| `npm run build` | Production build |
| `npm start` | Start production server on 8092 |
| `npm run lint` | ESLint (Next.js) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |

## API examples

### Health

```bash
curl -s http://localhost:8092/api/health
```

### Build UTM

```bash
curl -s -X POST http://localhost:8092/api/utm/build \
  -H 'Content-Type: application/json' \
  -d '{
    "base_url": "https://example.com/landing",
    "utm_source": "meta",
    "utm_medium": "paid_social",
    "utm_campaign": "acme_meta_trial_202604",
    "naming_pattern": "{client}_{channel}_{offer}_{YYYYMM}",
    "naming_values": {"client":"acme","channel":"meta","offer":"trial"}
  }'
```

### Audit CSV (raw text)

```bash
curl -s -X POST "http://localhost:8092/api/audit/csv?platform=meta&naming_pattern={client}_{channel}_{offer}_{YYYYMM}" \
  -H 'Content-Type: text/csv' \
  --data-binary @examples/meta_ads_sample.csv
```

OpenAPI: [http://localhost:8092/openapi.yaml](http://localhost:8092/openapi.yaml)

## Project layout

```
app/                 # App Router pages + API routes
components/          # UI (Builder, Auditor, header)
lib/                 # UtmBuilder, CsvAuditor, NamingConvention
tests/               # Vitest unit tests
examples/            # Sample CSVs + naming_rules.json
public/openapi.yaml  # Served OpenAPI document
openapi.yaml         # Repo-root OpenAPI copy
Dockerfile           # Multi-stage Node 20 production image
docker-compose.yml   # Port 8092
```

## License

MIT © darhaiderimam

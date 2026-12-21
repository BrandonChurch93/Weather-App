# Weather visitor hosting

This is a local packager, not a build or a publish command. Use Node 20 or newer and a reviewed **visitor-only export made after the Boise fix**, including the install metadata. Do not use the old phone-test export, a mixed review/film build, or this source folder as the web root.

## Prepare a private draft

Keep the review JSON and both output directories outside the checkout and export. Each output must be a new directory under an existing parent. From the project root:

```sh
node hosting/weather-visitor/stage.mjs draft "$VISITOR" "$REVIEW_JSON" "$NEW_DRAFT"
```

The private JSON has these fields:

- `version`: `1`. Set `reviewedPostFixVisitor` to `true` only after confirming the export's provenance. Record the full 40-character lowercase `sourceRevision`; this is a reviewer statement, not a Git lookup.
- `files`: an array of `{ "path": "index.html", "sha256": "<64 lowercase hex digits>" }` records, one per approved runtime file. Include `manifest.webmanifest`, all referenced icons, scripts, lazy chunks, styles, fonts, workers and necessary data. Paths are relative to the export. Never approve review assets, source maps, music, recordings, private data or build caches. The five help files come from this folder, not this list.
- `forecastPaths`: the exact, router-confirmed extensionless paths, optionally with a trailing slash. Use `[]` if navigation only changes the query or fragment. Never infer routes from screen names. Do not include the root, help pages, wildcards, personal locations or query strings.
- Optional `viteManifestSha256`: digest of the same export's `.vite/manifest.json`. Only the visitor entry's dependency graph supplies extra fingerprint evidence. The manifest itself stays private.
- Optional for a draft, required for release: `publicContacts` with `approvedForPublicUse: true` and both `support` and `privacy` set to approved public `mailto:` addresses or HTTPS pages without query strings or fragments. No account address is assumed. Only staged copies get contact links.

The tool reads named files rather than copying directories. It keeps the root shell intact and writes a physical index with a root base for each forecast path. Review `draft/` at the origin root, not under a URL prefix. The sibling `host/` contains private policy and receipt JSON plus host directives.

## Review before release

1. Check the exact draft with its approved contacts. Compare the notice to real requests with location denied and allowed, manual search, forecast and map updates, local saves and deletion. Confirm which providers and host logs receive location or other identifiers, how long they keep them, and who handles support and privacy requests. Resolve discrepancies before signing off.
2. In the private JSON, set `privacyReview.packageSha256` to the value in `host/receipt.json` and set `requestsAndStorage`, `providersAndRetention` and `noticeAndContacts` inside `privacyReview` to `true` only for completed checks. Changes to content or rules require a new draft and review. This records an attestation, not a compliance certification.
3. Run `node hosting/weather-visitor/stage.mjs release "$VISITOR" "$REVIEW_JSON" "$NEW_RELEASE"`. Only its `public/` is a possible document root. Never serve the output parent, `host/`, `.pending/` or a draft. Release staging does not authorize publication.

## Hosting contract

Apply `host/_headers` and `host/_redirects` through a compatible host's configuration or translate `host/policy.json` into equivalent exact rules. Do not add a catch-all success rewrite. Serve directory indexes for approved paths, `/support/` and `/privacy/`; keep query strings intact. Unknown paths and missing assets must return status 404 with the error document, not the forecast shell. Allow GET and HEAD only. Revalidate mutable files and workers, never store the 404, and reserve immutable caching for fingerprinted assets identified by the policy.

Wait for approval of the public hostname. Once authorized, verify signed-out access, direct refreshes and navigation on the actual host, including the Boise handoff, both help pages, install icons, JavaScript and font MIME types, cache headers and genuine 404 responses. Do not mark the website live on the strength of a local receipt.

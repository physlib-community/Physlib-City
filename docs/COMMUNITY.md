# Physlib City integration and operations

City is a static application with an independent build. The website can list City beside Globe in Explore by adding an external item in `src/site/site.js`. That entry feeds both the header and footer. The ordinary website need not load any Three.js code or graph data.

## How to read City

Search for HamiltonianMechanics and select a complex. Its buildings group source commands by inferred mathematical role. Subject colour and the lighting pattern encode different information. Neither certifies a proof. In overview, a corridor can represent many imports. Select a complex for its recorded links. Use the navigation map if WebGL is unavailable.

The source inventory is partial. Elaborated and native references are optional and only appear for a matching snapshot. Review evidence can be absent. A missing mark is not a negative review. External search sends a query only when requested. The separate graph releases for PhysRAG include data beyond the visible city. Frontier is an optional historical export and has no district in this UI.

## Ownership and build responsibilities

| Workflow | Trigger and output | Maintenance |
| --- | --- | --- |
| City validation | Pull requests and manual runs, fixture package | Check the source pin, Python guards, assets and simulated owner change |
| Refresh and deploy knowledge graph | Default-branch pushes, hourly schedule, manual, dispatch and completed extraction | Requires Actions read, Pages write, OIDC and the github-pages environment. Check the final deployment step and job summary |
| Elaborated declaration pilot | Daily, selected pushes and manual | Builds pinned Lean evidence, with optional native shards. Inspect the full matrix job and its artifacts |
| Native Lean metadata pilot | Selected pushes and manual | Independent metadata checks |
| Mathlib City backend | Weekly and manual | Docker workers and separate release publisher with contents write. Preserve immutable tags and verify checksums |

Schedules are best effort. A successful build may skip publication when either source has moved. Compare the revision in public data/geneva-production.json under model.source with the run summary. Check data/geneva-elaborated-manifest.json separately. If stale, review the failed step or superseded revision and run a fresh default-branch build. Do not publish mismatched companions.

## Transfer checklist

1. Confirm the destination organisation allows repository creation, the chosen name is available and maintainers retain access. Agree on the public URL before switching the website link. GitHub Pages URLs do not follow repository redirects.
2. Record the last published revisions, release tags, SHA256SUMS, environment protection settings and workflow permissions. Keep the existing repository history, issues, default branch and frozen releases.
3. Transfer only after approval. Recheck Pages, environment access, DNS and HTTPS. Verify that all pinned Actions are allowed. Packaging uses GITHUB_REPOSITORY for City links and HEAD for the default branch.
4. Run the publication workflow. Verify the live URL, an existing deep link, search, keyboard controls, mobile plan, notices and optional companion status. Update the README, website URL and active PhysRAG links. Preserve dated evidence links.
5. Download a frozen bundle from the new location, check SHA256SUMS and repeat the reader checks in [PhysRAG handover](PHYSRAG-HANDOVER.md). Check the next scheduled extraction and release.
6. If publication fails, keep the website link on the last verified working destination or remove it temporarily. Revert the affected change and rebuild against fresh pins. Do not recreate the old repository because that breaks GitHub redirects.

## Review scope

Track deployment reliability under #80 and handover under #97. Keep planned initiatives and the database roadmap separate from these release checks. Close issues only after verifying their individual acceptance criteria. The current UI uses geneva-g1.html, geneva-g1.css and geneva-g1.js. The older city-c4 page preserves old bookmarks and city-v2-model.js still supplies canonical data.

The dark controls use the website's Geist families, slate, navy, chalk and Cherenkov blues. Preserve subject hues, role lighting and dependency direction when updating the shell. Compare the header, map and sidebar at 320, 390 and desktop widths. For a visual change, test both accelerated rendering and fallback. Inspect font loading and keyboard focus.

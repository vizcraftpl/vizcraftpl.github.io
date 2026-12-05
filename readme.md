# vizcraft.pl: portfolio and CV

The site is rebuilt step by step, one visual at a time. Everything on the page comes from the YAML files in [assets/data](./assets/data).

## Structure

| Path | What it does |
| --- | --- |
| `index.html` | The page: sidebar, header, and one `<section data-nav-section>` per visual |
| `assets/data/*.yaml` | The CV source. `settings.yaml` lists the other files and holds the EN / PL labels |
| `assets/css/vizcraft.css` | Fallback copy of the Vizcraft theme. The live one loads from the theme repo (see below). Do not edit here |
| `assets/css/site.css` | Layout and site-only styles |
| `assets/js/main.js` | Entry point |
| `assets/js/data.js` | Loads and merges the YAML |
| `assets/js/i18n.js` | Language state (remembered between visits) and `t()` |
| `assets/js/background.js` | The generated polygon background, with `exportPng(width, height)` for downloads |
| `assets/js/theme.js` | Light / dark theme (remembered; follows the system until picked) |
| `assets/js/skills.js` | Skills section, built from `skills.yaml` (technical cards, soft skills as tags) |
| `assets/js/shell.js` | Sidebar, section nav with scroll spy, phone drawer, header |
| `ats_docx.py` | Old ATS .docx generator, kept as a reference until the CV download step |

## Connected to the theme repo

`index.html` loads the theme CSS from [vizcraftpl/vizcraft-theme](https://github.com/vizcraftpl/vizcraft-theme) (`css/vizcraft.css`, `main` branch) through jsDelivr, after the local fallback copy, so it wins when it loads. All site colours, radii, fonts and spacing are `--vz-*` tokens, and the background canvas reads the accent colours and `--vz-bg` from the same tokens. So a token change merged into the theme repo shows up here with no commit in this repo.

- jsDelivr caches a branch for up to about 12 hours. To see a change right away, open `https://purge.jsdelivr.net/gh/vizcraftpl/vizcraft-theme@main/css/vizcraft.css` once.
- If the theme repo or the CDN is unreachable, the local fallback copy is used. Refresh it from the theme repo now and then (copy `css/vizcraft.css`).
- The logo SVGs in `assets/img` are local copies.

## Adding a section

Add `<section id="..." data-nav-section data-nav-label="<label key>" data-nav-icon="mdi:...">` inside `<main>`. The sidebar link appears on its own; put the label in `settings.yaml` under `section_labels`.

## Run locally

ES modules need a server: `python -m http.server` and open http://localhost:8000.


## Experience & Education timeline
`assets/js/timeline.js` renders `experience.yaml` (companies with positions) and `education.yaml` into one `.vz-timeline`. An entry with end date "Present" gets the filled dot. Missing/blocked logos fall back to the `icon` field.

## Portfolio projects
`assets/data/projects.yaml` drives the cards. `url` is an external link; `embed` is a file in this repo (e.g. `assets/projects/background-studio.html`) or an https link that opens live in the stage below the cards. A local embed can post `{type: "vz-embed-height", height}` to its parent to size its frame, and can use `window.parent.vzBackground` (see background-studio.html).

## CV download and print
`assets/js/cv-export.js` builds an ATS-friendly .docx in the browser from the YAML (in the language the page is showing) and a clean print/PDF page from the same content. JSZip is vendored in `assets/vendor/` and loaded only when downloading. `ats_docx.py` is the original command-line version of the same layout.

## Deploying to OVH (GitHub Actions)
`.github/workflows/deploy-ovh.yml` checks local links, then uploads the site to the OVH hosting over SFTP on every push to `main`. It skips `CNAME`, `readme.md`, `ats_docx.py`, `.vscode/` and dotfiles. Set up once:

1. Repo **Settings > Environments**: create `production` (optionally require a reviewer).
2. In that environment add secrets `OVH_FTP_HOST` (the SFTP host, no `sftp://` needed), `OVH_FTP_USER`, `OVH_FTP_PASSWORD`. These are this site's own login, not shared with other repos.
3. Variables: `OVH_REMOTE_DIR` (default `www`, the web root), `OVH_HOME_DIR` (your OVH home, e.g. `/homez.XXX/login`; leave empty to use the login directory), `OVH_SFTP_PORT` (default `22`), `OVH_KNOWN_HOSTS` (host key lines, optional).
4. **Actions > Deploy to OVH > Run workflow** with *dry run* on, then off. Pushes to `main` deploy from then on.

Pushes never delete remote files. To clear files that are not in the repo, run by hand with *delete_remote* on, after a dry run and a backup.

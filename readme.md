# vizcraft.pl: portfolio and CV

A one-page portfolio and CV site. There is no build step and no framework: plain HTML, CSS and ES modules, with every piece of content read from YAML files. Change a YAML file, reload, and the page, the CV download and the print version all follow.

What it does:

- Sticky profile sidebar, section menu with scroll spy, EN / PL language switch, light / dark theme
- Sections: stats strip, About, Skills (with languages), Awards & Certifications, Experience & Education timeline, Portfolio, footer
- Portfolio projects that can open live below the cards (an iframe) or as a screenshot gallery
- The generated polygon background, with a "Background Studio" that downloads it as a wallpaper
- ATS-friendly CV download (.docx) and print / PDF, built in the browser from the same YAML
- Styling comes live from a separate theme repo, so a theme change shows up here without a commit

This manual explains how to rebuild or copy the site from nothing. Jump to: [Quick start](#1-quick-start) · [Folder map](#2-folder-map) · [The YAML files](#3-the-yaml-files) · [Theme](#4-connect-the-theme) · [Portfolio embeds](#5-portfolio-projects-embeds-and-screenshots) · [CV generator](#6-the-cv-generator) · [Background](#7-the-background-and-background-studio) · [Sections and behaviour](#8-sections-behaviour-and-how-to-change-them) · [Deploy and domain](#9-deploy-to-github-pages-and-a-custom-domain) · [Checklist](#10-checklist-for-making-it-yours) · [Troubleshooting](#11-troubleshooting)

---

## 1. Quick start

You need: a GitHub account, `git`, and Python 3 (only to run a local web server).

1. Get the code: fork or clone this repo, or copy the whole folder into a new repo.
   ```
   git clone https://github.com/vizcraftpl/vizcraftpl.github.io.git my-site
   cd my-site
   ```
2. Run it locally. ES modules do not load from `file://`, so use a server:
   ```
   python -m http.server 8000
   ```
   Open http://localhost:8000.
3. Edit the files in `assets/data/` (see [section 3](#3-the-yaml-files)). Reload the page to see changes.
4. Replace the photo (`assets/img/avatar.webp`) and, if you want, the logos (`assets/img/vizcraft-logo-dark.svg`, `vizcraft-logo-light.svg`, `vizcraft-icon.svg`, favicons).
5. Publish: see [section 9](#9-deploy-to-github-pages-and-a-custom-domain).

Needs internet in the browser for: the theme CSS (a local fallback exists), the icons (Iconify), and any hotlinked company logos.

---

## 2. Folder map

| Path | What it does |
| --- | --- |
| `index.html` | The whole page: top pills, sidebar, and one `<section>` per visual. Section order here is the page order |
| `assets/data/*.yaml` | All content. `settings.yaml` lists the others (`data_files`) and holds the EN / PL labels |
| `assets/css/vizcraft.css` | Fallback copy of the Vizcraft theme. The live one loads from the theme repo. Do not edit here |
| `assets/css/site.css` | Layout and site-only styles (everything that is not in the theme) |
| `assets/img/` | Photo, logos, favicons, `projects/` for screenshots |
| `assets/projects/` | Standalone pages that can be shown inside the Portfolio (e.g. `background-studio.html`) |
| `assets/vendor/` | `js-yaml` (reads YAML) and `jszip` (builds the .docx). Vendored, so no CDN needed |
| `ats_docx.py` | The original command-line CV generator. Kept as a reference |

JavaScript, all in `assets/js/`:

| File | What it does |
| --- | --- |
| `main.js` | Entry point: starts the background, loads the data, renders everything, re-renders on language change |
| `data.js` | Loads `settings.yaml`, then every file in `data_files`, and merges them into one object |
| `i18n.js` | Current language (remembered in `localStorage`) and `t()` to pick the right text |
| `dom.js` | Tiny helpers: `$`, `$$`, `el()` (build elements; text always goes in as text), `icon()` |
| `theme.js` | Light / dark theme (remembered; follows the system until picked) |
| `background.js` | The polygon background: `createBackground()`, `regenerate()`, `snapshot()`, `exportPng()` |
| `shell.js` | Sidebar, language switch, section menu with scroll spy, phone drawer, contact buttons, CV buttons |
| `view.js` | The Resume / Portfolio buttons (they scroll; the pressed one follows scroll position) |
| `sections.js` | Calls the renderer of every section. **Register a new section here** |
| `stats.js` `skills.js` `languages.js` `certifications.js` `timeline.js` `portfolio.js` `footer.js` | One renderer per section |
| `columns.js` | Independent card columns, so a card that opens only pushes down its own column |
| `focus.js` | The gradient halo on the card or section you are looking at or hovering |
| `anim.js` | Small entrance animations (off when the visitor prefers reduced motion) |
| `clip.js` | Hides content that scrolls under the top bar; adds space below the last section |
| `reveal.js` | Fills the skill meters the first time they scroll into view |
| `cv-export.js` | The CV: .docx download and print / PDF |

---

## 3. The YAML files

### The rule for text

Any value shown to visitors is either a plain string or an object per language:

```yaml
title:
  en: "Hello"
  pl: "Cześć"
```

`t()` picks the current language and falls back to `en`, so a missing translation shows English instead of nothing. Plain strings are used as they are in every language.

### `settings.yaml`

- `languages_available`: the language switch. Each entry has `code`, `name` and `flag` (an Iconify `circle-flags:xx` icon).
  ```yaml
  languages_available:
    - code: en
      name: English
      flag: circle-flags:gb
    - code: pl
      name: Polski
      flag: circle-flags:pl
  ```
  To add a language (say German), add an entry here and a `de:` line wherever you want it translated. Anything without `de:` falls back to English.
- `section_labels`: every label the page and the CV use (menu names, section titles, button texts such as `download_cv`). Add a key here when you add a section.
- `data_files`: the list of YAML files to load. A new data file has to be listed here.

### `data.yaml`: you and the page chrome

| Key | Used for |
| --- | --- |
| `name` | Sidebar, page title area, CV header. `{en, pl}` |
| `contact` | One entry per contact button: `phone`, `email`, `location`, `linkedin`, `github`, `website`. Each has `value` (shown), `icon` (Iconify), `href` (link; leave out for text only). `location` shows under the photo, the rest become coloured buttons |
| `professional_summary` | The About text and the CV summary |
| `headline` | The line under your name (sidebar and phone header) |
| `tagline` | One sentence above the stats / About |
| `photo` | Path to the round photo, e.g. `assets/img/avatar.webp` |
| `business` | Small print in the sidebar: `name`, `ids` |
| `footer` | `text` (use `{year}` for the current year) and `links` (`label`, `url`) |
| `gdpr_clause` | The consent line printed as the last line of the downloaded / printed CV |

```yaml
contact:
  email:
    value: "me@example.com"
    icon: "mdi:email"
    href: "mailto:me@example.com"
  github:
    value: "@me"
    icon: "mdi:github"
    href: "https://github.com/me"
```

On mouse devices a contact button expands on hover to show its value; on phones it is always open.

### `stats.yaml`: the highlight cards above About

```yaml
stats:
  - value: "10+"              # any text
    label: { en: "years in analytics", pl: "lat w analityce" }
  - value: "1st"
    accent: magenta           # optional: magenta, cyan, green or amber
    label: { en: "Some award", pl: "Jakaś nagroda" }
  - count: certifications     # counted for you: certifications | languages | projects | experience
    label: { en: "certifications", pl: "certyfikatów" }
```

Plain numbers count up when they scroll into view.

### `skills.yaml`

```yaml
skills:
  Softskills:
    type: soft                # soft skills show as tags, first
    icon: fluent-color:people-16
    level: 100
    name: { en: "Soft skills", pl: "Umiejętności miękkie" }
    subskills:
      - { en: "Leadership", pl: "Przywództwo" }
  Data:
    type: technical           # technical skills show as cards with a meter
    icon: fluent-color:data-trending-16
    level: 85                 # 0-100, fills the meter
    name: { en: "Data", pl: "Dane" }
    subskills:
      - { en: "Analytics", pl: "Analityka" }
```

Order on the page: soft skills, then languages, then technical cards. On mouse devices a technical card shows icon, name and meter and opens its sub-skills on hover; on phones it is open.

### `languages.yaml`

```yaml
languages:
  polish:
    name: { en: "Polish", pl: "Polski" }
    icon: circle-flags:pl
    level: 100
    proficiency: { en: "Native", pl: "Język ojczysty" }
```

Shown inside the Skills section, and as one "Languages" line in the CV.

### `certifications.yaml`: awards and certificates

```yaml
certifications:
  - name: { en: "Lean Six Sigma - Yellow Belt", pl: "Lean Six Sigma - Żółty Pas" }
    issuer: "COPC"
    date: { en: "May 2021", pl: "Maj 2021" }
    icon: "mdi:sigma-lower"
    url: "https://..."        # optional: makes the card a link
```

### `experience.yaml` and `education.yaml`: one timeline

```yaml
experience:
  - company: { en: "ACME", pl: "ACME" }
    location: { en: "Malmö, Sweden", pl: "Malmö, Szwecja" }
    logo: https://example.com/logo.svg     # optional; falls back to `icon` if it does not load
    icon: mdi:briefcase-outline
    start_date: { en: "January 2023", pl: "Styczeń 2023" }
    end_date: { en: "Present", pl: "Obecnie" }   # "Present" (English) marks the current job
    positions:
      - job_title: { en: "Analyst", pl: "Analityk" }
        start_date: { en: "January 2023", pl: "Styczeń 2023" }
        end_date: { en: "Present", pl: "Obecnie" }
        responsibilities:
          - { en: "Did a thing.", pl: "Zrobiłem coś." }
```

```yaml
education:
  - degree: { en: "High School Diploma", pl: "Wykształcenie średnie" }
    institution: "Some School"
    year: "2014"
    icon: "mdi:school-outline"
```

A company with several `positions` shows each as its own entry on the company's line. In the CV, every position repeats the company name and location, which is what ATS parsers read best.

### `projects.yaml`: the portfolio

See [section 5](#5-portfolio-projects-embeds-and-screenshots).

### Icons

Icons are [Iconify](https://iconify.design) names such as `mdi:email`, `logos:microsoft-power-bi`, `circle-flags:pl`, `fluent-color:people-16`. Search the name on iconify.design and paste it. They load from `code.iconify.design` in the browser.

---

## 4. Connect the theme

All colours, fonts, radii and spacing are `--vz-*` tokens from the Vizcraft theme repo ([vizcraftpl/vizcraft-theme](https://github.com/vizcraftpl/vizcraft-theme), file `css/vizcraft.css`). In `index.html`, two stylesheets load in this order:

```html
<link rel="stylesheet" href="assets/css/vizcraft.css">   <!-- local fallback -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/vizcraftpl/vizcraft-theme@main/css/vizcraft.css">  <!-- live -->
<link rel="stylesheet" href="assets/css/site.css">       <!-- this site only -->
```

The live copy loads after the fallback, so it wins. A token change merged into the theme repo shows up here with no commit in this repo. The background canvas reads the accent colours and `--vz-bg` from the same tokens.

- jsDelivr caches a branch for about 12 hours. To see a change now, open `https://purge.jsdelivr.net/gh/vizcraftpl/vizcraft-theme@main/css/vizcraft.css` once.
- If the CDN or repo is unreachable, the local fallback is used. Refresh it now and then by copying `css/vizcraft.css` from the theme repo.
- To use your **own** theme: copy the theme repo, change the `vizcraftpl/vizcraft-theme` part of the jsDelivr URL, and keep the same `--vz-*` token names. If you skip the live link, only the local file is used.
- The theme has light and dark token sets, switched by `data-theme="light|dark"` on `<html>`. `index.html` sets it before the first paint from `localStorage` (`vz-theme`) or the system setting.
- Put site-only styling in `site.css`, not in the theme copy.

---

## 5. Portfolio projects, embeds and screenshots

Every card in the Portfolio comes from `assets/data/projects.yaml`:

```yaml
projects:
  - name: "My project"
    icon: mdi:rocket-launch-outline
    description: { en: "What it is.", pl: "Czym jest." }
    technologies: ["Python", "Power BI"]
    url: "https://github.com/me/my-project"       # one external link (a GitHub link reads "View code")
    links:                                         # optional: several buttons
      - label: { en: "Android app", pl: "Aplikacja" }
        url: "https://github.com/me/app"
    embed: "assets/projects/my-tool.html"          # optional: shows live below the cards
    embed_height: 480                              # optional: starting height in px
    screenshots:                                   # optional: a gallery below the cards
      - "assets/img/projects/my-project-1.png"
```

On mouse devices a card shows icon and name and opens on hover; on phones it is open. Cards sit in independent columns.

**Live embeds.** A project with `embed` gets an "Open here" button. It opens the page in an iframe in a panel below the cards, one at a time, with an "open in a new tab" link and a close button.

- `embed` can be a file in this repo (`assets/projects/...`) or an `https://` link (a Power BI "publish to web" link, your own site, a tool).
- Some sites refuse to be shown inside another page (the `X-Frame-Options` / `frame-ancestors` rule). The panel stays empty for those. Use `screenshots` and `url` instead.
- A local embed page is a normal HTML file. It can resize its frame by telling the page how tall it is:
  ```js
  parent.postMessage({ type: 'vz-embed-height', height: document.documentElement.scrollHeight }, location.origin);
  ```
  It can also reach the page's own background through `window.parent.vzBackground` (that is how Background Studio works). Load the theme CSS and set `data-theme` from the parent's `<html>` if you want the same look.

**Screenshots.** A project with `screenshots` gets a "Screenshots" button that opens a scrollable gallery in the same panel (click a picture to see it full size). Put the images in `assets/img/projects/`. A missing file is skipped. If a project has both `embed` and `screenshots`, the panel shows a Live / Screenshots switch.

To add a new live tool: create `assets/projects/my-tool.html`, then add a project with `embed: "assets/projects/my-tool.html"`.

---

## 6. The CV generator

`assets/js/cv-export.js` builds the CV from the loaded YAML, in the language the page is showing. The download and print icons are in the top bar (on a phone, next to Resume / Portfolio).

- **Download** builds a real `.docx` in the browser (a small hand-written WordprocessingML package zipped with JSZip, which is loaded only on click). Nothing is sent anywhere. File name: `Your_Name_CV_en.docx`.
- **Print** opens the same content as a plain black-on-white page in the print dialog. Choose "Save as PDF" there.

Layout (ATS-friendly: real headings and bullet lists, one column, no tables, no images, no text boxes):

1. Name and one contact line (full `linkedin.com/...` style addresses, not handles)
2. Summary
3. Skills: soft skills, one Languages line, then technical skills
4. Experience: **one entry per position, repeating the company**
   ```
   Job Title                              Month Year – Month Year
   Company | Location
   • bullet
   ```
5. Awards & Certifications
6. Projects
7. Education
8. The `gdpr_clause` from `data.yaml`, as the last line

To change the order or content, edit `buildModel()` in `cv-export.js`: it returns a list of sections with simple blocks (`text`, `kv`, `row`, `sub`, `bullet`), and both the .docx and the print page are drawn from it. Section titles come from `section_labels` in `settings.yaml`, so they are translated too.

Tips for the best ATS result: use real dates with full month names, keep job titles standard, and keep the `Present` / `Obecnie` wording consistent.

`ats_docx.py` is the older command-line version (needs `pip install pyyaml python-docx`). Point `DATA_DIR` at `./assets/data`, create the `docx` folder, and run `python ats_docx.py`; it writes one .docx per language into `./docx`. The in-browser version replaces it for everyday use.

---

## 7. The background and Background Studio

`assets/js/background.js` draws slowly drifting 3 to 7 sided polygons in the four theme accent colours on a fixed full-page canvas. It is created in `main.js` and exposed as `window.vzBackground`:

| Call | Does |
| --- | --- |
| `regenerate()` | New random shapes |
| `snapshot()` | A frozen copy of the current shapes |
| `exportPng(width, height, { shapes })` | Renders a PNG blob at any size. Pass `{ shapes: snapshot }` to render a frozen frame |

Colours follow the theme tokens and the light / dark theme. With "reduce motion" on, the shapes stand still.

**Background Studio** (`assets/projects/background-studio.html`, shown from the Portfolio) lets a visitor pick a size, regenerate, and download the frame they see as a PNG. The preview is a frozen frame that matches the download exactly. To add or remove sizes edit the `SIZES` list in that file.

---

## 8. Sections, behaviour and how to change them

**Add a section.**

1. In `index.html`, inside `<main>`, add (the order in the file is the page order):
   ```html
   <section class="section my vz-panel" id="my" data-nav-section data-nav-label="my" data-nav-icon="mdi:star-outline" aria-labelledby="my-title">
     <div class="section-head">
       <h2 class="vz-section-title" id="my-title" data-label="my"></h2>
       <div class="vz-underline"></div>
     </div>
     <div id="my-body"></div>
   </section>
   ```
2. In `settings.yaml` under `section_labels`, add `my: { en: "...", pl: "..." }`. The sidebar link is created automatically from `data-nav-section`.
3. Write `assets/js/my.js` exporting `renderMy(cv)` that fills `#my-body`, and call it from `sections.js`. Use `el()` and `t()` from `dom.js` and `i18n.js`. It runs again on every language change.
4. For cards that should open on hover and get the gradient halo, give each card `data-focus-unit` and use `layoutColumns()` from `columns.js`.

**Behaviour you get without doing anything.**

- Mouse devices: cards collapse to a short form and open on hover; touch devices show everything open.
- A gradient halo marks the card (or section) you hover or scroll to.
- Content scrolling under the top bar is hidden; the page keeps extra room below the last section so any section can scroll to the top.
- Sections fade in on scroll, numbers count up. Visitors with "reduce motion" get none of it.
- Phone layout (under 960px wide): top bar with logo, view switch, CV buttons, language, theme and menu; the photo, name and contact buttons sit on the page; the sidebar becomes a drawer.

**Texts.** Names and the like are plain YAML. Labels for new buttons or sections go in `settings.yaml`.

---

## 9. Deploy to GitHub Pages and a custom domain

The site is static, so GitHub Pages serves it as it is.

1. Name the repo `<your-user>.github.io` for a user site (it is served at `https://<your-user>.github.io`), or use any repo name and get `https://<your-user>.github.io/<repo>/`. All paths in the site are relative, so both work.
2. Repo → **Settings → Pages**: Source **Deploy from a branch**, branch `main`, folder `/ (root)`. Save.
3. Push to `main`. The site updates a minute or two later.

Work on a branch and open a pull request if you want a safe preview: the live site only changes when something is merged into `main`. Preview locally with `python -m http.server`.

**Custom domain** (for example `vizcraft.pl`):

1. Repo → **Settings → Pages → Custom domain**: enter the domain and save. GitHub adds a `CNAME` file to the repo.
2. At your DNS provider:
   - Apex domain (`example.com`): four `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (check GitHub's current docs for these).
   - `www`: a `CNAME` record to `<your-user>.github.io`.
3. When GitHub shows the DNS check as passed, tick **Enforce HTTPS**.
4. DNS can take from minutes to a day to settle.

---

## 10. Checklist for making it yours

1. Clone the repo and run it locally.
2. `data.yaml`: name, contact, summary, headline, tagline, photo, footer, GDPR clause.
3. `settings.yaml`: languages and labels (keep keys, change the texts).
4. `skills.yaml`, `languages.yaml`, `certifications.yaml`, `experience.yaml`, `education.yaml`: your content, in every language you keep.
5. `projects.yaml`: your projects; add screenshots to `assets/img/projects/`; add `embed` where a live page makes sense.
6. `stats.yaml`: your highlight numbers.
7. Swap `assets/img/avatar.webp`, the logos and the favicons; update the `<title>`, `<meta description>` and the logo links in `index.html`.
8. Download the CV in each language and open it in Word; print it once to check the PDF.
9. Decide on the theme: keep the live link, or point it at your own theme repo.
10. Publish with GitHub Pages and set the custom domain.

---

## 11. Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Blank page, errors about modules | You opened `index.html` as a file. Use `python -m http.server` |
| "Could not load the CV data" | A YAML syntax error (indentation, a missing quote) or a file missing from `data_files`. The console names the file |
| A section is empty | Its YAML file is not in `data_files`, or the top-level key is misspelled (`skills:`, `projects:` and so on) |
| Text shows in English only | The `pl:` (or other language) line is missing; that is the fallback working as intended |
| Icons are missing | No internet to `code.iconify.design`, or a wrong icon name |
| A company logo is missing | The hotlinked image was blocked; the `icon` is shown instead. Save the logo into `assets/img/` and point `logo` at it |
| Theme change does not show | jsDelivr cache: open the purge link in [section 4](#4-connect-the-theme) |
| A live embed stays empty | The site forbids being framed. Use `screenshots` and `url` |
| The .docx does not download | `assets/vendor/jszip.min.js` is missing or blocked. The console says so |
| Live site did not change after a push | The change is on a branch, not on `main`; or Pages is still building (Settings → Pages shows the status) |

---

## Licence

Copyright 2026 Vizcraft.pl Jacek Jabłonowski, licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for third-party software.

"Vizcraft" and the Bar V logo are trademarks of Vizcraft.pl Jacek Jabłonowski and are not licensed under Apache-2.0.

The personal content (CV text and data in `assets/data`, the photograph and the project screenshots) is not covered by the licence: all rights reserved.

## Credits

Theme: [vizcraft-theme](https://github.com/vizcraftpl/vizcraft-theme). Vendored libraries: [js-yaml](https://github.com/nodeca/js-yaml) (MIT) and [JSZip](https://stuk.github.io/jszip/) (MIT or GPLv3), with their licences in `assets/vendor/`.
## CV download and print
`assets/js/cv-export.js` builds an ATS-friendly .docx in the browser from the YAML (in the language the page is showing) and a clean print/PDF page from the same content. JSZip is vendored in `assets/vendor/` and loaded only when downloading. `ats_docx.py` is the original command-line version of the same layout.

## Deploying to OVH (GitHub Actions)
`.github/workflows/deploy-ovh.yml` checks local links, then uploads the site to the OVH hosting over SFTP on every push to `main`. It skips `CNAME`, `readme.md`, `ats_docx.py`, `.vscode/` and dotfiles. Set up once:

1. Repo **Settings > Environments**: create `production` (optionally require a reviewer).
2. In that environment add secrets `OVH_FTP_HOST` (the SFTP host, no `sftp://` needed), `OVH_FTP_USER`, `OVH_FTP_PASSWORD`. These are this site's own login, not shared with other repos.
3. Variables: `OVH_REMOTE_DIR` (default `www`, the web root), `OVH_HOME_DIR` (your OVH home, e.g. `/homez.XXX/login`; leave empty to use the login directory), `OVH_SFTP_PORT` (default `22`), `OVH_KNOWN_HOSTS` (host key lines, optional).
4. **Actions > Deploy to OVH > Run workflow** with *dry run* on, then off. Pushes to `main` deploy from then on.

Pushes never delete remote files. To clear files that are not in the repo, run by hand with *delete_remote* on, after a dry run and a backup.

## Deploying to a second OVH hosting (other domain)
`.github/workflows/deploy-ovh2.yml` publishes the same site to a second OVH hosting over SFTP (lftp), into `www/`, on every push to `main` or by hand. It does not touch the first hosting (`deploy-ovh.yml`) or GitHub Pages. Before uploading it copies the site to a temporary folder without `.git`, `.github`, `readme.md`, `ats_docx.py`, `CNAME` and similar, rewrites the `vizcraft.pl` canonical, `og:url` and `og:image` links to the new domain, and makes sure `.htaccess` forces HTTPS. Pushes never delete remote files.

GitHub, once (repo **Settings > Secrets and variables > Actions**; repository-level or in the `production` environment both work, but not in another repo or the organization without access):

1. Secrets: `OVH2_FTP_HOST`, `OVH2_FTP_USER`, `OVH2_FTP_PASSWORD` (the second hosting's own SFTP login; OVH's FTP port rejected FTPS).
2. Variable: `OVH2_SITE_URL`, for example `https://example.com` (no trailing path). Optional: `OVH2_HOME_DIR` (e.g. `/homez.XXX/login`), `OVH2_REMOTE_DIR` (default `www`), `OVH2_SFTP_PORT` (default `22`).
3. **Actions > Deploy to OVH (second hosting) > Run workflow** with *dry run* on, check the log, then run again with it off.

OVH, once (OVH Manager):

1. **Web Cloud > Hosting > Multisite > Add a domain**: add the new domain, root folder `www`. Tick *SSL* and *CDN* only if the plan offers them.
2. **Hosting > Multisite**: enable **SSL** (free Let's Encrypt) for the domain, then wait for it to turn green.
3. **DNS zone** of the domain: set the `A` record (and `AAAA`) to the IPs shown on the hosting's **General information** page. Remove the old `A`/`AAAA` for the same name first.
4. Under **FTP - SSH**, check the SFTP login works (SSH access is enabled on the plan). Allow a few hours for DNS and SSL.

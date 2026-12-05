// ATS-friendly CV straight from the YAML, in the language the page is showing.
//   downloadCv(cv) builds a .docx in the browser (JSZip, loaded only when needed)
//   printCv(cv)    opens the same content as a plain black-on-white page in the print dialog (save as PDF there)
// The layout follows ats_docx.py: name and contact line, then Summary, Skills, Experience, Education,
// Certifications, Projects, Languages. Real headings and bullet lists, no tables, no images.
import { t, getLang } from './i18n.js';

// ── 1. A plain model both outputs share ─────────────────────
function buildModel(cv) {
  const label = (key, fallback) => t(cv.section_labels?.[key]) || fallback;
  const contact = cv.contact ?? {};
  const contactParts = ['phone', 'email', 'location', 'linkedin', 'github', 'website']
    .map((k) => {
      const c = contact[k];
      if (!c) return '';
      // Full addresses read better to ATS parsers than @handles
      return c.href?.startsWith('http') ? c.href.replace(/^https?:\/\//, '') : t(c.value);
    })
    .filter(Boolean);

  const sections = [];

  const summary = t(cv.professional_summary).trim();
  if (summary) sections.push({ title: label('summary', 'Summary'), blocks: [{ type: 'text', text: summary }] });

  // Skills: soft skills first, then languages, then the technical ones (same order as the site)
  const cats = Object.entries(cv.skills ?? {}).map(([key, cat]) => ({
    soft: cat.type === 'soft',
    block: { type: 'kv', key: t(cat.name) || key, value: (cat.subskills ?? []).map(t).filter(Boolean).join(', ') },
  })).filter((c) => c.block.value);
  const languages = Object.values(cv.languages ?? {})
    .map((l) => [t(l.name), t(l.proficiency)].filter(Boolean).join(' - ')).filter(Boolean).join(', ');
  const skills = [
    ...cats.filter((c) => c.soft).map((c) => c.block),
    ...(languages ? [{ type: 'kv', key: label('languages', 'Languages'), value: languages }] : []),
    ...cats.filter((c) => !c.soft).map((c) => c.block),
  ];
  if (skills.length) sections.push({ title: label('skills', 'Skills'), blocks: skills });

  // One entry per position, each repeating the company, so an ATS never has to guess which employer a role belongs to:
  //   Job Title                          Month Year – Month Year
  //   Company | Location
  //   • bullets
  const range = (start, end) => [t(start), t(end)].filter(Boolean).join(' – ');
  const jobs = (cv.experience ?? []).flatMap((job) => {
    const employer = [t(job.company), t(job.location)].filter(Boolean).join(' | ');
    const positions = job.positions?.length ? job.positions : [{ job_title: '', start_date: job.start_date, end_date: job.end_date }];
    return positions.flatMap((pos) => [
      { type: 'row', left: t(pos.job_title) || t(job.company), right: range(pos.start_date, pos.end_date), bold: true },
      { type: 'sub', text: employer },
      ...(pos.responsibilities ?? []).map((r) => ({ type: 'bullet', text: t(r) })),
    ]);
  });
  if (jobs.length) sections.push({ title: label('experience', 'Experience'), blocks: jobs });

  const certs = (cv.certifications ?? []).flatMap((c) => {
    const blocks = [{ type: 'row', left: t(c.name), right: t(c.date), bold: true }];
    if (c.issuer) blocks.push({ type: 'sub', text: c.issuer });
    return blocks;
  });
  if (certs.length) sections.push({ title: label('certifications', 'Awards & Certifications'), blocks: certs });

  const projects = (cv.projects ?? []).filter((p) => p.ats !== false).flatMap((p) => {
    const blocks = [{ type: 'row', left: p.name, right: p.url ?? '', bold: true }];
    const d = t(p.description).trim();
    if (d) blocks.push({ type: 'text', text: d });
    if (p.technologies?.length) blocks.push({ type: 'kv', key: label('technologies', 'Technologies'), value: p.technologies.join(', ') });
    return blocks;
  });
  if (projects.length) sections.push({ title: label('projects', 'Projects'), blocks: projects });

  const edu = (cv.education ?? []).flatMap((e) => {
    const blocks = [{ type: 'row', left: t(e.degree), right: String(e.year ?? ''), bold: true }];
    const sub = [e.institution, e.location].filter(Boolean).join('  |  ');
    if (sub) blocks.push({ type: 'sub', text: sub });
    return blocks;
  });
  if (edu.length) sections.push({ title: label('education', 'Education'), blocks: edu });

  return { name: t(cv.name), contact: contactParts.join(' | '), sections, footnote: t(cv.gdpr_clause).trim() };
}

const fileBase = (cv) => `${t(cv.name).replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_')}_CV_${getLang()}`;

// ── 2. .docx ────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TAB_POS = 9458;   // right edge of the text area on A4 with 0.85" margins, in twips

const run = (text, { b, i, size, color } = {}) =>
  `<w:r><w:rPr>${b ? '<w:b/>' : ''}${i ? '<w:i/>' : ''}${color ? `<w:color w:val="${color}"/>` : ''}${size ? `<w:sz w:val="${size * 2}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
const tab = '<w:r><w:tab/></w:r>';
const para = (inner, pPr = '') => `<w:p><w:pPr>${pPr}</w:pPr>${inner}</w:p>`;

function blockXml(b) {
  switch (b.type) {
    case 'text': return para(run(b.text, { size: 10.5 }), '<w:spacing w:after="60"/>');
    case 'kv': return para(run(`${b.key}: `, { b: true, size: 10.5 }) + run(b.value, { size: 10.5 }), '<w:spacing w:after="40"/>');
    case 'row':
      return para(run(b.left, { b: b.bold, size: b.bold ? 11 : 10.5 }) + (b.right ? tab + run(b.right, { i: true, size: 10, color: '595959' }) : ''),
        `<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="${TAB_POS}"/></w:tabs><w:spacing w:before="100" w:after="20"/>`);
    case 'sub': return para(run(b.text, { i: true, size: 10, color: '595959' }), '<w:keepNext/><w:spacing w:after="40"/>');
    case 'bullet': return para(run(b.text, { size: 10.5 }), '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="40"/>');
    default: return '';
  }
}

function documentXml(model) {
  const body = [
    para(run(model.name, { b: true, size: 20 }), '<w:jc w:val="center"/><w:spacing w:after="80"/>'),
    model.contact ? para(run(model.contact, { size: 10 }), '<w:jc w:val="center"/><w:spacing w:after="120"/>') : '',
    ...model.sections.flatMap((s) => [
      para(run(s.title.toUpperCase()), '<w:pStyle w:val="Heading1"/>'),
      ...s.blocks.map(blockXml),
    ]),
    model.footnote ? para(run(model.footnote, { i: true, size: 8, color: '595959' }), '<w:spacing w:before="240"/>') : '',
  ].join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1224" w:bottom="1080" w:left="1224" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="252" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="AAAAAA"/></w:pBdr><w:spacing w:before="220" w:after="60"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="1F497D"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:style>
</w:styles>`;

const NUMBERING = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="260"/></w:pPr></w:lvl></w:abstractNum>
<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
</w:numbering>`;

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>`;
const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
const DOC_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`;

let zipLib;
function loadJsZip() {
  if (globalThis.JSZip) return Promise.resolve(globalThis.JSZip);
  zipLib ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'assets/vendor/jszip.min.js';
    s.onload = () => resolve(globalThis.JSZip);
    s.onerror = () => reject(new Error('Could not load JSZip'));
    document.head.append(s);
  });
  return zipLib;
}

export async function buildDocx(cv) {
  const JSZip = await loadJsZip();
  const zip = new JSZip();
  zip.file('[Content_Types].xml', CONTENT_TYPES);
  zip.file('_rels/.rels', ROOT_RELS);
  zip.file('word/document.xml', documentXml(buildModel(cv)));
  zip.file('word/styles.xml', STYLES.replace('w:val="en-US"', `w:val="${getLang() === 'pl' ? 'pl-PL' : 'en-US'}"`));
  zip.file('word/numbering.xml', NUMBERING);
  zip.file('word/_rels/document.xml.rels', DOC_RELS);
  return zip.generateAsync({
    type: 'blob', compression: 'DEFLATE',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

export async function downloadCv(cv) {
  const blob = await buildDocx(cv);
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${fileBase(cv)}.docx` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

// ── 3. Print / save as PDF ──────────────────────────────────
function printHtml(model) {
  const block = (b) => {
    switch (b.type) {
      case 'text': return `<p>${esc(b.text)}</p>`;
      case 'kv': return `<p><b>${esc(b.key)}:</b> ${esc(b.value)}</p>`;
      case 'row': return `<div class="row${b.bold ? ' strong' : ''}"><span>${esc(b.left)}</span><i>${esc(b.right)}</i></div>`;
      case 'sub': return `<p class="sub">${esc(b.text)}</p>`;
      case 'bullet': return `<li>${esc(b.text)}</li>`;
      default: return '';
    }
  };
  const sections = model.sections.map((s) => {
    let html = '';
    let inList = false;
    for (const b of s.blocks) {
      if (b.type === 'bullet' && !inList) { html += '<ul>'; inList = true; }
      if (b.type !== 'bullet' && inList) { html += '</ul>'; inList = false; }
      html += block(b);
    }
    if (inList) html += '</ul>';
    return `<h2>${esc(s.title)}</h2>${html}`;
  }).join('');
  return `<!DOCTYPE html><html lang="${getLang()}"><head><meta charset="utf-8"><title>${esc(model.name)}</title><style>
    @page { size: A4; margin: 16mm 18mm; }
    body { font: 10.5pt/1.4 Calibri, Arial, sans-serif; color: #000; margin: 0; }
    h1 { text-align: center; font-size: 20pt; margin: 0 0 4px; }
    .contact { text-align: center; font-size: 10pt; margin-bottom: 8px; }
    h2 { font-size: 11pt; color: #1f497d; border-bottom: 1px solid #aaa; margin: 14px 0 4px; padding-bottom: 1px; text-transform: uppercase; break-after: avoid; }
    p { margin: 0 0 3px; } .sub { font-style: italic; color: #595959; font-size: 10pt; }
    .row { display: flex; justify-content: space-between; gap: 12px; margin-top: 6px; break-after: avoid; }
    .row.strong span { font-weight: 700; font-size: 11pt; } .row i { color: #595959; font-size: 10pt; text-align: right; }
    .gdpr { margin-top: 16px; font-size: 8pt; font-style: italic; color: #595959; }
    ul { margin: 2px 0 4px; padding-left: 18px; } li { margin-bottom: 2px; }
  </style></head><body><h1>${esc(model.name)}</h1><div class="contact">${esc(model.contact)}</div>${sections}${model.footnote ? `<p class="gdpr">${esc(model.footnote)}</p>` : ''}</body></html>`;
}

export function printCv(cv) {
  const frame = Object.assign(document.createElement('iframe'), { title: 'CV' });
  Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.append(frame);
  frame.srcdoc = printHtml(buildModel(cv));
  frame.onload = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 60000);
  };
}

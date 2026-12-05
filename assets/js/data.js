// Loads the CV from YAML. settings.yaml lists the other files; all are merged into one object.
const DATA_DIR = 'assets/data';

async function fetchYaml(file) {
  const res = await fetch(`${DATA_DIR}/${file}`);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return globalThis.jsyaml.load(await res.text()) ?? {};
}

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

function merge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    target[key] = isObject(value) && isObject(target[key]) ? merge(target[key], value) : value;
  }
  return target;
}

export async function loadCv() {
  const settings = await fetchYaml('settings.yaml');
  const parts = await Promise.all((settings.data_files ?? []).map(fetchYaml));
  return parts.reduce(merge, structuredClone(settings));
}

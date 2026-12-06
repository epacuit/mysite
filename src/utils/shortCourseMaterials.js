// This module is also used by the browser-based local editor.
export const materialFormats = {
  pdf: 'PDF', ipynb: 'IPYNB', ppt: 'PPT', pptx: 'PPTX', odp: 'ODP',
};

function formatOf(pathname) {
  const ext = /\.([a-z0-9]+)$/i.exec(pathname)?.[1].toLowerCase();
  return Object.hasOwn(materialFormats, ext) ? materialFormats[ext] : '';
}

// Local names are relative to data/<school>/<year>/<course>. A site-root
// /api/files/ URL can refer to a paper already stored elsewhere in data/.
export function materialTarget(value, folder) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const href = value.trim();
  if (/^[\w+.-]+:/.test(href)) {
    if (!/^https?:\/\//i.test(href) || !URL.canParse(href)) return null;
    return { href, format: formatOf(new URL(href).pathname) };
  }
  if (href.startsWith('//') || /[\\\u0000-\u001f]/.test(href)) return null;
  const [, raw, suffix] = href.match(/^([^?#]*)(.*)$/);
  const shared = raw.startsWith('/api/files/');
  if (raw.startsWith('/') && !shared) return { href, format: formatOf(raw) };
  const relative = shared ? raw.slice('/api/files/'.length) : raw.replace(/^\.\//, '');
  let parts;
  try { parts = relative.split('/').map(decodeURIComponent); } catch { return null; }
  if (parts.some(p => !p || p === '.' || p === '..' || /[\\/\u0000-\u001f]/.test(p))) return null;
  const format = formatOf(parts.at(-1));
  if (!format) return null;
  const dataPath = shared ? parts.join('/') : folder + '/' + parts.join('/');
  const url = '/api/files/' + dataPath.split('/').map(encodeURIComponent).join('/') + suffix;
  const courseFile = dataPath.startsWith(folder + '/') ? dataPath.slice(folder.length + 1) : null;
  return { href: url, format, dataPath, courseFile };
}

export function courseMaterials(data, folder) {
  const results = [];
  if (data.file) {
    const target = materialTarget(data.file, folder);
    if (target) {
      const label = typeof data.file_label === 'string' && data.file_label.trim();
      const fallback = target.format === 'IPYNB' ? 'Jupyter notebook' : target.format ? 'Slides' : 'Lecture material';
      results.push({ ...target, label: label || fallback });
    }
  }
  for (const row of Array.isArray(data.materials) ? data.materials : []) {
    const target = materialTarget(row?.href, folder);
    if (target && typeof row.label === 'string' && row.label.trim()) results.push({ ...target, label: row.label.trim() });
  }
  return results;
}

export function courseMaterialErrors(data, folder) {
  const errors = [];
  if (data.file && !materialTarget(data.file, folder)) errors.push('Choose a supported primary file or enter a full web address.');
  if (data.file_label != null && typeof data.file_label !== 'string') errors.push('file_label must be text.');
  if (data.materials == null) return errors;
  if (!Array.isArray(data.materials)) return [...errors, 'materials must be a YAML list.'];
  for (const [index, row] of data.materials.entries()) {
    if (typeof row?.label !== 'string' || !row.label.trim() || !materialTarget(row.href, folder))
      errors.push(`Material ${index + 1} needs a label and a course filename, site path, or http(s) URL.`);
  }
  return errors;
}

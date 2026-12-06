// Used by the local editor and by the content check for hand-edited YAML.
export function resourceErrors(data) {
  const errors = [];
  if (data.front_page != null && typeof data.front_page !== 'boolean')
    errors.push('front_page must be true or false.');
  if (data.bibtex != null && typeof data.bibtex !== 'string')
    errors.push('bibtex must be a text field.');
  if (data.display_citation != null && typeof data.display_citation !== 'string')
    errors.push('display_citation must be a text field.');
  if (data.links == null) return errors;
  if (!Array.isArray(data.links)) return [...errors, 'links must be a YAML list.'];
  for (const [i, row] of data.links.entries()) {
    if (typeof row?.label !== 'string' || !row.label.trim() || !URL.canParse(row?.url) ||
      !['https:', 'http:'].includes(new URL(row.url).protocol)) {
      errors.push(`Link ${i + 1} needs display text and a full http or https URL.`);
    }
  }
  return errors;
}

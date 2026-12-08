const typeOptions = [
  { key: 'book', filterLabel: 'Books', itemLabel: 'Book' },
  { key: 'journal', filterLabel: 'Articles', itemLabel: 'Journal article' },
  { key: 'chapter', filterLabel: 'Chapters', itemLabel: 'Book chapter' },
  { key: 'proceedings', filterLabel: 'Proceedings', itemLabel: 'Proceedings' },
  { key: 'encyclopedia', filterLabel: 'Encyclopedia', itemLabel: 'Encyclopedia entry' },
  { key: 'manuscript', filterLabel: 'Working papers', itemLabel: 'Working paper' },
];
const typeLabels = Object.fromEntries(typeOptions.map(option => [option.key, option.itemLabel]));
const topicOptions = ['Logic', 'Game Theory', 'Social Choice Theory'];

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function processMarkdown(text) {
  return cleanText(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function getPdfUrl(pub) {
  const file = pub.frontmatter.file;
  if (!file) return null;
  if (typeof file === 'string' && /^(?:https?:\/\/|\/)/.test(file)) return file;

  const parts = pub.file.split('/');
  const pubsIndex = parts.indexOf('pubs');
  const relativeDirectory = parts.slice(pubsIndex + 1, -1).join('/');
  let filename;

  if (typeof file === 'object' && file.name) filename = file.name;
  else if (file === true) filename = parts.at(-1).replace(/\.md$/, '.pdf');
  else if (typeof file === 'string') filename = file;
  else return null;

  const relativePath = relativeDirectory ? `${relativeDirectory}/${filename}` : filename;
  return `/api/files/pubs/${relativePath}`;
}

function removeRepeatedTitle(citation, title) {
  if (!citation || !title) return citation;
  const titleIndex = citation.toLocaleLowerCase().indexOf(title.toLocaleLowerCase());
  if (titleIndex === -1) return citation;
  const afterTitle = citation.slice(titleIndex + title.length).replace(/^[\s,.;:–—-]+/, '').trim();
  return afterTitle || citation;
}

function appendYear(text, year) {
  if (!year) return text;
  if (!text) return String(year);
  return new RegExp(`\\b${year}\\b`).test(text) ? text : `${text}, ${year}`;
}

function getPublicationDetails(frontmatter) {
  if (cleanText(frontmatter.display_citation)) return processMarkdown(frontmatter.display_citation);
  const year = Number(frontmatter.year);
  const citation = cleanText(frontmatter.citation);

  if (frontmatter.type === 'journal') {
    const journal = cleanText(frontmatter.journal) || citation;
    const volume = cleanText(String(frontmatter.volume ?? ''));
    const number = cleanText(String(frontmatter.number ?? ''));
    const pages = cleanText(String(frontmatter.pages ?? ''));
    const details = [];
    if (journal) details.push(`<em>${processMarkdown(journal)}</em>`);
    if (volume) details.push(processMarkdown(number ? `${volume}(${number})` : volume));
    if (pages) details.push(`pp. ${processMarkdown(pages)}`);
    return appendYear(details.join(', '), year);
  }

  let details = citation;
  if (frontmatter.type === 'book') {
    details = cleanText(frontmatter.publisher) || removeRepeatedTitle(citation, cleanText(frontmatter.title));
  } else if (!details) {
    details = cleanText(frontmatter.bookname) || cleanText(frontmatter.publisher);
  }

  return appendYear(processMarkdown(details), year);
}

function normalizeAuthorsForBibtex(authors) {
  return cleanText(authors).replace(/, and/g, ' and').replace(/,/g, ' and');
}

function generateBibtex(frontmatter) {
  if (cleanText(frontmatter.bibtex)) return frontmatter.bibtex.trim();
  const authors = normalizeAuthorsForBibtex(frontmatter.authors);
  const authorSurnames = authors.split(' and ').map(author => author.trim().split(/\s+/).at(-1));
  const citationKey = `${authorSurnames.join('')}${frontmatter.year}`;
  const bibtexTypes = {
    book: '@book',
    chapter: '@incollection',
    encyclopedia: '@incollection',
    journal: '@article',
    manuscript: '@misc',
    proceedings: '@inproceedings',
  };
  const fields = [
    `  author = {${authors}}`,
    `  title = {${frontmatter.title}}`,
  ];

  if (frontmatter.bookname) fields.push(`  booktitle = {${frontmatter.bookname}}`);
  if (frontmatter.journal) fields.push(`  journal = {${frontmatter.journal}}`);
  if (frontmatter.publisher) fields.push(`  publisher = {${frontmatter.publisher}}`);
  if (frontmatter.volume) fields.push(`  volume = {${frontmatter.volume}}`);
  if (frontmatter.number) fields.push(`  number = {${frontmatter.number}}`);
  if (frontmatter.pages) fields.push(`  pages = {${frontmatter.pages}}`);
  fields.push(`  year = {${frontmatter.year}}`);

  return `${bibtexTypes[frontmatter.type] || '@misc'}{${citationKey},\n${fields.join(',\n')}\n}`;
}

function getPublicationResources(pub) {
  const data = pub.frontmatter;
  return [
    { label: 'PDF', url: getPdfUrl(pub), kind: 'pdf' },
    { label: 'Publisher', url: data.publisherlink },
    { label: 'Preprint', url: data.preprintlink },
    { label: 'Code', url: data.code },
    { label: data.type === 'book' ? 'Book website' : 'Website', url: data.website, note: cleanText(data.website_note) },
    ...(data.links || []),
  ].filter(resource => resource?.url && resource?.label);
}

function getHomepageLink(pub) {
  const data = pub.frontmatter.frontpage_data?.[0];
  if (data?.use_website_link && pub.frontmatter.website) return pub.frontmatter.website;
  if (data?.use_publisher_link && pub.frontmatter.publisherlink) return pub.frontmatter.publisherlink;
  if (data?.use_preprint_link && pub.frontmatter.preprintlink) return pub.frontmatter.preprintlink;
  if (data?.icon === 'pdf') return getPdfUrl(pub);
  return null;
}

function resourceHref(url, siteOrigin) {
  return url?.startsWith(siteOrigin + '/') ? url.slice(siteOrigin.length) : url;
}

function publicationAnchor(file) {
  return 'paper-' + file.split('/pubs/').at(-1).replace(/\.md$/, '');
}

export { cleanText, generateBibtex, getHomepageLink, getPdfUrl, getPublicationDetails,
  getPublicationResources, processMarkdown, publicationAnchor, resourceHref, topicOptions, typeLabels, typeOptions };

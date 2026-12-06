export function getCourseFileUrl(file) {
  if (typeof file !== 'string' || file.trim() === '') return null;

  const value = file.trim();
  if (/^https?:\/\//.test(value) || value.startsWith('/api/files/courses/')) return value;

  return `/api/files/courses/${value.replace(/^\.\//, '').replace(/^\//, '')}`;
}

export function getCourseWebsite(data) {
  const first = data.website?.[0];
  return first?.www || first?.link || null;
}

export function getTeachingSemesters(today = new Date()) {
  const year = today.getFullYear();
  return today.getMonth() >= 4
    ? [`Fall ${year}`, `Spring ${year + 1}`]
    : [`Spring ${year}`, `Fall ${year - 1}`];
}

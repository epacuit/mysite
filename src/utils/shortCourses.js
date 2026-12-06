import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { dataRoot } from './safeDataPath.js';
import { courseMaterials } from './shortCourseMaterials.js';

export function shortCourseFolder(school, year, slug) {
  if (!['esslli','nasslli'].includes(school) || !/^\d{4}$/.test(year) || !/^[\w-]+$/.test(slug || '')) return null;
  return [school, year, slug].join('/');
}

export async function loadShortCourse(folder) {
  async function read(name) {
    try {
      const { data, content } = matter(await fs.readFile(path.join(dataRoot, folder, name + '.md'), 'utf8'));
      return { data, content, materials: courseMaterials(data, folder) };
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
      throw error;
    }
  }
  const index = await read('index');
  if (!index) return null;
  const days = await Promise.all([1,2,3,4,5].map(async day => {
    const entry = await read('day' + day);
    return entry && { ...entry, day };
  }));
  const lectures = days.filter(Boolean);
  const files = new Set();
  for (const entry of [index, ...lectures]) {
    for (const material of entry.materials) if (material.courseFile) files.add(material.courseFile);
  }
  return { ...index, lectures, files: [...files] };
}

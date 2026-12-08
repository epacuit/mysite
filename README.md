# Eric Pacuit's academic website

Source for [pacuit.org](https://pacuit.org), built with Astro and deployed automatically by Netlify from the `main` branch.

Most routine updates do not require changing Astro code. Courses and publications are Markdown files, announcements and tutorials are YAML files, and the archive of earlier courses is a CSV file.

## Quick start

Requirements:

- Node.js 22.12 or newer
- npm
- Git

Install the exact dependency versions recorded in `package-lock.json`:

```bash
npm ci
```

Start the local development server:

```bash
npm run dev
```

Astro prints the local URL, normally <http://localhost:4321>. Keep that terminal open while editing; the browser refreshes when a file changes. Stop the server with `Ctrl+C`.

If Astro was started as a managed background process, stop it with:

```bash
npm run astro -- dev stop
```

Before publishing, validate the content and create a production build:

```bash
npm run check
```

## Local site editor

The private editor lives in the Git-ignored `scripts/manager/` folder on this computer. The launch command requires that local folder.

From this directory, run:

```bash
npm run manage
```

Open the **Site editor** address printed in the terminal, normally <http://127.0.0.1:4330/manage/>. The same server provides the local website preview. Stop it with `Ctrl+C`.

| Section | What you can do |
| --- | --- |
| Papers | Search by title, author, year or venue. Review homepage placement, displayed citations, abstracts and resource links. Filter for missing PDFs or abstracts, or for repeated BibTeX keys. |
| Teaching | Edit UMD course descriptions, semesters, websites, syllabi and extra links. Choose **Earlier institutions** to edit the existing CSV archive. |
| Short courses | Edit an ESSLLI or NASSLLI course, then select a lecture in the preview to edit its notes or slides. |
| Homepage | Review featured papers and courses alongside visible announcements. Open an entry to change it, or choose **Hidden announcements** to bring one back. |

**View live inventory** reads the published page from pacuit.org on demand. The main inventory reads your local files. An entry's **Local page** link opens the actual Astro rendering of the saved content. The editor works offline for local edits.

**To correct a citation**, open the paper. Edit its bibliographic details for the standard formatting, or enter a **Displayed citation override** to supply the exact venue line, including the year. Under **BibTeX**, paste a complete entry or use the generated citation as a starting point. Clearing the custom entry restores automatic generation.

**To feature an entry**, select **Featured on front page**. For papers, use **Homepage display settings** to set the blurb and title link. Featured UMD courses link to their course descriptions. The Homepage view lists the resulting selections.

**To attach a PDF**, choose an existing file in the PDF field, enter its URL, or use **Add a PDF to this folder**. Uploading copies the file into the repository immediately. **Save locally** writes the reference into the selected entry. Course website and syllabus lists have move buttons. Their first entries supply the main public buttons.

Saves go to the existing Markdown/YAML or CSV source. The editor detects edits made to the same file since you opened it. Review your Git diff, run `npm run check`, then commit and push when ready to publish. The editor starts only with `npm run manage`. Its save and upload routes are absent from the deployed site.

## The usual update workflow

1. Run `git status` and make sure you understand any existing changes.
2. Run `npm run dev` and open the local URL.
3. Edit the relevant file under `data/`, `public/`, or `src/`.
4. Run `npm run validate` for a quick content check.
5. Review the site locally.
6. Run `npm run check` for the final validation and production build.
7. Review `git diff` and `git status`.
8. Commit and push to `main`. Netlify deploys the pushed commit automatically.

Example publishing commands:

```bash
git add -p
git add path/to/any-intended-new-file
git status
git commit -m "Update website content"
git push origin main
```

Add only files that belong in the update. In particular, check untracked files before using `git add -A`.

## Pages CMS content editor

[Pages CMS](https://app.pagescms.org) provides private, form-based editors for publications, regular teaching courses, and homepage announcements. Its configuration is `.pages.yml`; it does not add an admin page or any CMS code to the public website. ESSLLI and other short-course materials are intentionally excluded.

After `.pages.yml` has been committed and pushed to GitHub:

1. Open [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub.
2. Install the Pages CMS GitHub App with access limited to this website repository.
3. Select the repository and the `main` branch, then choose **Publications**, **Teaching courses**, or **Homepage announcements**.
4. Edit the content and save. In Publications, search for a year such as `2025` or sort by **Featured on front page**. In Homepage announcements, drag entries into the desired display order and use **Show on homepage** to hide stale items without deleting them.
5. Pages CMS commits the Markdown change to GitHub. Netlify then rebuilds the site.

The **Publication PDF** field can select an existing PDF or upload a new one. PDFs are stored below `data/pubs/` and served through `/api/files/pubs/`. Uploads are limited to `.pdf` files and their filenames are made URL-safe.

The **Syllabus PDF** field works the same way for regular teaching courses. Put the current course website and syllabus first because the public course pages use the first entry for their main buttons. Course descriptions are edited as Markdown in the **Course description** field.

Direct editing remains fully supported. Before editing locally after using Pages CMS, run `git pull`. After a direct edit is pushed, Pages CMS reads the new GitHub version. Avoid editing the same publication in Pages CMS and locally at the same time, since that can create an ordinary Git conflict.

Pages CMS is configured with content merging enabled so additional frontmatter fields added by hand are preserved. The local validator also checks that the required CMS editors and upload sources remain configured.

## Where things live

| What you want to update | File or directory |
| --- | --- |
| Announcements on the home page | `data/announcements.yaml` |
| Recent publications on the home page | Publication Markdown files in `data/pubs/` |
| Full publications list | `data/pubs/*.md` |
| Epistemic Game Theory lecture slides | Titles and display order in `data/epistemic-game-theory-slides.yaml`, PDFs in `public/books/epistemic-game-theory/slides/` |
| UMD courses | `data/courses/*.md` |
| Course syllabi | `data/courses/*.pdf` |
| Earlier courses at other institutions | `data/past_courses.csv` |
| ESSLLI/NASSLLI short courses and slides | `data/esslli/` and `data/nasslli/` |
| Tutorial links | `data/tutorials.yaml` |
| Profile, research interests, featured projects, and bio | `src/pages/index.astro` |
| Software page | `src/pages/software.astro` |
| Navigation and shared page layout | `src/layouts/Layout.astro` |
| Images used by the site | `public/images/` |
| Site-wide styles | `src/styles/global.css` |

## Announcements

Edit `data/announcements.yaml`. Add new announcements near the top of the file so the visible list stays in the order you want:

```yaml
- text: 'Talk at [Conference Name](https://example.org), October 12, 2026'
  type: talk
  posted: "2026-09-01"
  show: true
```

- `text` is required and supports inline Markdown, including `**bold**`, `*italics*`, and `[link text](https://example.org)`.
- `posted` displays the **NEW** badge for 30 days. The badge disappears automatically.
- `type` is optional and defaults to `general`. Supported types are `talk`, `course`, `conference`, `workshop`, and `general`.
- `show: true` displays the announcement. Change it to `show: false` whenever you decide that the announcement is stale.
- `new_until` can override the normal 30-day **NEW** period when needed.

Hidden announcements stay in the YAML file but do not appear anywhere on the public website. There is no public announcement archive. Aim for roughly the same number of visible announcements as recent publications—currently about ten.

The type can be omitted whenever no category fits:

```yaml
- text: 'A general piece of news'
  posted: "2027-01-01"
  show: true
```

Use quotes around announcement text, especially when it contains punctuation such as colons.

## Courses

Each UMD course is a Markdown file in `data/courses/`. The filename becomes the page URL. For example, `programming-for-ai-1.md` becomes `/courses/programming-for-ai-1`.

Start by copying a similar course file and use this structure:

```markdown
---
title: Programming for AI 1
short_name: Programming for AI 1
course_number: PHIL 121
level: Undergraduate
current_semester: Fall 2026
website:
  - sem: Fall 2026
    www: https://example.org/course
syllabus:
  - sem: Fall 2026
    file: syl-hcai121-programming-ai-1.pdf
comment: This is the first course in the technical core sequence.
past_semesters:
  - sem: Fall 2025
    www: https://example.org/older-course
---

Write the course description here using Markdown.
```

Important details:

- `level` must contain exactly `Undergraduate` or `Graduate` so the course appears in the correct list.
- Use semester names such as `Fall 2026` or `Spring 2027`.
- Put the current website and syllabus first; the course cards use the first entry.
- Put syllabus PDFs directly in `data/courses/` and use only the filename in `file`.
- Leave `file` blank, or omit the `syllabus` section, when no syllabus is available.
- The Teaching page determines the current academic-year sections from today's date and displays courses whose `current_semester` matches those sections.
- Older institutions and courses that do not need their own description page belong in `data/past_courses.csv`.

## Publications

Each publication is one Markdown file directly inside `data/pubs/`. Keeping the metadata files in this single directory lets Pages CMS display every publication in one sortable, searchable list. PDF files may remain in subdirectories such as `journal/`, `chapter/`, and `proceedings/`; the `type` field records the publication type.

Minimal example:

```markdown
---
title: "Title of the Paper"
authors: Coauthor One and Eric Pacuit
year: 2026
type: journal
journal: Journal Name
citation: "Journal Name, 12, pp. 1-20"
volume: 12
number: 1
pages: 1-20
file: /api/files/pubs/paper-file.pdf
publisherlink: https://doi.org/...
preprintlink: https://arxiv.org/...
code:
website:
additionaldata:
tags:
  - Logic
front_page: false
frontpage_data:
abstract: "The abstract goes here."
---
```

Allowed `type` values are:

- `book`
- `manuscript`
- `journal`
- `encyclopedia`
- `proceedings`
- `chapter`

The topic-filter tags currently recognized by the Publications page are exactly:

- `Logic`
- `Game Theory`
- `Social Choice Theory`

For a local PDF, use its download path under `/api/files/pubs/`, such as `/api/files/pubs/journal/paper-file.pdf`. The corresponding file lives under `data/pubs/`. Pages CMS writes this value automatically when a PDF is selected or uploaded. Leave `file` blank when no local PDF is available. Full `https://` URLs and the older relative-filename format remain supported when editing directly.

To feature a publication on the home page:

```yaml
front_page: true
frontpage_data:
  - icon: link
    short_blurb: "(with Coauthor One), Journal Name, 2026"
    use_publisher_link: true
    use_preprint_link: false
```

The validator checks required metadata, local PDF filenames, publication types, and topic tags.

## Short courses and course materials

Short courses use this directory structure:

```text
data/esslli/2026/course-slug/
├── index.md
├── day1.md
├── day2.md
├── day3.md
├── day4.md
├── day5.md
└── lecture-files.pdf
```

For NASSLLI, use `data/nasslli/` instead. The corresponding URL is generated automatically, for example:

```text
data/esslli/2026/course-slug/  ->  /esslli2026/course-slug
```

`index.md` contains the course-level information:

```yaml
---
title: "Course Title"
venue: City, Country
dates: August 3-7, 2026
time: 11:00-12:30
location: Room 101
school: ESSLLI 2026
school_www: https://example.org
---
```

Write the course overview below the frontmatter in `index.md`. It is visible in full until you add the first lecture. Once a `dayN.md` exists, students see the schedule with a **Course overview** disclosure above it. Each lecture has its own notes and materials. For example:

```markdown
---
lecture: 1
title: "Voting methods"
date: August 3, 2026
file: lecture-1.pdf
file_label: Lecture slides
materials:
  - label: Worked examples notebook
    href: examples.ipynb
  - label: Stable Voting
    href: https://doi.org/10.1007/s10602-022-09383-9
---

We will work through the examples together. See also [the handout](handout.pdf).
```

- Put a `materials` list in `index.md` for course-wide readings or in a day file for lecture-specific resources. List entries appear in the order you write them.
- A destination can be a course-relative filename, an existing site path such as `/api/files/pubs/journal/paper.pdf`, or a full web URL. Local files can be PDFs, Jupyter notebooks, or PowerPoint/OpenDocument presentations. Relative file links also work in Markdown notes.
- The existing `file` field supplies the first lecture link. A notebook is labeled **Jupyter notebook** automatically. Set `file_label` to **Problem set**, **Handout**, or another descriptive name for other materials.
- **Download course files** bundles files listed in the course folder's metadata, including the day files' attachments. References to external websites and files elsewhere on the site stay available as individual links.
- In the private local editor, open **Short courses**, select a course or day, and edit the Markdown and material rows. Choose a file already in the course or publication library, upload a file, or paste an address. **Save locally** writes the YAML and Markdown. `npm run validate` checks the listed local files.

## Tutorials and older courses

Tutorial links live in `data/tutorials.yaml`:

```yaml
- text: "Online notes on logic and probability"
  link: https://logic-probability.pacuit.org
  icon: link
```

The allowed icons are `link`, `pdf`, and `youtube`.

The earlier-course archive is `data/past_courses.csv`. Preserve its header row and quote fields containing commas.

## Validation commands

```bash
npm run validate  # Check content metadata and local file references
npm run build     # Create the Netlify production build
npm run check     # Run both commands
```

Validation errors stop `npm run check`. Warnings highlight likely maintenance issues—such as incomplete optional metadata or topic tags that do not match a filter—but do not stop the build.

## Updating Astro and dependencies

For routine development, use `npm ci`; it installs the versions already recorded in the lockfile.

When intentionally upgrading Astro and its official integrations:

```bash
npx @astrojs/upgrade
npm run check
```

Review major-version migration notes before publishing. Do not run `npm audit fix --force` without reviewing the proposed package downgrades or major upgrades.

## Deployment

Netlify watches the GitHub repository's `main` branch. A successful push to `main` starts a production deployment automatically; do not upload `dist/` manually.

After pushing:

1. Check the Netlify deploy log for a successful build.
2. Open [pacuit.org](https://pacuit.org) and verify the changed page.
3. If something is wrong, fix it in the repository and push another commit so the source and deployed site remain synchronized.

## Troubleshooting

### `npm run dev` hangs before printing a URL

This project is inside Dropbox. Dropbox may offload files in `node_modules`, leaving placeholders that cause Node.js to wait indefinitely. `node_modules` is disposable and is not committed to Git.

Move the stale directory out of the project and reinstall:

```bash
mv node_modules /tmp/mysite-node_modules-old
npm ci
```

### Port 4321 is already in use

Astro chooses another port and prints it in the terminal. Use the URL Astro prints, or stop the earlier server:

```bash
npm run astro -- dev stop
```

### A course or publication PDF link returns 404

Run `npm run validate`. Confirm that the metadata contains only the filename and that the PDF is in the same content directory described above.

## Files that should not be committed

These are generated or machine-specific and are already covered by `.gitignore`:

- `node_modules/`
- `dist/`
- `.astro/`
- `.netlify/`
- `.env*`
- `.DS_Store`

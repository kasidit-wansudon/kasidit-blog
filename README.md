# kasidit-blog

Personal website of Kasidit Wansudon, a full-stack developer: blog, resume, guestbook and a 3D career map. Every page is in Thai and English. Next.js 16, with posts as Markdown files and no database.

**Live:** https://kasidit-wans.com (Vercel)

## Run

Needs Node 22 (`nvm use 22`).

```bash
npm install
npm run dev -- -p 3417     # http://localhost:3417
```

Keep port 3417: the guestbook API (`../kasidit_guestbook_api`) accepts no other local address. There is no test copy of it, so a message sent from the local site appears on the live guestbook.

## Test

```bash
npm test          # post headers, links between posts, files that pages point at
npm run lint
npm run build     # also checks the types
```

## Deploy

Vercel publishes every push to `main`.

## Layout

| Path | Holds |
|---|---|
| `content/blog/*.md` | Posts in Thai |
| `content/blog/en/*.md` | The same posts in English, same file name |
| `src/app` | Pages: home, blog, resume, guestbook, cascade |
| `src/data/resume.ts` | Resume text, English and Thai |
| `src/lib/i18n.ts` | Home page text, including its own copy of the work history (`storyChapters`) |
| `public/story` | The career map, a finished build from another project |

## Good to know

- `public/og-image.png` (1200x630) is the share image of every page except the career map.
- Never edit `public/story` by hand. It is written by `npm run build` in `../../projects/career_story`; commit the result here.
- A post needs `title`, `date`, `excerpt` and `tags` at the top of the file, each on one line, with `tags` as `["one", "two"]`. The file name becomes the address: only `a-z`, `0-9` and `-`.
- A post with a future date has no page and is in no list until the first deploy on or after that date.
- The PDF resumes in `public/` are separate files. Changing `src/data/resume.ts` does not change them.
- Each job on the resume links to the career map by its start month. If you change a `start`, change `MAP_CHAPTER` in `src/app/resume/ResumeClient.tsx` too, or the link disappears.

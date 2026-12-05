# Bhaskar Barman: academic website
## Guide for anyone who wants to use this as a template:)
GitHub Pages builds this site automatically (it uses Jekyll, which GitHub runs for you).
You never need to install anything. **Upload files to GitHub and the site updates in 1–2 minutes.**

> ⚠️ This site will NOT look right if you double-click `index.html` on your computer.
> The pages are assembled by GitHub. Always check the live site after a commit.

---

## First-time setup

1. In your `my_portfolio` repo, **delete all the old files**, especially any file called `.nojekyll`.
   That file switches off the automatic building.
2. Unzip this folder and upload **everything inside it** to the repo (keep the folder structure).
   GitHub's web uploader: *Add file → Upload files → drag the folders in*.
3. Settings → Pages → Source: **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Add your photo as `assets/img/profile.jpeg`.
5. Open https://bhaskar01github.github.io/my_portfolio/ after 1–2 minutes.
   If something breaks, the **Actions** tab on GitHub shows the error.

(If you rename the repo to `bhaskar01github.github.io`, change `baseurl` in `_config.yml` to `""`.)

---

## Folder map: what goes where

| I want to…                      | Put it in…                          | Then…                                           |
|---------------------------------|-------------------------------------|-------------------------------------------------|
| Post a weekly book summary      | `_posts/`                           | nothing else, it appears automatically         |
| Add photos                      | `assets/photos/<album-name>/`       | nothing else, each folder becomes an album     |
| Add a report / thesis PDF       | `assets/notes/`                     | write the file name in `_data/notes.yml`        |
| Add a poster                    | `assets/posters/`                   | write the file name in `_data/talks.yml`        |
| Add slides                      | `assets/slides/`                    | write the file name in `_data/talks.yml`        |
| Add a news item                 | `_data/news.yml`                    | add it at the top                               |
| Change the "Now" line           | `_config.yml` → `now:`              |                                                 |
| Update the CV                   | replace `assets/cv/Bhaskar_Barman_CV.pdf` (same name) |                               |
| Edit About, research, publications | `index.html`                     |                                                 |

---

## Weekly book summary (step by step)

1. On GitHub open `_drafts/book-summary-TEMPLATE.md` and copy its contents.
2. Go to the `_posts` folder → **Add file → Create new file**.
3. Name it `YEAR-MONTH-DAY-something.md`, e.g. `2026-12-07-sapiens-week-1.md`
   (lowercase, dashes, **no spaces**, the date must be today or earlier).
4. Paste the template, fill in `title`, `book`, `author`, `week`, `takeaway`, and write below the second `---`.
5. **Commit changes**. It shows up on the Reading page and on the home page.

Keep the `book:` spelling identical every week so the summaries group together.
Writing tips for the body: `## Heading`, `**bold**`, `*italic*`, `- bullet`, `> quote`, `[link](https://...)`.

## Photos

- Make a folder per trip or month: `assets/photos/2025-sweden/`, `assets/photos/2026-sikkim-trek/` …
  The folder name becomes the album title (dashes → spaces). Newer-named folders show first.
- File name = caption: `gothenburg-archipelago.jpg` → "Gothenburg archipelago".
- Resize photos to ~1600 px wide / under 1 MB before uploading (phone photos are 3–8 MB and make the site slow).
- The latest 8 photos also appear on the home page.

## YAML files (`_data/*.yml`)

- Copy an existing block and edit it. Keep the indentation (two spaces) and the quotes `'...'`.
- Inside quotes, write an apostrophe as two: `'Master''s thesis'`.
- If the site stops updating after an edit, the Actions tab will name the line with the mistake.

# UniScope

A static Sri Lankan university programme explorer for technology students. This version covers Galle, Matara and Colombo, with two years of district cutoffs. The score checker applies the 2025/26 entry rules to both years. A historical match is a guide and does not guarantee admission.

## Local preview

Open `public/index.html` in a browser or run this from the folder containing this README.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [the local site](http://127.0.0.1:8000/). Stop the server with Control+C. No npm install, backend, API key or database is required.

## GitHub Pages

This repository includes a GitHub Actions workflow that publishes the static site in `public/` whenever changes are pushed to `main`.

1. In the repository on GitHub, open **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Push to `main` or run **Deploy to GitHub Pages** from the Actions tab.

The site will be available at `https://yasindu-tech.github.io/UniScope/` after the first successful deployment. Repository visibility and Pages availability depend on the GitHub account or organization plan; for a public repository with Pages enabled, anyone can visit the site.

## GitHub repository setup

Unzip the archive before uploading. Keep the public folder intact.

- **New repository** — Create an empty repository at [github.com/new](https://github.com/new). On the empty repository page, choose the link to upload an existing file. Drag in the contents of the UniScope folder, including the public folder, vercel.json, README.md and emblem-sources.json. Commit the upload.
- **Existing repository with other files** — Keep this project in a separate folder named UniScope. Use Add file → Upload files to upload that folder in a new branch. Review and merge the pull request. Choose UniScope as the Vercel root directory.
- **Existing standalone UniScope repository** — Compare the contents before replacing anything. Work on a branch and merge after checking the preview. If that repository already has Vercel settings, check them against the values below.

### Terminal alternative for a new, empty repository

Open Terminal in the unzipped UniScope folder. Replace YOUR-USERNAME and uniscope with the actual repository owner and name. Use your usual GitHub authentication.

```sh
git init -b main
git add .
git commit -m "Add UniScope score checker and programme explorer"
git remote add origin https://github.com/YOUR-USERNAME/uniscope.git
git push -u origin main
```

## Vercel

1. Open [Vercel New Project](https://vercel.com/new), connect GitHub and grant access to the chosen repository.
2. Import the repository. Choose the root containing vercel.json. For a standalone project, leave the default root. If you uploaded the whole UniScope folder, select that folder.
3. Use the **Other** framework preset and leave the build command empty. If necessary, enable the build command override and clear the field. The output directory is **public**, as configured in vercel.json. No environment variables are required.
4. Deploy. Open the production link and check the following before sharing it with students.

## Quick verification

- Select 2025/26, Galle, Engineering Technology, ICT and 1.6004. Leave BSc IT unchecked. Expect six university cards and nine cutoffs met, including an exact ET match at Ruhuna.
- Open a degree, verify the university emblem and check the official links. Save a programme and reload the Saved page.
- Reload /#programmes and /#compare. Check the district table and switch years. These are hash routes and require no rewrite rules.

The score stays in the current page session. Bookmarks are local to a browser and origin. Existing bookmarks on the previous site do not transfer automatically. Future changes should be committed to the GitHub repository connected to Vercel. The earlier hosted copy is separate.

## Files

| File | Purpose |
| --- | --- |
| public/index.html | Page structure, inputs and source notes |
| public/style.css, public/explorer.css, public/pages.css | Layout and responsive styling |
| public/app.js | Shared course definitions and district charts |
| public/finder.js | Subject checks, score comparisons and results |
| public/degrees.js | Programme cards, detail dialogs, navigation and bookmarks |
| public/programmes.js | Study areas, specializations and university links |
| public/cutoffs.js, public/cutoffs26.js | 2024/25 and 2025/26 cutoff data |
| public/logos, emblem-sources.json | University emblems and their sources |
| public/campus.webp | Homepage illustration |

University emblems belong to their respective institutions. UniScope is independent. Use the Sources panel for admission references and check official rules before applying.

[GitHub file upload guide](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Vercel static build settings](https://vercel.com/docs/builds/configure-a-build)

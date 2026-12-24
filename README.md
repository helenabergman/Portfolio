# Helena Bergman, portfolio

Live: https://helenabergman.github.io/Portfolio/

Plain HTML, CSS and JavaScript. No build step and no dependencies.

    index.html                 home page
    projects/<name>/           case studies: lokal-kompas, magicfit-gym, dogwalk
    style.css, script.js       shared by every page
    img/, img/work/            portrait, logo, project images (WebP, two sizes)
    posteri/                   original poster files
    fonts/                     Bricolage Grotesque (SIL Open Font License)
    404.html, sitemap.xml      used by GitHub Pages and search engines

## Preview

Run `python -m http.server` in this folder and open http://localhost:8000

## Publish

GitHub Pages serves the `main` branch from the root folder (Settings, Pages).
Every push to `main` goes live in a minute or two. After changing `style.css`
or `script.js`, raise the number in `?v=5` in the HTML files, so visitors get
the new version straight away.

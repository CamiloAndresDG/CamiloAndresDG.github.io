<div align="center">

# Camilo Andres Diaz Gomez — Portfolio

Personal site of a data engineer: experience, certifications and projects in one page.

[![Live site](https://img.shields.io/badge/live-camiloandresdg.github.io-2563eb?style=flat-square)](https://camiloandresdg.github.io)
[![Deploy](https://img.shields.io/github/actions/workflow/status/CamiloAndresDG/CamiloAndresDG.github.io/deploy.yml?branch=main&label=deploy&style=flat-square)](https://github.com/CamiloAndresDG/CamiloAndresDG.github.io/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)](License.md)

</div>

![Portfolio home page](docs/screenshot.png)

## Overview

A single-page portfolio built with React, TypeScript and Vite. It is available in English, Spanish, German and French, and has a light and a dark theme (light by default, and it remembers your choice).

## Sections

| Section | Content |
| --- | --- |
| Home | Introduction, links to my profiles and a Calendly link to book a call |
| About | Who I am and what I work on |
| Experience | Roles and companies, with what I did in each |
| Certifications | Cloud, data and language certificates with their badges |
| Latest project / Projects | Things I've built, with links to the code |
| Interests | Hobbies and passions, each with a photo carousel |
| Contact | Email, social links and a map |

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Internationalization | i18next, react-i18next |
| Map | Leaflet, react-leaflet |
| Icons | Lucide |
| Hosting | GitHub Pages, deployed with GitHub Actions |

## Project structure

```
src/
├── App.tsx          Page sections
├── components/      Header, footer, carousel, map and other shared pieces
├── hooks/           Theme and language state
├── i18n/            English, Spanish, German and French strings
└── utils/           Image helpers
public/              Logos, badges and photos
```

## Deployment

Every push to `main` runs [`deploy.yml`](.github/workflows/deploy.yml), which installs dependencies, builds the site and publishes it to GitHub Pages.

## Editing content

All visible text lives in `src/i18n/`. Each language has its own file, so a change in `en.ts` needs the same change in `es.ts`, `de.ts` and `fr.ts`.

## License

Released under the [MIT License](License.md).

## Contact

[GitHub](https://github.com/CamiloAndresDG) · [LinkedIn](https://www.linkedin.com/in/camiloandresdg/)

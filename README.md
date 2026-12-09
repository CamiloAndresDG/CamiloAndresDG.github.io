# Camilo Diaz — portfolio

Source for my personal site: [camiloandresdg.github.io](https://camiloandresdg.github.io). I'm a data engineer, and this is where I keep my experience, certifications and projects in one place.

It's a single-page site built with React, TypeScript and Vite. It comes in English, Spanish, German and French, and has a light and a dark theme (light by default, and it remembers what you pick).

## What's on the page

- **Home**: intro, links to my profiles and a Calendly link if you want to book a call.
- **About**: who I am and what I work on.
- **Experience**: where I've worked and what I did there.
- **Certifications**: cloud, data and language certificates, with their badges.
- **Latest project** and **Projects**: things I've built, with links to the code.
- **Interests**: hobbies and passions, each with a small photo carousel.
- **Contact**: email, socials and a map.

## Stack

- React 18 + TypeScript, bundled with Vite
- Tailwind CSS for styling
- Framer Motion for animation
- i18next for translations (`src/i18n`)
- Leaflet / react-leaflet for the map
- Lucide for icons

## Running it locally

You need Node 20 or newer.

```bash
git clone https://github.com/CamiloAndresDG/CamiloAndresDG.github.io.git
cd CamiloAndresDG.github.io
npm install
npm run dev
```

The dev server runs on http://localhost:5173. `npm run build` writes the production build to `dist/`, and `npm run preview` serves it.

## Project layout

```
src/
  App.tsx        page sections
  components/    header, footer, carousel, map and other shared pieces
  hooks/         theme and language state
  i18n/          en, es, de and fr strings
  utils/         image helpers
public/          logos, badges and photos
```

## Deployment

Every push to `main` triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. There's nothing to do by hand.

## Adding or changing text

All visible copy lives in `src/i18n/`. Each language has its own file, so if you edit a string in `en.ts`, make the same edit in `es.ts`, `de.ts` and `fr.ts`.

## License

MIT, see [License.md](License.md).

## Contact

- GitHub: [@CamiloAndresDG](https://github.com/CamiloAndresDG)
- LinkedIn: [camiloandresdg](https://www.linkedin.com/in/camiloandresdg/)

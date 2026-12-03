# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

## Portable source download

The separately provided **Vidora source ZIP** includes all logos, voice portraits,
artwork, and the sign-in video as local files in `public/media`. Its asset pointers
use `/media/...`, so these files load from your own host without Lovable asset
credentials. Keep the `public` directory when deploying. The regular editor/Git
download still uses Lovable-hosted media pointers; use the portable ZIP for
independent hosting.

After extracting the portable ZIP:

1. Copy `.env.example` to `.env` (it contains browser-public configuration only).
2. Install dependencies with `bun install` and start locally with `bun run dev`.
3. Deploy using a TanStack Start-compatible host and its required runtime settings.
4. Configure your production sign-in URLs in your auth settings. Account services
   still connect to the existing backend; this export does not migrate accounts,
   database data, or private server credentials.

To regenerate the portable ZIP **inside the Lovable sandbox**:
`python3 scripts/export-source.py --output /tmp/vidora-source.zip`.
The exporter verifies media sizes, excludes repository metadata, dependencies,
generated output, and private environment files, and fails on missing media.

## Stack

- TanStack Start
- TypeScript
- React
- Tailwind CSS

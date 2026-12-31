# NIMBU

**Every AI. One Universe.**  
NIMBU helps people discover AI tools, explore prompt templates, compare options, and use KITTO AI.

Live app: https://aryann09876.github.io/nimbu/nimbu.html

## What is included

- **AI tool discovery:** browse the curated directory, search by task, and filter by category, pricing, and skill level.
- **Tool details:** open official product websites and view directory notes.
- **Compare and save:** keep favourites, compare up to four tools, and save prompt templates locally.
- **Prompt Studio:** edit and copy reusable prompts.
- **KITTO AI:** chat interface powered by the Supabase Edge Function named `swift-endpoint`.
- **Extra workspaces:** collections, learning toolkit, debate room, and school-safety checklist.
- **PWA support:** installable app shell with offline caching for core static assets.

## Tech stack

- Vanilla JavaScript, HTML, and CSS
- Supabase JS v2 for authentication, database/storage access, and Edge Function calls
- Supabase Edge Functions for server-side AI requests
- GitHub Pages for static hosting

## Run locally

Because the app uses browser modules, service workers, and Supabase, serve it over HTTP rather than opening the HTML files directly.

```bash
git clone https://github.com/Aryann09876/nimbu.git
cd nimbu
python -m http.server 8000
```

Open:

- http://localhost:8000/welcome.html — sign-in and sign-up
- http://localhost:8000/nimbu.html — main application

The public Supabase project URL and publishable key are configured in `supabase.js` and the authentication page. A publishable key is intended for browser use; it is **not** a substitute for database authorization. Never put a Supabase secret/service-role key or an AI provider key in frontend files.

## Supabase setup

The application expects a Supabase project with:

- Auth enabled and the correct local/production redirect URLs configured.
- A deployed Edge Function named `swift-endpoint`.
- The `nimbu_profiles` table and `nimbu-avatars` storage bucket if profile editing is enabled.
- Row Level Security policies that restrict profile reads/writes to the authenticated owner.
- Storage policies that restrict avatar paths to the authenticated user's own folder.

The Edge Function source is maintained in `supabase/functions/swift-endpoint/index.ts`. It validates the request shape and size, limits history to recent user/assistant turns, keeps the Groq provider key in the server-side `GROQ_API_KEY` secret, and returns a JSON object containing a non-empty `answer` string. Keep JWT verification enabled for this user-facing function. Add persistent per-user rate limiting before opening the endpoint to wider public use.

KITTO clients send:
- `question`: the latest user message
- `history`: up to the previous 10 user/assistant turns, as `{ role, content }` objects
- `mode`: the selected response mode in the full-page KITTO interface

The Edge Function must explicitly validate and use `history` if conversational context is desired. The source in this repository supports it; the currently hosted function must be redeployed from this source before the live app will use multi-turn context. Static GitHub Pages deployment does not deploy Supabase Functions. Do not disable JWT verification merely to make a browser request work; configure the function's authentication deliberately.

See the [Supabase Edge Function security guide](https://supabase.com/docs/guides/functions/auth).

## Quality checks

The GitHub Actions workflow in `.github/workflows/quality.yml` checks JavaScript syntax, parses the repository's JSON configuration files, and type-checks the KITTO Edge Function on pushes and pull requests.

You can run the same basic checks locally:

```bash
for file in *.js; do node --check "$file" || exit 1; done
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8')); JSON.parse(require('fs').readFileSync('tools.json','utf8'))"
deno check supabase/functions/swift-endpoint/index.ts
```

## Project structure

| File | Purpose |
|---|---|
| `nimbu.html` | Main application shell and script loading |
| `app.js` | Core routes, search, favourites, comparison, and main UI |
| `data.js` | AI tool and prompt directory data |
| `features.js` | Discovery extensions, collections, and education toolkit |
| `pro.js` / `appmode.js` | Additional product views and app features |
| `kitto-ai.html` | Full-page KITTO chat |
| `kitto-widget.js` | Floating KITTO widget |
| `supabase.js` | Browser Supabase client initialization |
| `profile.js` | Authenticated profile management |
| `sw.js` | PWA service worker |
| `welcome.html` | Authentication page |

## Data accuracy

NIMBU is an independent directory, not an official partner of the listed AI products. Pricing, free tiers, feature availability, and age requirements can change. Check each provider's official website and terms before relying on directory information. Entries marked **Not yet verified** have not been manually confirmed.

## Security notes

- Browser-side Supabase publishable keys are public by design; enforce access through RLS and storage policies.
- Keep service-role keys, AI provider keys, and other secrets exclusively in Supabase server-side secrets.
- Treat user prompts and uploaded content as untrusted input.
- Do not expose private profile data or cross-user chat data through privileged Edge Function queries.
- Add abuse protection and usage limits to AI endpoints to control cost and misuse.

## Contributing

1. Create a feature branch.
2. Keep changes focused and preserve the existing static deployment flow.
3. Run the quality checks.
4. Open a pull request with a clear summary and screenshots for UI changes.

## License

No explicit license is currently declared. Unless a license is added, standard copyright applies and reuse permissions are not automatically granted.

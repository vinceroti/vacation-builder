# Vacation Builder

A cutesy one-page site for a trip: an illustrated hero with a live countdown, an itinerary that
highlights what's *happening now*, practical tips, a packing checklist, a sealed love note, a polaroid
wall of memories and a post-trip photo gallery. Light and dark mode, and a link-preview image.

Everything comes from **one config file**, `src/trip.config.ts`. Fully static: it runs on plain S3,
Netlify, GitHub Pages, anywhere.

Vue 3 + Vite + TypeScript, Tailwind CSS v4, GSAP (lazy-loaded). Uses yarn.

![The sample trip: an illustrated lake cabin scene with the title "Lake Tahoe", a countdown, and two little people with their dog](docs/screenshots/hero-mountain-cabin.webp)

## What you get

*All screenshots are made-up sample trips generated with `yarn new-trip`.*

**Pick a scene and a palette.** Each has a day and a night (dark mode) version.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/hero-beach.webp" alt="Beach scene: Maui, with a beach bar, beach huts, palms and a sailboat"></td>
    <td width="50%"><img src="docs/screenshots/hero-city.webp" alt="City scene: Lisbon, a row of townhouses with café awnings and street lamps"></td>
  </tr>
  <tr>
    <td align="center"><code>beach</code> · <code>coastal</code></td>
    <td align="center"><code>city</code> · <code>metro</code></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/hero-countryside-dark.webp" alt="Countryside scene at night: Tuscany, a farmhouse and pergola strung with lights"></td>
    <td><img src="docs/screenshots/hero-mountain-cabin-dark.webp" alt="Mountain cabin scene at night: lit cabins on a lake under snowy peaks"></td>
  </tr>
  <tr>
    <td align="center"><code>countryside</code> · <code>tuscan</code> (night)</td>
    <td align="center"><code>mountain-cabin</code> · <code>alpine</code> (night)</td>
  </tr>
</table>

**Couples, families or friends.** Set `tripType` and the whole tone follows:

| | Couple | Family | Friends |
|---|---|---|---|
| Accent colour | the palette's rose/red | sunny coral | bright teal |
| Doodles | hearts | stars | stars |
| Tap the travellers | a heart pops | a star pops and the kids hop | a burst of confetti |
| Countdown | "only 42 more sleeps!" | "only 42 more sleeps!" | "42 days till we're all together!" |
| Sealed note | love letter in an envelope | welcome letter in an envelope | a postcard that flips over |
| Wording | "just the two of us", "Memories of us" | "the whole family", "Family memories" | "the whole crew", "Memories of the crew" |

Mark people as `kid: true` and they're drawn smaller. Leave `tripType` out and it's guessed: any kids
means family, two people means couple, otherwise friends.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/hero-family.webp" alt="Family trip: Orlando, two adults and two smaller kids with their dog on the beach"></td>
    <td width="50%"><img src="docs/screenshots/hero-friends.webp" alt="Friends trip: four friends in winter coats by the lake cabins, a star floating above them"></td>
  </tr>
  <tr>
    <td align="center"><code>tripType: 'family'</code></td>
    <td align="center"><code>tripType: 'friends'</code></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/note-family.webp" alt="An opened envelope with a welcome letter from Mom and Dad, signed with a star"></td>
    <td><img src="docs/screenshots/note-postcard.webp" alt="The back of a postcard with a message to the crew and a teal star stamp"></td>
  </tr>
  <tr>
    <td align="center">Family: a welcome letter</td>
    <td align="center">Friends: a postcard (tap to flip)</td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/tap-confetti.webp" width="460" alt="Four friends in winter coats with confetti bursting above them"><br><sub>Tap the friends for confetti</sub></p>

**Made for phones first.**

<table>
  <tr>
    <td><img src="docs/screenshots/mobile-mountain-cabin.webp" alt="Mobile view of the mountain cabin trip"></td>
    <td><img src="docs/screenshots/mobile-beach.webp" alt="Mobile view of the beach trip"></td>
    <td><img src="docs/screenshots/mobile-city.webp" alt="Mobile view of the city trip"></td>
    <td><img src="docs/screenshots/mobile-countryside.webp" alt="Mobile view of the countryside trip"></td>
  </tr>
</table>

**A sealed love note and the trip at a glance** (dates, stay, live forecast, sunset):

![An open envelope with a handwritten note on lined paper, above four cards: dates, stay, forecast and sunset](docs/screenshots/note-and-glance.webp)

**An itinerary that knows what time it is.** The current or next stop lights up on its own, with
"Or…" alternatives, booking tags and handwritten margin notes:

![Three day columns with timeline items, an "Up next" highlight and an alternative activity](docs/screenshots/itinerary.webp)

Any trip length works. A week-long trip shows every day on desktop, with leftovers centred, and uses day tabs on phones:

<p align="center"><img src="docs/screenshots/itinerary-week.webp" width="620" alt="A seven-day itinerary in a three-column grid, with the last day centred on its own row"></p>

**Practical tips and a packing checklist** (it remembers what you've ticked):

![Tip cards for getting there and bringing the dog, next to a notepad packing checklist](docs/screenshots/know-before-you-go.webp)

<table>
  <tr>
    <td width="32%"><img src="docs/screenshots/itinerary-dark-mobile.webp" alt="The itinerary on a phone in dark mode, with day tabs"></td>
    <td>
      <p><b>Dark mode</b> everywhere, and day tabs on phones.</p>
      <p><b>Plus:</b> a polaroid "Memories of us" wall (and one for the pet), a post-trip photo gallery with a lightbox,
      falling snow, tap-to-twinkle lights, and a link-preview image generated from your scene:</p>
      <img src="public/og-image.png" alt="Link preview image: the cabin scene at night with the trip title">
    </td>
  </tr>
</table>

## Start a new trip

Click **Use this template** on GitHub (or clone), then:

```bash
yarn install
yarn new-trip   # a few questions → writes src/trip.config.ts
yarn dev        # http://localhost:5173
```

The wizard asks where, when, who (and whether it's a couple, family or friends trip, plus any kids and a pet), which scene and palette, where you're staying, and
whether to add a sealed note. It can look up the timezone and coordinates for you (via Open-Meteo's free
geocoding; it asks first). It writes a skeleton itinerary, tips and a packing list for you to fill in.
Your previous config is saved to `.trip.config.backup.ts`.

The repo ships with a sample trip (a Lake Tahoe cabin weekend for Alex, Sam and Biscuit the dog) so you
can see everything working before you start.

## Scenes and palettes

| Scene            | Seasons         | What's in it                                            |
| ---------------- | --------------- | ------------------------------------------------------- |
| `snowy-village`  | winter          | half-timbered houses, an onion-dome church, snowy peaks |
| `mountain-cabin` | winter / summer | an A-frame and log cabins on a lake, peaks behind       |
| `beach`          | summer          | a beach bar, beach huts, palms and a sailboat           |
| `city`           | summer / winter | townhouses, cafés with awnings, lamps, a skyline        |
| `countryside`    | summer / winter | a farmhouse, cypress lane, vineyard and a pergola       |

Palettes: `christmas`, `alpine`, `coastal`, `tuscan`, `metro`. Page backgrounds stay neutral in all of them.

Every scene has string lights you can **Twinkle**, windows you can tap on and off, and the travellers
(1–6 of them, kids drawn smaller, plus a dog or cat) standing in the foreground. They wear coats and beanies and carry cocoa in
winter, or tees with iced drinks in summer. `season` defaults from the scene and the trip dates.

**Try other looks without editing anything:** add `?scene=beach&palette=coastal&season=summer` to the URL.

## The config

`src/trip.config.ts` is fully typed (see `src/lib/types.ts`), so your editor autocompletes every option.
The main pieces:

```ts
export default defineTrip({
  title: 'Lake Tahoe',                     // the big word in the hero
  subtitle: 'A Winter Cabin Weekend',
  place: 'South Lake Tahoe, California',   // for the link preview
  tripType: 'couple',                      // 'couple' | 'family' | 'friends' (accent colour, doodles, wording, note style)
  people: [{ name: 'Alex', skin: 'medium', hair: '#2b1d16', hairStyle: 'long' }, { name: 'Sam' }],
  // family example: [{ name: 'Dana' }, { name: 'Chris' }, { name: 'Lily', kid: true }]
  pet: { name: 'Biscuit', kind: 'dog', fur: '#c98d4e', sweater: true },   // or null

  scene: 'mountain-cabin',
  palette: 'alpine',
  season: 'winter',                        // optional
  snow: true,                              // falling snow + a toggle (defaults to winter)

  timezone: 'America/Los_Angeles',         // all dates/times below are local to the trip
  location: { lat: 38.94, lon: -119.98 },  // for the live forecast; null hides it
  units: 'imperial',                       // or 'metric'

  stay: { name: 'Lakeside cabin', checkIn: { date: '2027-02-12', time: '16:00' }, checkOut: { … } },
  sunset: '~5:35 PM',                      // optional card
  info: { url: 'https://…', label: 'visitlaketahoe.com' },  // optional link under the tips
  loveNote: { to: 'Alex', from: 'Sam', body: '…' },         // optional sealed note; blank lines = paragraphs

  days: [ … ],          // the itinerary (any number of days)
  tips: [ … ],          // "Know before you go" cards
  packingList: [ … ],
  memories: { … },      // photo captions, see below
  gallery: { … },
  unlisted: true,       // keep it out of search engines (default)
  copy: { … },          // optional: override any line of text (tagline, footer, headings…)
})
```

### Itinerary items

```ts
{
  time: 'Afternoon',        // the label shown in the big hanging-time column
  start: '13:00',           // 24h, trip-local; drives the "Happening now / Up next" highlight
  end: '16:00',             // optional (defaults to start + 1h)
  icon: 'hike',             // see IconName in src/lib/types.ts
  title: 'Snowshoe walk',
  description: '…',
  tag: 'Book ahead',        // or 'Free' (optional)
  note: 'Check trail conditions first',   // optional small print
  aside: 'bring the camera!',             // optional handwritten margin note
  alternatives: [           // optional "Or…" options
    { icon: 'mountain', title: 'Gondola ride', description: '…', tag: 'Book ahead' },
  ],
}
```

Any length works. On desktop every day is visible (side by side up to three, then a grid: 2×2 for four days, three to a row after that); phones and tablets get day tabs.

### Tips

```ts
{ icon: 'car', title: 'Getting there', items: ['Roads may need **chains or 4WD**.', '…'], note: 'optional handwritten line' }
```

Wrap words in `**double asterisks**` to bold them. A card with the `pup` or `paw` icon gets paw-print bullets.

### Preview any moment

Add `?now=` with a trip-local time to see the countdown, "Day 2 / 3" and the highlights as they'll look then,
e.g. `/?now=2027-02-13T11:00`.

## Photos

### Memories of us

A polaroid wall of favorite photos from before the trip.

1. Copy photos into `memories-raw/` (git-ignored), named so they sort in order.
2. `yarn memories`: resizes to WebP, auto-rotates, **strips all EXIF/GPS metadata**, makes thumbnails
   and blur-up placeholders.
3. Add captions in the config, keyed by the output filename:

   ```ts
   memories: {
     '01-first-date.webp': { caption: 'where it all started', when: 'Seattle · 2023' },
     '02-paris.webp': { caption: 'bonjour', when: 'Paris · 2024', focus: '50% 80%' },
   },
   ```

   `focus` is a CSS object-position for the square crop, if it cuts off faces.

Name a file `pet-…` (e.g. `pet-01-pajamas.jpg`) and it goes on the pet's own wall instead.
The section is hidden on the live site until it has photos; in `yarn dev` it shows placeholders.

### After the trip

1. Copy originals into `photos-raw/` (git-ignored), then `yarn photos` (same processing).
2. Optional captions and day tags (which turn on day filter chips):

   ```ts
   gallery: { '01-sunset.webp': { caption: 'sunset on the lake', day: '2027-02-12' } },
   ```

3. Redeploy. Until there are photos, the section shows a "Photos coming after the trip" frame.

## Link preview + favicon

`yarn build` renders `public/og-image.png` (1200×630, the hero scene at night with your title) and a
favicon in your palette. Run `yarn og` to regenerate them on their own.

Social apps need an **absolute** image URL, so set `SITE_URL` when building or deploying
(e.g. `SITE_URL=https://trip.example.com`). It's added to `og:image` and `og:url`.

## Deploying to S3 + CloudFront on a subdomain

### One-time AWS setup

Example subdomain: `trip.example.com`.

1. **S3 bucket.** Create a bucket, e.g. `trip.example.com`. Keep *Block all public access* **on**;
   CloudFront reads it privately.
2. **Certificate (ACM).** In **us-east-1** (CloudFront only uses certificates from there), request a public
   certificate for `trip.example.com` (or `*.example.com`, reusable for every trip) with DNS validation.
3. **CloudFront distribution.**
   - Origin: the S3 bucket (REST endpoint, not the website endpoint), with **Origin access control (OAC)**.
     Let CloudFront update the bucket policy.
   - Viewer protocol policy: *Redirect HTTP to HTTPS*.
   - Alternate domain name: `trip.example.com`, with the ACM certificate.
   - **Default root object: `index.html`** (otherwise the root URL returns AccessDenied).
   - Cache policy *CachingOptimized*, compression on.
4. **DNS.** A Route 53 **A/AAAA alias** to the distribution, or a **CNAME** `trip → dxxxx.cloudfront.net`.

### Each deploy

Requires the AWS CLI with credentials that can write to the bucket and create invalidations.

```bash
BUCKET=trip.example.com \
CF_DISTRIBUTION_ID=E123ABC456 \
SITE_URL=https://trip.example.com \
yarn deploy
```

It builds, syncs hashed assets with a 1-year immutable cache, uploads `index.html` with `no-cache` and
the favicon/OG image with a 1-day cache, then invalidates `/index.html` and `/`.

## Notes

- **Unlisted by default.** `index.html` gets `<meta name="robots" content="noindex, …">`, so search engines
  leave it out of results. `robots.txt` stays crawlable on purpose (they need to see that tag). Set
  `unlisted: false` to allow indexing.
- **Privacy.** Photos are stripped of EXIF/GPS by the scripts. The page is public to anyone with the link,
  so skip photos with strangers in them.
- **Accessibility.** Respects reduced motion, keyboard-navigable tabs and lightbox, and every scene is
  decorative (`aria-hidden`), with the same fun available from the Twinkle button.

## Project map

```
src/trip.config.ts        ← your trip
src/lib/types.ts          config types (TripConfig, IconName…)
src/lib/resolve.ts        derives labels, dates, season and default copy from the config
src/lib/time.ts           timezone-aware date helpers
src/scene/                hero scenes (kit.ts = shared drawing, scenes/*.ts = presets)
src/theme/                palettes + the CSS variables built from scene + palette
src/components/           the page sections
scripts/new-trip.mjs      the wizard
scripts/photos.mjs        photo processing
scripts/og-image.mjs      link preview + favicon
scripts/deploy.sh         S3 + CloudFront deploy
```

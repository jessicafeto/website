# NOOVA content management (Sanity)

The website's content now lives in **Sanity**. You edit it in the NOOVA dashboard,
press **Publish**, and noovadata.com updates within a few seconds, with no code
and no redeploy. The design, animations and layout still come from the website
code. Sanity supplies the words, images and lists that go inside them.

---

## 1. How it fits together

| Piece | Where | What it does |
|---|---|---|
| Website | Vercel → noovadata.com (unchanged) | Next.js 15 site; reads content from Sanity |
| Content dashboard (Sanity Studio) | `https://noova-studio.sanity.studio` (hosted free by Sanity). `noovadata.com/admin` redirects there | Where you edit |
| Content database | Sanity project → dataset `production` | Stores text and images; images are served from Sanity's image CDN (`cdn.sanity.io`) |
| Publish webhook | Sanity → `https://noovadata.com/api/revalidate` | Tells the site to refresh after every publish |
| Preview | Studio → **Preview** tab → `noovadata.com/api/draft-mode/enable` | Shows unpublished drafts on the real site, only to signed-in editors |

**Bilingual.** Every text field has an **English** and an **Albanian (Shqip)** box
side by side. English is required. If the Albanian box is empty, the Albanian site
shows the English text and the dashboard shows a yellow warning.

**Safety net.** If Sanity is ever unreachable, or not configured, the site falls
back to the content bundled with it (`content/*.json`, `messages/*.json`), so it
never goes blank.

### Files in the code
- `sanity.config.ts`: the dashboard (menu, preview, theme)
- `sanity/schemaTypes/`: the fields of every content type
- `sanity/structure.ts`: the left-hand menu
- `lib/cms/`: how the website reads Sanity content (plus the fallback)
- `app/api/revalidate`: publish webhook · `app/api/draft-mode/*`: preview
- `scripts/sanity-import.mjs`: one-off import of the current content

---

## 2. One-time setup

### 2.1 Create the Sanity project
1. Go to <https://www.sanity.io/manage> → **Create new project**.
2. Name: `NOOVA`. Create the dataset `production` with visibility **Public**.
   Published content is readable by anyone, which is what a website needs.
   Drafts are never public.
3. Copy the **Project ID** from the top of the project page.

### 2.2 Tokens (sanity.io/manage → project → **API** → **Tokens** → *Add API token*)
| Token name | Permission | Used for | Put it in |
|---|---|---|---|
| `website-preview` | **Viewer** | Draft preview | `.env.local` **and** Vercel |
| `content-import` | **Editor** | The one-off import | `.env.local` only. Delete the token after the import. |

Paste the tokens straight into `website/.env.local`. Never paste them into chat,
code or GitHub. The file is git-ignored.

### 2.3 CORS origins (sanity.io/manage → project → **API** → **CORS origins** → *Add*)
- `https://noovadata.com`: tick **Allow credentials**
- `http://localhost:3000`: tick **Allow credentials** (local development)

### 2.4 Fill in `website/.env.local`
`SANITY_REVALIDATE_SECRET` is already filled in with a generated value. Add:
```
NEXT_PUBLIC_SANITY_PROJECT_ID=<project id>
SANITY_STUDIO_PROJECT_ID=<same project id>
SANITY_API_READ_TOKEN=<website-preview token>
SANITY_API_WRITE_TOKEN=<content-import token>
```

### 2.5 Import today's content
```bash
cd website
npm run studio:import
```
This uploads the images and creates the Homepage, Services, Portfolio, About,
Contact and Website settings, matching the live site. The live projects are
published. The paused ones (355, Seereen, Opa Taverne, Her Club) are imported as
**unpublished drafts**. Then delete the `content-import` token in sanity.io/manage.

### 2.6 Deploy the dashboard
```bash
npx sanity login
npm run studio:deploy
```
It deploys to `https://noova-studio.sanity.studio`. If that name is taken, set
`SANITY_STUDIO_HOST` (e.g. `noova-studio`) in `.env.local`, deploy again, and set
`NEXT_PUBLIC_SANITY_STUDIO_URL` to match. Run `npm run studio:deploy` again
whenever the dashboard's fields change. Content edits never need this.

### 2.7 Vercel environment variables
Vercel → project → **Settings → Environment Variables**. Add each one to
**Production, Preview and Development**:

| Name | Value | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | your project ID | no |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` | no |
| `NEXT_PUBLIC_SANITY_STUDIO_URL` | `https://noova-studio.sanity.studio` | no |
| `SANITY_API_READ_TOKEN` | the **Viewer** token | **yes**, mark as Sensitive |
| `SANITY_REVALIDATE_SECRET` | the value from `.env.local` | **yes**, mark as Sensitive |

Do **not** add `SANITY_API_WRITE_TOKEN` to Vercel. Then redeploy once (push to
`main`, or Vercel → Deployments → Redeploy). Your custom domain and hosting
don't change.

### 2.8 Publish webhook (sanity.io/manage → project → **API** → **Webhooks** → *Create webhook*)
| Setting | Value |
|---|---|
| Name | `Refresh noovadata.com` |
| URL | `https://noovadata.com/api/revalidate` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | *(leave empty)* |
| Projection | `{_type, "slug": slug.current}` |
| Status | Enabled |
| HTTP method | POST |
| Drafts / Versions | **off** (only published changes refresh the site) |
| Secret | the `SANITY_REVALIDATE_SECRET` value |

Pages refresh on demand: there is no rebuild and no new Vercel deployment per
publish. As a safety net, cached content also refreshes on its own every hour.

---

## 3. Using the dashboard

Open **noovadata.com/admin** and sign in with your Sanity account. The menu follows the site:

- **Homepage**: hero, introduction, featured services, featured projects, clients, founder, SEO
- **Services**: one entry per service page (`/branding`, `/websites`, …)
- **Portfolio**: one entry per case study (`/work/…`)
- **About**: the Studio page (`/studio`)
- **Contact**: email, contact form heading and text, social links, studio addresses
- **Insights (blog)**: articles and authors
- **Website settings**: logo, navigation, footer, default SEO

### Publishing workflow
1. Open the section and make your changes. They save automatically as a **draft**.
   The live site doesn't change yet.
2. Click **Preview** in the top bar (or the eye icon). The real website opens beside
   the editor with your unpublished changes. Click any text on it to jump to its field.
3. Click **Publish** (bottom right). The live site updates within a few seconds.
4. Changed your mind? Use **⋯ → Discard changes** before publishing, or open
   **History** (clock icon) to restore any earlier version.

A red message on a field means something required is missing. **Publish** stays
disabled until it's fixed. A yellow one is only advice, such as a missing Albanian
translation.

### Change homepage content
**Homepage** → choose a tab (Hero, Introduction & services, Featured projects, …) →
edit → **Publish**.
- *Hero headline* is the sentence over the photograph. *Hero subtitle* is the small line under the buttons.
- Buttons: change the **Label** (EN/SQ) and **Goes to** (`/#contact`, `/#work`, `/branding`, or a full `https://` address).
- **Featured services / Featured projects**: add, remove or drag to reorder.
  If you leave Featured projects empty, the homepage shows every project switched
  to *Featured project*.

### Add, edit or remove a service
- **Add**: Services → **+** (top) → fill in the name, then click **Generate** next to
  *Page address* → card, page, packages, FAQ → **Publish**. Its page appears at
  `noovadata.com/<address>`. To show it on the homepage, add it to Homepage →
  Featured services (or leave that list empty to show all services).
- **Reorder**: drag the services in the Services list. That order is used wherever
  services are listed.
- **Delete**: open it → **⋯ → Delete**. Remove it from Homepage → Featured services
  first. Its page then returns "not found".
- Avoid changing a published page address. Old links and Google results point to it.

### Add or edit a project
1. **Portfolio → +**.
2. **Basics**: title, **Generate** the address, client, industry, discipline line,
   short description (the line under the name on the homepage), featured image
   (full-screen opener), optional homepage tile image, project URL, publication
   date, **Featured project** toggle.
3. **Story**: overview heading and text, services, timeline, deliverables. Challenge,
   Strategy, Execution and Results are optional. Each one you fill in becomes a short
   section on the page.
4. **Page sections & gallery**: the body of the case study. **Add item** offers:
   heading & note · full-width image · side-by-side pair · centred portrait ·
   labelled list · report chapter heading · paragraphs · bullet/numbered list ·
   key figures · chart · table. Drag to reorder. *Additional gallery images* are
   shown full-width after the sections. You can drop many files at once.
5. **SEO**: page title, description and sharing image (optional; sensible defaults are used).
6. **Publish**. The page goes live at `noovadata.com/work/<address>`.

Drag projects in the Portfolio list to set their order. That order is also used for
"Next project" at the bottom of each case study. Projects count toward your
Sanity plan's document limit, not any limit in the website.

### Upload and replace images
- Click an image field → **Upload**, or drag a file onto it. To replace, click the
  image → **Replace**. Remove it with the **⋯** menu.
- Set the **hotspot**: click the crop icon on the image and drag the circle onto the
  most important part. Wherever the site crops the picture (hero, homepage tiles,
  service cards), that point stays in view.
- Always fill in **Alt text**: one sentence describing the image.
- Size guide: hero and project openers at least 2400 px wide. Service cards are
  portrait (4:5). Homepage project tiles are cropped to 4:3. Sharing images are
  1200 × 630. JPG or WebP for photos, PNG/SVG for logos. You don't need to resize:
  Sanity's CDN and Next.js serve the right size and format to each screen.

### Blog / Insights
**Insights → Articles → +** → language, title, **Generate** address, summary,
featured image, author, date, the article (headings, bold, links, quotes, lists,
images) → **Publish**. Articles appear at `noovadata.com/insights` (or
`/sq/insights` for Albanian ones). To link the blog from the menu, add
`/insights` to Website settings → Top navigation links. *Draft/published status*
is Sanity's own: unpublished articles are never public.

### Navigation, footer, logo, social links
- Website settings → **Navigation**: the top bar links (numbered automatically) and the top-right button.
- Website settings → **Footer**: tagline, description, link list, copyright, small note.
- Website settings → **Brand**: the dark and white logos.
- Contact: email, social profiles and studio addresses (shown in the footer).

---

## 4. Local development

```bash
cd website
npm run dev          # website at http://localhost:3000
npm run studio       # dashboard at http://localhost:3333 (Preview shows localhost:3000)
npm run test:cms     # checks Sanity content renders exactly like the bundled content
npm run build
```

---

## 5. What stays in code, and other limitations

- **Legal pages and the founder's story** (`/privacy`, `/cookies`, `/story`) are
  long-form legal or editorial text and stay in code. The **Brand & Growth Audit**
  tool is unchanged.
- **Interface wording** stays in `messages/*.json`: form field labels, cookie banner,
  "Next project", "Packages", FAQ heading and similar. Ask a developer to change it.
- **Images are shared by both languages.** The Albanian site previously showed a
  placeholder closing image on AMË (`/img/automation.png`) and a different closing
  frame on intellimation. The import uses the English images for both languages.
- The dashboard runs on Sanity's hosting because the site is on Next.js 15. Embedding
  the current Sanity Studio inside the site would need Next.js 16. If the site is
  upgraded later, it can move to `noovadata.com/admin`.
- Changing a **page address** (slug) of a published service or project breaks old
  links. There are no automatic redirects.
- Contact form submissions still go to Formspree as before. Sanity doesn't store them.

## 6. Plans and costs

- **Sanity Free plan**: enough for NOOVA today. It covers a public dataset, hosted
  Studio, webhooks, drafts and preview, and generous document, asset and API limits.
  Check current limits at sanity.io/pricing. It allows a limited number of
  dashboard users. Extra editors, custom roles, longer revision history and
  scheduled publishing need a paid plan (Growth, per seat per month).
- **Vercel**: unchanged. Sanity images are resized by Next.js on Vercel and count
  toward Vercel's image-optimisation allowance, which is comfortably within normal
  use for a site this size.

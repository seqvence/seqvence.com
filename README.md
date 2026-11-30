# Argus, powered by Seqvence

This repository builds the complete static site for [seqvence.com](https://seqvence.com/), the home of Argus: a security agent for Kubernetes, built by Seqvence. Its Markdown, templates, images and styles are the source of truth. The former `seqvence.com-html` repository is a generated deployment snapshot.

The product and company names are set once, as `product` and `company` in [hugo.toml](hugo.toml). The "powered by" logo, [static/images/seqvence-logo.svg](static/images/seqvence-logo.svg), is a horizontal lockup of the original `logo.svg`: the same mark and wordmark paths, with the wordmark in the mark's navy so it reads on white. The Argus mark and the favicons come from the product console (`apps/web/src/design/ArgusMark.tsx` and `apps/web/public` in the Argus repository), and the palette follows its theme.

## Local development

From this repository, start the preview with Docker Compose:

```sh
docker compose up -d
```

Open [localhost:1313](http://localhost:1313/). Hugo watches the checkout and reloads the browser when you save changes. Use `docker compose logs -f` to see build messages and `docker compose down` to stop the preview.

If a deleted page still opens at its old URL, run `docker compose restart website` to clear the in-memory preview.

Alternatively, install [Hugo 0.170.1](https://github.com/gohugoio/hugo/releases/tag/v0.170.1) and run the server directly:

```sh
hugo server
```

Open the local URL printed by Hugo. Edit articles and page introductions in `content/`, services, platforms and profiles in `data/`, templates in `layouts/` and styles in `assets/css/`. The homepage's sections (how it works, the standards table, incident response and the approval model) are in [layouts/home.html](layouts/home.html), and the hero's business helix is in [layouts/_partials/business-helix.html](layouts/_partials/business-helix.html). The helix's strands and rungs are generated: edit [design/helix.py](design/helix.py) and run `python3 design/helix.py` rather than editing `helix-back.html` or `helix-front.html`. The hero plays the example threats in [data/threats.yaml](data/threats.yaml) in turn, one for each level of the business map they start in, and visitors can pick one with the tabs under it. For visitors who prefer reduced motion it doesn't animate or advance on its own. Its examples are illustrative; keep the control references accurate when you change them.

Standards are shown with [layouts/_partials/std.html](layouts/_partials/std.html), never with a standards body's logo: ISO reserves its logo for ISO and its members, and NIST's logo must not suggest endorsement. ISO/IEC 27001 is set as a black badge. NIST CSF 2.0 references take the colour of their function, from the colours NIST publishes for its [six-function wheel](https://www.nist.gov/cyberframework/faqs). NIS2 uses the EU's blue and yellow, without the EU emblem, so the page doesn't suggest a connection with the EU institutions.

Search engines and AI agents read the same data as the page: the questions in [data/faq.yaml](data/faq.yaml) are shown on the homepage and published as FAQPage structured data, [layouts/_partials/schema.html](layouts/_partials/schema.html) describes the company, the product and the services as schema.org JSON-LD, and [layouts/home.llms.txt](layouts/home.llms.txt) builds `/llms.txt`, a plain-text summary of the site for AI agents. Write answers that stand on their own: assistants quote one answer without the rest of the page.

To list another Seqvence product on the About page, add its name, URL and description to [the product list](data/products.yaml).

## Platform logos

The supported platforms are listed in [data/platforms.yaml](data/platforms.yaml). Their logos are each provider's official mark, downloaded 2026-11-30 and kept unmodified in `static/images/platforms/`:

- Amazon Web Services, Microsoft Azure, Google Cloud and Oracle: [gilbarbara/logos](https://github.com/gilbarbara/logos) (`logos/aws.svg`, `microsoft-azure.svg`, `google-cloud.svg`, `oracle.svg`)
- Kubernetes: [cncf/artwork](https://github.com/cncf/artwork/blob/main/projects/kubernetes/icon/color/kubernetes-icon-color.svg)

The client logos on the About page added on 2026-11-30 are recoloured white for the dark band, with their shapes unchanged: McDonald's, Toyota and Shell from [Simple Icons](https://simpleicons.org/), and ING (`ING Group (wordmark).svg`), Fugro (`Fugro logo.svg`) and Rio Tinto (`Rio Tinto.svg`) from Wikimedia Commons.

The marks identify the platforms Argus runs on. Ownership remains with each provider; check their brand guidelines before changing colours or proportions.

## Production

```sh
hugo --gc --minify
```

Deploy the generated `public/` directory. Build from a clean checkout for releases.

For the existing Netlify site, connect its production build to this repository and select the branch containing the refresh. The checked-in `netlify.toml` pins Hugo and sets the build command and publish directory. Check the deploy preview, original article URL and RSS feeds before switching production. Once the source build is serving the existing domain, the HTML snapshot can be archived.

# Argus, powered by Seqvence

This repository builds [seqvence.com](https://www.seqvence.com/), the home of Argus, Seqvence’s AI security agent for applications, cloud infrastructure and source code. Edit the Hugo source here. The old `seqvence.com-html` repository is a deployment snapshot.

Set product and company names in [hugo.toml](hugo.toml). The site shares the console’s eye, outlined Argus lettering, Inter, Inter Tight and JetBrains Mono. The Seqvence logo in the footer uses its original paths. Update the wordmark in [brand.html](layouts/_partials/brand.html) and the animated sign-in illustration in [application.html](layouts/_partials/application.html) alongside the console. The icon and font licences ship with the assets.

## Local development

Run both the Hugo site and the local form receiver with Docker Compose.

```sh
docker compose up -d
```

Open [localhost:1313](http://localhost:1313/). Hugo watches the checkout and reloads the browser when you save changes. Use `docker compose logs -f` to see build messages and `docker compose down` to stop the preview.

If a deleted page still opens at its old URL, run `docker compose restart website` to clear the in-memory preview.

Alternatively, install [Hugo 0.170.1](https://github.com/gohugoio/hugo/releases/tag/v0.170.1) and Bun. Run each command in its own terminal from this directory.

```sh
bun scripts/preview-forms.ts
```

```sh
hugo server --bind 127.0.0.1 --baseURL http://127.0.0.1:1313/ --port 1313 --renderToMemory --disableFastRender
```

## Waitlist

Use [the local homepage](http://127.0.0.1:1313/) and a test address such as `preview@example.invalid`. The two homepage forms and the Services form share [one template](layouts/_partials/waitlist.html). Under Hugo's development server they submit only to the loopback receiver on port 1314. It accepts form submissions from the two preview origins on port 1313, validates the address, ignores duplicate signups and redirects to a local confirmation. It has no endpoint for listing addresses. No email is sent.

The local SQLite database is `~/.local/share/seqvence-preview/waitlist.sqlite` for Bun and `/data/waitlist.sqlite` in the Compose volume `preview-data` for Docker. Preview records stay outside the published files. Do not copy them to the production list.

Production posts to the [waitlist function](netlify/functions/waitlist.ts). It validates the email, checks the hidden spam trap and saves each address once in the site-wide `argus-waitlist` store in [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/). Only successful writes and duplicates redirect to `/thanks/`. Deploy previews use their own deploy-scoped stores. No signup sends an email.

To review the list, open the Seqvence project in Netlify and choose **Blobs → argus-waitlist**. Each record contains `email` and `joinedAt` under a hash of the lowercased address. Keep exports private and outside the checkout.

## Editing the site

Edit articles and page introductions in `content/`, services, platforms and profiles in `data/`, templates in `layouts/` and styles in `assets/css/`. The homepage's sections (how it works, the standards table, incident response and the approval model) are in [layouts/home.html](layouts/home.html), and the interactive business helix under How it works is in [layouts/_partials/business-helix.html](layouts/_partials/business-helix.html). The helix's strands and rungs are generated: edit [design/helix.py](design/helix.py) and run `python3 design/helix.py` rather than editing `helix-back.html` or `helix-front.html`. The helix plays the example threats in [data/threats.yaml](data/threats.yaml) in turn, one for each level of the business map they start in, and visitors can pick one with the tabs under it. For visitors who prefer reduced motion it doesn't animate or advance on its own. Its examples are illustrative; keep the control references accurate when you change them.

Standards are shown with [layouts/_partials/std.html](layouts/_partials/std.html), never with a standards body's logo: ISO reserves its logo for ISO and its members, and NIST's logo must not suggest endorsement. ISO/IEC 27001 is set as a black badge. NIST CSF 2.0 references take the colour of their function, from the colours NIST publishes for its [six-function wheel](https://www.nist.gov/cyberframework/faqs). NIS2 uses the EU's blue and yellow, without the EU emblem, so the page doesn't suggest a connection with the EU institutions.

Search engines and AI agents read the same data as the page: the questions in [data/faq.yaml](data/faq.yaml) are shown on the homepage and published as FAQPage structured data, [layouts/_partials/schema.html](layouts/_partials/schema.html) describes the company, the product and the services as schema.org JSON-LD, and [layouts/home.llms.txt](layouts/home.llms.txt) builds `/llms.txt`, a plain-text summary of the site for AI agents. Write answers that stand on their own: assistants quote one answer without the rest of the page.

To list another Seqvence product on the About page, add its name, URL and description to [the product list](data/products.yaml).

## Platform logos

[data/platforms.yaml](data/platforms.yaml) names the connectors and the scope of each. AWS, Google Cloud and Oracle Cloud refer to their managed Kubernetes services. Logos in `static/images/platforms/` come from the following sources.

- [GitHub](https://brand.github.com/foundations/logo) and [GitLab](https://about.gitlab.com/press/press-kit/) use the same SVG files as the Argus console.
- Amazon Web Services, Microsoft Azure, Google Cloud and Oracle: [gilbarbara/logos](https://github.com/gilbarbara/logos) (`logos/aws.svg`, `microsoft-azure.svg`, `google-cloud.svg`, `oracle.svg`)
- On-premises servers and virtual machines use [Lucide](https://lucide.dev/) Server and MonitorCog from the Argus console’s icon set. Both use the Linux host connection over SSH.
- Kubernetes: [cncf/artwork](https://github.com/cncf/artwork/blob/main/projects/kubernetes/icon/color/kubernetes-icon-color.svg)

The client logos on the About page added on 2026-11-30 are recoloured white for the dark band, with their shapes unchanged: McDonald's, Toyota and Shell from [Simple Icons](https://simpleicons.org/), and ING (`ING Group (wordmark).svg`), Fugro (`Fugro logo.svg`) and Rio Tinto (`Rio Tinto.svg`) from Wikimedia Commons.

The marks identify the corresponding connectors. Ownership remains with each provider.

## Production

```sh
hugo --gc --minify
```

Deploy the generated `public/` directory. Build from a clean checkout for releases.

Netlify builds production from `master`. The checked-in `netlify.toml` selects Hugo and Node and sets the build command and publish directory. Netlify installs the dependencies in `package-lock.json` and bundles the function separately. Test signups on a deploy preview before merging.

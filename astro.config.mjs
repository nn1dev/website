import { defineConfig, envField, fontProviders } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import sentry from "@sentry/astro/integration";
import fs from "node:fs";
import path from "node:path";

import sitemap from "@astrojs/sitemap";

const EXCLUDED_ROUTES = ["https://nn1.dev/newsletter/unsubscribe/"];

const events = fs
  .readdirSync("./src/data/events")
  .map((file) => path.basename(file, path.extname(file)));

// https://astro.build/config
export default defineConfig({
  site: "https://nn1.dev",
  session: false,
  adapter: cloudflare({
    imageService: "compile",
    prerenderEnvironment: "node",
    inspectorPort: false,
  }),
  build: {
    inlineStylesheets: 'always'
  },
  env: {
    schema: {
      API_URL: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      API_AUTH: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
    },
  },
  redirects: events.reduce(
    (acc, item) => ({
      ...acc,
      [`/events/${item}/invite`]: `/events/${item}/invite/index.ics`,
    }),
    {},
  ),
  integrations: [
    sentry({
      org: "nn1dev",
      project: "website",
      authToken: process.env.SENTRY_AUTH_TOKEN,
    }),
    sitemap({
      filter: (page) => !EXCLUDED_ROUTES.includes(page),
    }),
  ],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Inter",
      cssVariable: "--font-inter",
      weights: [400, 600, 700, 800, 900],
    },
  ],
});

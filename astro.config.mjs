import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import icon from "astro-iconset";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { Features } from "lightningcss";

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
		ssr: {
			optimizeDeps: {
				// Pre-bundle so it isn't discovered mid-render, which would trigger
				// a Vite dep re-optimization and break in-flight worker imports
				// under the Cloudflare dev runner (workerd).
				include: ["astro-iconset/components"],
			},
		},
	},
	integrations: [
		react(),
		icon({
			// Only ship the Phosphor icons actually referenced in templates,
			// not the full @iconify-json/ph set (which adds megabytes to the
			// deployed worker bundle).
			include: {
				ph: [
					"arrow-right",
					"bell-simple",
					"buildings",
					"chart-bar",
					"chat-circle",
					"check",
					"check-circle",
					"clock",
					"cloud",
					"code",
					"currency-dollar",
					"envelope",
					"file-text",
					"gauge",
					"globe",
					"heart",
					"leaf",
					"lifebuoy",
					"lightning",
					"list",
					"lock",
					"map-pin",
					"pause",
					"phone",
					"play",
					"plug",
					"plus",
					"shield-check",
					"sparkle",
					"star",
					"sun",
					"thermometer-simple",
					"trend-up",
					"users-three",
					"x",
				],
			},
		}),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
		}),
	],
	fonts: [
		// Self-hosted from @fontsource-variable packages (no request to Google at
		// build or run time, which keeps visitor data out of third-party hands).
		{
			provider: fontProviders.local(),
			name: "Montserrat",
			cssVariable: "--font-body",
			fallbacks: ["Arial", "sans-serif"],
			options: {
				variants: [
					{
						weight: "100 900",
						style: "normal",
						src: ["@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2"],
					},
					{
						weight: "100 900",
						style: "italic",
						src: ["@fontsource-variable/montserrat/files/montserrat-latin-wght-italic.woff2"],
					},
				],
			},
		},
		{
			provider: fontProviders.local(),
			name: "Cormorant Garamond",
			cssVariable: "--font-display",
			fallbacks: ["Georgia", "serif"],
			options: {
				variants: [
					{
						weight: "300 700",
						style: "normal",
						src: [
							"@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2",
						],
					},
					{
						weight: "300 700",
						style: "italic",
						src: [
							"@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2",
						],
					},
				],
			},
		},
	],
	devToolbar: { enabled: false },
});

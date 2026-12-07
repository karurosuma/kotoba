import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { AppBoot } from "@/components/boot";
import { Shell } from "@/components/shell";
import appCss from "../styles.css?url";

const base = import.meta.env.BASE_URL;
const pages = import.meta.env.VITE_PAGES === "1";

const THEME_SCRIPT = `try{var raw=localStorage.getItem("kotoba");var theme="system";if(raw){theme=(JSON.parse(raw).state||{}).theme||"system";}var dark=theme==="dark"||(theme!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);var root=document.documentElement;if(dark)root.classList.add("dark");root.style.colorScheme=dark?"dark":"light";}catch(e){}`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Kotoba" },
      {
        name: "description",
        content: "Learn Japanese words, grammar, and sentences, then sit short assignments and a timed exam.",
      },
      { name: "theme-color", content: "#1b1916" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: `${base}favicon.svg` },
      { rel: "stylesheet", href: appCss },
      ...(pages
        ? []
        : [
            { rel: "manifest", href: "/__grok/manifest.webmanifest" },
            { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
          ]),
    ],
  }),
  component: Root,
});

function Root() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <AppBoot>
            <Shell>
              <Outlet />
            </Shell>
          </AppBoot>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}

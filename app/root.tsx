import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { getAuth } from "~/lib/auth/auth.server";
import { CustomToaster } from "./components/custom-sonner";
import { ReactCallRoots } from "./components/react-call";
import { ThemeProvider } from "./components/theme-provider";

const NOT_FOUND = 404;

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  // Get base URL for auth client
  const url = new URL(request.url);
  const baseUrl = `${url.protocol}//${url.host}`;

  // Check if user is authenticated (optional, doesn't redirect)
  const auth = getAuth(context);

  type SessionUser = NonNullable<
    Awaited<ReturnType<typeof auth.api.getSession>>
  >["user"];

  let user: SessionUser | null = null;

  try {
    const session = await auth.api.getSession({ headers: request.headers });
    user = session?.user || null;
  } catch (error) {
    // Ignore auth errors on root loader
    console.log("Auth check failed in root loader:", error);
  }

  return {
    baseURL: baseUrl,
    user,
  };
};

export const links: Route.LinksFunction = () => [
  { href: "https://fonts.googleapis.com", rel: "preconnect" },
  {
    crossOrigin: "anonymous",
    href: "https://fonts.gstatic.com",
    rel: "preconnect",
  },
  {
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
    rel: "stylesheet",
  },
  {
    href: "/favicons/apple-touch-icon.png",
    rel: "apple-touch-icon",
    sizes: "180x180",
  },
  {
    href: "/favicons/favicon-32x32.png",
    rel: "icon",
    sizes: "32x32",
    type: "image/png",
  },
  {
    href: "/favicons/favicon-16x16.png",
    rel: "icon",
    sizes: "16x16",
    type: "image/png",
  },
  { href: "/site.webmanifest", rel: "manifest" },
  { href: "/favicon.ico", rel: "icon", type: "image/x-icon" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          disableTransitionOnChange
          enableSystem
          storageKey="acme-theme"
        >
          {children}
        </ThemeProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <Outlet />
      <ReactCallRoots />
      <CustomToaster />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    const isNotFound = error.status === NOT_FOUND;
    message = isNotFound ? "404" : "Error";
    details = isNotFound
      ? "The requested page could not be found."
      : error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    ({ message: details, stack } = error);
  }

  return (
    <main className="container mx-auto p-4 pt-16">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack ? (
        <pre className="w-full overflow-x-auto p-4">
          <code>{stack}</code>
        </pre>
      ) : null}
    </main>
  );
}

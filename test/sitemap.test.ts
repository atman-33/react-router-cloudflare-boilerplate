import { describe, expect, it, vi } from "vitest";
import {
  generateSitemapUrls,
  generateSitemapXml,
} from "../app/lib/sitemap-generator";
import { loader } from "../app/routes/sitemap[.]xml";

describe("sitemap loader", () => {
  it("serves cacheable XML", async () => {
    const response = await loader();

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/xml");
    expect(response.headers.get("Cache-Control")).toContain("max-age");

    const body = await response.text();

    expect(body).toContain("<urlset");
    expect(body).toContain("<loc>");
  });
});

describe("generateSitemapUrls", () => {
  it("includes dynamic routes and skips non-public ones", async () => {
    const urls = await generateSitemapUrls([
      () =>
        Promise.resolve([
          { isPublic: true, path: "/posts/hello", priority: 0.7 },
          { isPublic: false, path: "/posts/draft" },
        ]),
    ]);

    const paths = urls.map((url) => url.loc);

    expect(paths).toContain("/posts/hello");
    expect(paths).not.toContain("/posts/draft");
  });

  it("keeps the other generators when one rejects", async () => {
    // Regression guard: the generators used to run in a sequential loop where
    // a rejection skipped everything that came after it.
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {
      // Silence the expected error log.
    });

    const urls = await generateSitemapUrls([
      () => Promise.reject(new Error("upstream is down")),
      () => Promise.resolve([{ isPublic: true, path: "/posts/hello" }]),
    ]);

    expect(urls.map((url) => url.loc)).toContain("/posts/hello");
    expect(consoleError).toHaveBeenCalled();
  });
});

describe("generateSitemapXml", () => {
  it("escapes characters that would break the document", () => {
    const xml = generateSitemapXml([{ loc: "/search?a=1&b=2" }]);

    expect(xml).toContain("&amp;");
    expect(xml).not.toContain("a=1&b=2");
  });
});

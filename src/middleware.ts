import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PREVIEW_COOKIE = "sx_preview";
const PREVIEW_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, searchParams } = request.nextUrl;
  const PUBLIC_ADMIN_PATHS = [
    "/admin/login",
    "/admin/forgot-password",
    "/admin/reset-password",
  ];
  const isAdminRoute =
    pathname.startsWith("/admin") && !PUBLIC_ADMIN_PATHS.includes(pathname);
  const isAuthRoute = pathname.startsWith("/admin/auth");

  if (isAdminRoute && !isAuthRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  // --- Sitewide "coming soon" gate ---
  // Everything except /admin (the real CMS, already behind its own Supabase
  // auth above) shows the coming-soon page to the public until the site is
  // ready. Visiting once with ?preview=<SITE_PREVIEW_SECRET> sets a 30-day
  // cookie so Alessandra (and anyone she shares the link with) can keep
  // browsing the real site normally.
  const previewSecret = process.env.SITE_PREVIEW_SECRET;
  const previewParam = searchParams.get("preview");

  if (previewSecret && previewParam === previewSecret) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("preview");
    const redirectResponse = NextResponse.redirect(url);
    redirectResponse.cookies.set(PREVIEW_COOKIE, previewSecret, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: PREVIEW_MAX_AGE,
      path: "/",
    });
    return redirectResponse;
  }

  const hasPreviewAccess =
    !previewSecret || request.cookies.get(PREVIEW_COOKIE)?.value === previewSecret;

  const isGateExempt =
    pathname.startsWith("/admin") ||
    pathname === "/coming-soon" ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml";

  if (!hasPreviewAccess && !isGateExempt) {
    const url = request.nextUrl.clone();
    url.pathname = "/coming-soon";
    url.search = "";
    return NextResponse.rewrite(url);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|assets/).*)"],
};

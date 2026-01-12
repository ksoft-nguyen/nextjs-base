import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from './app/libs/session';
import { NEXT_PUBLIC_ALLOW_DOMAIN, SESSION_COOKIE_NAME } from './app/constants/auth';
import { ROLE } from './app/types';

const adminRoute = '/api';
const publicApi = ['/api/auth', '/api/login'];
const allowedOrigins = [
  NEXT_PUBLIC_ALLOW_DOMAIN, // dev
];

const protectedRoutes = [
  "/dashboard**",
  "/management**",
  "/dashboard/:path*",
  "/setting/size"
];
const staffRoutes = [
  "/shop",
  "/shop/:path*",
  "/shop/list-bill",
];
const marketerRoutes = [
  "/management/products",
  "/management/products/:path*",
];
const publicRoutes = ['/login'];

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const method = req.method;
  const origin = req.headers.get('origin');

  // Check if the request's origin is in the whitelist
  const isAllowedOrigin = origin && allowedOrigins.includes(origin);

  // Handle preflight request
  if (method === 'OPTIONS') {
    const res = new NextResponse(null, { status: 204 });
    if (isAllowedOrigin) {
      res.headers.set('Access-Control-Allow-Origin', origin);
      res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.headers.set('Access-Control-Allow-Credentials', 'true');
    }
    return res;
  }

  const isProtectedRoute = protectedRoutes.some((route) =>
    path.startsWith(route) || new RegExp(`^${route.replace(/\[id\]/g, '[^/]+').replace('**', '.*')}$`).test(path)
  );
  const isPublicRoute = publicRoutes.includes(path);
  const isStaffRoute = staffRoutes.some((route) =>
    path.startsWith(route) || new RegExp(`^${route.replace(/\[id\]/g, '[^/]+').replace('**', '.*')}$`).test(path)
  );
  const isMarketerRoutes = marketerRoutes.some((route) =>
    path.startsWith(route) || new RegExp(`^${route.replace(/\[id\]/g, '[^/]+').replace('**', '.*')}$`).test(path)
  );

  const isAdminRoute = path.startsWith(adminRoute);
  const isPublicAdminApi = publicApi.some(api => path.startsWith(api));
  if (SESSION_COOKIE_NAME === undefined) {
    return;
  }
  // Lấy session từ cookies
  const cookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  const session = await decrypt(cookie);
  // Nếu route cần bảo vệ mà user chưa login hoặc không phải admin → Redirect đến Login
  if (isProtectedRoute && (!session || (session?.userType?.toString()?.toLowerCase() !== ROLE.ADMIN && session?.userType?.toString()?.toLowerCase() !== ROLE.STAFF && session?.userType?.toString()?.toLowerCase() !== ROLE.MARKETER))) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }
  // Nếu user đã login mà vào trang login/signup → Redirect về dashboard
  if (isPublicRoute && session?.userType?.toString()?.toLowerCase() === ROLE.ADMIN) {
    return NextResponse.redirect(new URL('/', req.nextUrl));
  }
  if (isPublicRoute && session?.userType?.toString()?.toLowerCase() === ROLE.STAFF) {
    return NextResponse.redirect(new URL('/shop', req.nextUrl));
  }
  if (isPublicRoute && session?.userType?.toString()?.toLowerCase() === ROLE.MARKETER) {
    return NextResponse.redirect(new URL('/management/products', req.nextUrl));
  }
  // NEW: Restrict staff users to only access staff routes
  if (session?.userType?.toString()?.toLowerCase() === ROLE.STAFF && isProtectedRoute && !isStaffRoute) {
    return NextResponse.redirect(new URL("/shop", req.nextUrl))
  }
  if (session?.userType?.toString()?.toLowerCase() === ROLE.MARKETER && isProtectedRoute && !isMarketerRoutes) {
    return NextResponse.redirect(new URL("/management/products", req.nextUrl))
  }
  // Kiểm tra nếu api được gọi từ bên ngoài
  if (isAdminRoute && !session && !isPublicAdminApi && !isAllowedOrigin) {
    return NextResponse.json({ message: 'Unauthorized', success: false }, { status: 401 });
  }
  // Thêm header x-user cho request
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-user', JSON.stringify(session));
  const res = NextResponse.next({
    request: {
      headers: requestHeaders, // gắn lại headers mới
    },
  });

  // Set CORS headers only if origin is allowed
  if (isAllowedOrigin) {
    res.headers.set('Access-Control-Allow-Origin', origin);
    res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.headers.set('Access-Control-Allow-Credentials', 'true');
  }

  return res;
}

// Middleware không áp dụng cho các file tĩnh
export const config = {
  matcher: ['/api/:path*', '/((?!_next/static|_next/image|.*\\.png$).*)'],
};

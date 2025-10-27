
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';


// export function middleware(req: NextRequest) {
//   const role = req.cookies.get('role')?.value;
//   const { pathname } = req.nextUrl;
//   const protectedPath = pathname.startsWith('/hr') || pathname.startsWith('/manager') || pathname.startsWith('/employee') || pathname === '/dashboard';
//   if (!role && protectedPath) { const u = req.nextUrl.clone(); u.pathname = '/auth/login'; return NextResponse.redirect(u); }
//   if (pathname === '/dashboard' && role) { const u = req.nextUrl.clone(); u.pathname = `/${role}/dashboard`; return NextResponse.redirect(u); }
//   return NextResponse.next();
// }


// export function middleware(req){
//   const url = req.nextUrl;
//   const publicPaths = ['/', '/login', '/register', '/api/auth/login', '/api/auth/register'];
//   if (publicPaths.includes(url.pathname)) return NextResponse.next();

//   const token = req.cookies.get('session_token')?.value;
//   const expStr = req.cookies.get('session_exp')?.value;
//   const now = Date.now();

//   if (!token || !expStr || Number(expStr) <= now) {
//     const res = NextResponse.redirect(new URL('/login', req.url));
//     res.cookies.delete('session_token');
//     res.cookies.delete('session_exp');
//     return res;
//   }
//   return NextResponse.next();
// }

// export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };




import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      if (!token) return false
      const path = req.nextUrl.pathname
      if (path.startsWith("/hr") && token.role !== "hr") return false
      if (path.startsWith("/manager") && token.role !== "lead") return false
      return true
    },
  },
})

export const config = {
  matcher: ["/hr/:path*", "/manager/:path*", "/employee/:path*"],
}


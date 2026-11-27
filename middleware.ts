import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Route protection:
 *  - /account, /wishlist          → require a signed-in user
 *  - /admin                       → require the admin staff role
 *  - /employee                    → require employee or admin staff role
 * Anonymous visitors are redirected to /auth?next=<path>.
 */
export async function middleware(req: NextRequest) {
  const res = NextResponse.next({ request: req })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            req.cookies.set(name, value)
            res.cookies.set(name, value)
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = req.nextUrl.pathname
  const requiresUser = path.startsWith('/account') || path.startsWith('/wishlist')
  const requiresAdmin = path.startsWith('/admin')
  const requiresEmployee = path.startsWith('/employee')

  if (requiresUser || requiresAdmin || requiresEmployee) {
    if (!user) {
      const url = req.nextUrl.clone()
      url.pathname = '/auth'
      url.searchParams.set('next', path)
      return NextResponse.redirect(url)
    }

    if (requiresAdmin || requiresEmployee) {
      const { data: role } = await supabase
        .from('staff_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle()

      const roleValue = role?.role
      const canAdmin = roleValue === 'admin'
      const canEmployee = roleValue === 'employee' || canAdmin

      if ((requiresAdmin && !canAdmin) || (requiresEmployee && !canEmployee)) {
        // Authenticated but not staff — surface an explicit 403-style page
        // rather than a silent redirect (Phase 8 acceptance).
        const url = req.nextUrl.clone()
        url.pathname = '/not-authorized'
        return NextResponse.redirect(url)
      }
    }
  }

  return res
}

export const config = {
  matcher: ['/account/:path*', '/wishlist/:path*', '/admin/:path*', '/employee/:path*'],
}
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { pool } from '@/lib/db'

const isDevelopment = process.env.NODE_ENV === 'development'

function toOrigin(value: string | undefined) {
  if (!value) return undefined
  return /^https?:\/\//.test(value) ? value : `https://${value}`
}

function isDefined(value: string | undefined): value is string {
  return Boolean(value)
}

function developmentTrustedOrigins() {
  return [
    'http://localhost:3000',
    process.env.V0_RUNTIME_URL,
    process.env.V0_DEV_APP_URL,
    process.env.V0_BUILD_URL,
    process.env.V0_SANDBOX_URL,
  ]
    .map(toOrigin)
    .filter(isDefined)
}

function productionTrustedOrigins() {
  return [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
    .map(toOrigin)
    .filter(isDefined)
}

const baseURL =
  toOrigin(process.env.BETTER_AUTH_URL) ??
  toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  toOrigin(process.env.VERCEL_URL) ??
  toOrigin(process.env.V0_RUNTIME_URL)

export const auth = betterAuth({
  database: pool,
  baseURL,
  trustedOrigins: isDevelopment ? developmentTrustedOrigins() : productionTrustedOrigins(),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  plugins: [nextCookies()],
  ...(isDevelopment
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})

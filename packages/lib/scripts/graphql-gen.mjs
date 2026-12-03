import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

// Saved copy of the Balancer API schema, used when the live API cannot be reached
// (e.g. Cloudflare 522 from api-v3.balancer.fi), so a build does not depend on it being up.
// Refresh it while the API is up:
//   pnpm --filter @repo/lib graphql:gen && cp shared/services/api/generated/schema.graphql scripts/balancer-api-schema.graphql
const SCHEMA_SNAPSHOT = './scripts/balancer-api-schema.graphql'

function codegen(env) {
  const result = spawnSync('graphql-codegen', ['-c', './shared/services/api/codegen.ts'], {
    stdio: 'inherit',
    shell: true,
    env,
  })

  if (result.error) {
    console.error(result.error.message)
    return 1
  }

  return result.status ?? 1
}

let status = codegen(process.env)

if (status !== 0 && existsSync(SCHEMA_SNAPSHOT)) {
  console.warn(
    `\n⚠️  GraphQL codegen against the live API failed; retrying with the saved schema ${SCHEMA_SNAPSHOT}\n`
  )
  // codegen.ts takes the schema location from NEXT_PUBLIC_BALANCER_API_URL; a file path works there too.
  // Only this child process sees the override: the app itself still uses the real API URL.
  status = codegen({ ...process.env, NEXT_PUBLIC_BALANCER_API_URL: SCHEMA_SNAPSHOT })
}

process.exit(status)

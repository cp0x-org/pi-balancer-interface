import { config } from '@repo/lib/config/app.config'
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { registerApolloClient } from '@apollo/client-integration-nextjs'
import { mins, secs } from '@repo/lib/shared/utils/time'

const defaultHeaders = {
  'x-graphql-client-name': 'FrontendClient',
  'x-graphql-client-version': '1.0.0',
}

// cp0x: fail fast while the API is down (api-v3.balancer.fi since December 2026).
// Node's fetch waits minutes for a host that accepts the connection but never answers, and
// every server-rendered page would hang that long. So an API call is given a short timeout,
// and after a failed call the API is not tried again for a while: until then each call
// fails at once instead of waiting for the timeout. ApolloGlobalDataProvider turns the
// failure into a fallback page.
const API_TIMEOUT_MS = secs(10).toMs()
const API_RETRY_AFTER_MS = mins(5).toMs()
let apiUnavailableUntil = 0

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit) {
  if (Date.now() < apiUnavailableUntil) {
    throw new Error('Balancer API is unreachable, not retried yet')
  }

  const timeout = AbortSignal.timeout(API_TIMEOUT_MS)
  const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout

  try {
    return await fetch(input, { ...init, signal })
  } catch (error) {
    apiUnavailableUntil = Date.now() + API_RETRY_AFTER_MS
    throw error
  }
}

export const { getClient: getApolloServerClient } = registerApolloClient(() => {
  return new ApolloClient({
    cache: new InMemoryCache({
      typePolicies: {
        GqlVotingPool: {
          keyFields: ['id', 'gauge', ['address']],
        },
      },
    }),
    link: new HttpLink({
      uri: config.apiUrl,
      headers: defaultHeaders,
      fetch: fetchWithTimeout,
    }),
  })
})

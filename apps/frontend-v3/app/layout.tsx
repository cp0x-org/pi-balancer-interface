import { Metadata } from 'next'
import { satoshiFont } from '@repo/lib/assets/fonts/satoshi/satoshi'
import NextTopLoader from 'nextjs-toploader'
import { SpeedInsights } from '@vercel/speed-insights/next'
import '@repo/lib/assets/css/global.css'
import Script from 'next/script'
import { PropsWithChildren } from 'react'
import { Providers } from '@repo/lib/shared/components/site/providers'
import { NavBarContainer } from '@bal/lib/components/navs/NavBarContainer'
import { ThemeProvider } from '@bal/lib/services/chakra/ThemeProvider'
import { BalancerLogoType } from '@bal/lib/components/imgs/BalancerLogoType'
import { Footer } from '@repo/lib/shared/components/navs/Footer'
import { ApiUnavailablePage } from '@bal/lib/components/pages/ApiUnavailablePage'

// cp0x: render pages at request time, not during `next build`. Every page goes through
// ApolloGlobalDataProvider, which queries the Balancer API, so prerendering made the image
// build fail whenever that API is unreachable (Cloudflare 522). API responses are still
// cached by their own `next.revalidate` settings, so this does not mean a query per request.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL('https://balancer.cp0x.com'),
  title: `Permissionless Balancer Interface by cp0x`,
  description: `Open-source, permissionless alternative frontend for Balancer liquidity pools and swaps hosted by cp0x at balancer.cp0x.com with no geo-restrictions.`,
  alternates: {
    canonical: 'https://balancer.cp0x.com/',
  },
  icons: [
    { rel: 'icon', type: 'image/x-icon', url: '/favicon.ico' },
    {
      rel: 'icon',
      type: 'image/png',
      url: '/favicon-light.png',
      media: '(prefers-color-scheme: light)',
    },
    {
      rel: 'icon',
      type: 'image/png',
      url: '/favicon-dark.png',
      media: '(prefers-color-scheme: dark)',
    },
  ],
  openGraph: {
    title: `Permissionless Balancer Interface by cp0x`,
    description: `Open-source, permissionless alternative frontend for Balancer liquidity pools and swaps hosted by cp0x at balancer.cp0x.com with no geo-restrictions.`,
    url: 'https://balancer.cp0x.com/',
    siteName: 'Permissionless Interfaces by cp0x',
    type: 'website',
  },
}

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <body
        className={satoshiFont.className}
        style={{ marginRight: '0px !important' }} // Required to prevent layout shift introduced by Rainbowkit
      >
        <noscript>
          <main style={{ maxWidth: 720, margin: '40px auto', padding: '0 16px', fontFamily: 'system-ui, sans-serif', lineHeight: 1.5 }}>
            <h1>Permissionless Balancer Interface by cp0x</h1>
            <p>
              Open-source, permissionless alternative frontend for Balancer liquidity pools, swaps and
              portfolio management hosted at <a href="https://balancer.cp0x.com/">balancer.cp0x.com</a>{' '}
              with no geo-restrictions.
            </p>
            <p>
              Part of <a href="https://pi.cp0x.com/">Permissionless Interfaces by cp0x</a>. Source code on{' '}
              <a href="https://github.com/cp0x-org/pi-balancer-interface">GitHub</a>.
            </p>
          </main>
        </noscript>
        <NextTopLoader color="#7f6ae8" showSpinner={false} />
        <ThemeProvider>
          <Providers apiUnavailableFallback={<ApiUnavailablePage />}>
            <NavBarContainer />
            {children}
            <Footer
              logoType={<BalancerLogoType />}
              subTitle=""
              piTitle="Permissionless Balancer Interface by cp0x"
              title=""
            />
            <SpeedInsights />
            <Script async src="https://w.appzi.io/w.js?token=8TY8k" />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}

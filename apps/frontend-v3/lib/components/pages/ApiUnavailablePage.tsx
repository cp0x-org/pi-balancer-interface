import { DefaultPageContainer } from '@repo/lib/shared/components/containers/DefaultPageContainer'
import { Box, Button, Heading, Link, Text, VStack, Wrap, WrapItem } from '@chakra-ui/react'
import { BalancerLogoType } from '@bal/lib/components/imgs/BalancerLogoType'

const exitLinks = [
  { href: 'https://legacy.balancer.fi/', label: 'Withdraw liquidity', primary: true },
  { href: 'https://vebal.balancer.fi/', label: 'veBAL' },
  { href: 'https://redeem.balancer.fi/', label: 'Redeem BAL' },
  {
    href: 'https://github.com/balancer/exit-ui/blob/main/MANUAL_EXIT.md',
    label: 'Manual exit (contract calls)',
  },
]

const BIP_928_URL =
  'https://forum.balancer.fi/t/bip-928-orderly-winddown-of-balancer-and-distribution-of-the-treasury/7107'

/**
 * Shown in place of the app when the Balancer API cannot be reached.
 *
 * Balancer is winding down (BIP-928) and api-v3.balancer.fi stopped answering in
 * December 2026. Every page of this interface needs that API, so without this page each
 * request ended in "Something went wrong" (500).
 */
export function ApiUnavailablePage() {
  return (
    <DefaultPageContainer minH="80vh">
      <VStack align="start" maxW="2xl" spacing="lg">
        <Box color="font.primary" w="140px">
          <BalancerLogoType />
        </Box>
        <VStack align="start" spacing="md">
          <Heading size="md">Balancer is winding down</Heading>
          <VStack align="start" spacing="xs">
            <Text>
              The Balancer protocol is being wound down under BIP-928, and the public Balancer API
              this interface depends on is no longer reachable. Pools, swaps and portfolios cannot
              be shown.
            </Text>
            <Text>
              Funds stay in the Balancer smart contracts. Liquidity can be withdrawn with
              Balancer&apos;s open-source exit UI, which talks only to an RPC endpoint and needs no
              backend.
            </Text>
          </VStack>
        </VStack>
        <Wrap spacing="sm">
          {exitLinks.map(({ href, label, primary }) => (
            <WrapItem key={href}>
              <Button
                as="a"
                href={href}
                rel="noopener noreferrer"
                size="sm"
                target="_blank"
                variant={primary ? 'primary' : 'secondary'}
              >
                {label}
              </Button>
            </WrapItem>
          ))}
        </Wrap>
        <Text fontSize="sm" variant="secondary">
          Read the proposal:{' '}
          <Link href={BIP_928_URL} isExternal textDecoration="underline">
            BIP-928: Orderly winddown of Balancer
          </Link>
        </Text>
      </VStack>
    </DefaultPageContainer>
  )
}

# GFT.TV Premium subscriptions — rollout design

## Current state

GFT.TV is a public Express site with six viewing gateways and a Spotlight video catalogue. It does not have viewer sign-in, durable subscription records, checkout, or an entitlement service.

Spotlight publishing currently accepts free releases only. Its publication schema restricts the release_type field to free; submissions force that value, the public catalogue does not include the release type, and the media route serves approved free work publicly. Paid content therefore cannot be enabled safely by changing only the GFT.TV page.

This change prepares GFT.TV to recognize an explicit Premium tier and fail closed at its playback proxy. Free catalogues and free media keep their existing behavior. Premium playback returns HTTP 403 with Cache-Control: no-store until viewer identity and payment entitlement checks exist.

## Recommended client offer

Launch with a free catalogue plus one GFT.TV Premium monthly membership for selected on-demand video: Spotlight films, dramas, comedies and other approved video. Keep the existing sports, sports news, music and culture gateways free at launch unless an individual title has an approved paid release.

Do not set a price or currency in code. The Trust must approve the launch countries, price, refund rules and creator revenue terms before taking payment. Start with monthly subscriptions; add annual plans, family bundles or one-off rentals only after billing support is operating reliably.

## Beneficiary portal entry

The Family Chat page now includes a GFT.TV service card. It explains the beneficiary value—family storytelling and culture, learning and discovery, and an audience for approved Spotlight creators—and opens GFT.TV in a separate tab.

The card is a service doorway, not a paid entitlement. Current GFT-TV public viewing can be browsed there. A beneficiary's Family Chat sign-in does not currently authenticate into GFT.TV or automatically include a future Premium plan. Do not advertise Premium as a beneficiary benefit until the identity and entitlement link is implemented and the Trust approves the access policy.

## Required production flow

1. Add verified viewer sign-in or a secure GFT identity hand-off. Bind access to the server-verified viewer ID, never a browser-supplied email or isPaid value.
2. Add durable subscription storage. Record customer ID, provider IDs, plan, currency, status, paid-through time, cancellation state and processed webhook event IDs. Never store card number or CVV.
3. Select a payment provider that supports the countries and methods the Trust will offer, recurring billing, refunds, signed webhooks and reliable subscription status events.
4. Implement checkout and signed, idempotent webhooks. Grant access only after confirmed payment. Handle renewals, failed payments, cancellation, refunds, disputes and expiry.
5. Extend Spotlight release terms and review so the creator can request a paid release, confirms the paid distribution rights, and authorised reviewers approve its access tier and territories. Keep free as the default.
6. Change the Spotlight source API so paid metadata is explicit and paid media is never served by its current public media endpoint.
7. Gate GFT.TV playback on the server against a current entitlement. Deliver paid streams from private storage using short-lived signed playback access, with private/no-store caching and range streaming.
8. Give members a clear billing page showing plan, price/currency, renewal date, payment history, cancellation and support contact. Maintain an audit trail for changes to subscriptions and release tiers.

## Guard already in GFT.TV

The catalogue adapter treats an explicit access_tier, accessTier, release_type or releaseType value of premium as Premium. Missing or unknown values default to free for compatibility with the existing catalog. Premium cards are labelled and do not render a player. The media proxy independently looks up the catalogue record and denies Premium media, so hiding the player is not the security boundary.

Keep this guard in place. The current Spotlight source does not yet produce Premium releases, and no subscription checkout is active. Do not expose paid source media publicly or enable a demo payment path.


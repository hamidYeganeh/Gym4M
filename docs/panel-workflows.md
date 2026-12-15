# Panel workflows

Run migration 015 after 014. Restart the API after changing its environment. From apps/backend run `node --env-file=.env scripts/check-sms.mjs` to check Kavenegar credit, approval and template placeholders without requesting a code. A missing ROLE template affects role decisions separately from sign-in.

The local panel kit follows [Ecme](https://ecme-react.themenate.net/). The adapted side layout, RTL forms and desktop tables use local components. Mobile views use cards.

## CRM

Open /business/crm or /admin/crm. Club owners and authorized admins with ticket access share the contact timeline. Notes are visible to both sides. Member records come from bookings and passes. Add walk-in leads separately. A duplicate lead phone within the same club is rejected. Saving an activity replaces the follow-up date. Leave it blank to clear the reminder. Filter by due date to review outstanding contacts. The lifecycle stages follow [HubSpot's workflow guidance](https://knowledge.hubspot.com/records/use-lifecycle-stages).

## In-app ads

Open /business/ads or /admin/ads. Set the dates in local device time. The preview links to the club page. An admin with content access approves or rejects the submission. A paused ad requires review before it can run again. The review states follow [Google Ads review guidance](https://support.google.com/google-ads/answer/6327680?hl=en).

One eligible ad is randomly selected per refresh. The app refreshes every minute. A signed-in athlete counts once per ad per Tehran calendar day after half the ad enters the viewport or a click occurs. Clicks count at most once on the same basis. Anonymous visits are excluded. These first-party counts are for reporting only. There is no paid placement billing or external network integration.

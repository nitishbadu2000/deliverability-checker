/**
 * Seed 50 ProviderDefinitions (outbound sequencers).
 * Real providers: Smartlead, Instantly, Lemlist + mock adapters.
 * Others are placeholders for future integration.
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const providers = [
  { name: "Smartlead", slug: "smartlead", logoUrl: "/logos/smartlead.svg", authType: "api_key" as const, docsUrl: "https://helpcenter.smartlead.ai/en/articles/125-full-api-documentation", description: "Cold email sequences" },
  { name: "Instantly", slug: "instantly", logoUrl: "/logos/instantly.svg", authType: "api_key" as const, docsUrl: "https://developer.instantly.ai/", description: "Cold email at scale" },
  { name: "Lemlist", slug: "lemlist", logoUrl: "/logos/lemlist.svg", authType: "api_key" as const, docsUrl: "https://developer.lemlist.com/", description: "Personalized cold emails" },
  { name: "Mock Provider A", slug: "mock-provider-a", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Demo/testing" },
  { name: "Mock Provider B", slug: "mock-provider-b", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Demo/testing" },
  // Placeholder providers (no adapter yet - authType api_key for future)
  { name: "Outreach", slug: "outreach", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.outreach.io/", description: "Sales engagement" },
  { name: "Salesloft", slug: "salesloft", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.salesloft.com/", description: "Revenue orchestration" },
  { name: "Apollo", slug: "apollo", logoUrl: null, authType: "api_key" as const, docsUrl: "https://apolloio.github.io/apollo-api-docs/", description: "Sales intelligence" },
  { name: "Woodpecker", slug: "woodpecker", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.woodpecker.co/", description: "Cold email automation" },
  { name: "Reply.io", slug: "reply-io", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.reply.io/", description: "Multi-channel sequences" },
  { name: "Mailshake", slug: "mailshake", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developer.mailshake.com/", description: "Outbound sales" },
  { name: "Snov.io", slug: "snov-io", logoUrl: null, authType: "api_key" as const, docsUrl: "https://snov.io/api", description: "Email finder & automation" },
  { name: "Mixmax", slug: "mixmax", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developer.mixmax.com/", description: "Sales engagement" },
  { name: "Yesware", slug: "yesware", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.yesware.com/", description: "Email tracking" },
  { name: "HubSpot Sales", slug: "hubspot-sales", logoUrl: null, authType: "oauth_custom" as const, docsUrl: "https://developers.hubspot.com/", description: "CRM & sequences" },
  { name: "Pipedrive", slug: "pipedrive", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.pipedrive.com/", description: "Sales CRM" },
  { name: "Close", slug: "close", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developer.close.com/", description: "Sales CRM" },
  { name: "Groove", slug: "groove", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Sales engagement" },
  { name: "Spokal", slug: "spokal", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Inbound marketing" },
  { name: "PersistIQ", slug: "persistiq", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Outbound prospecting" },
  { name: "QuickMail", slug: "quickmail", logoUrl: null, authType: "api_key" as const, docsUrl: "https://quickmail.io/", description: "Cold email" },
  { name: "Klenty", slug: "klenty", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Sales engagement" },
  { name: "Warmup Inbox", slug: "warmup-inbox", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Email warmup" },
  { name: "Lemwarm", slug: "lemwarm", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Lemlist warmup" },
  { name: "Smartlead Warmup", slug: "smartlead-warmup", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Email warmup" },
  { name: "Instantly Warmup", slug: "instantly-warmup", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Email warmup" },
  { name: "ScaleMail", slug: "scalemail", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Cold email" },
  { name: "SmartReach", slug: "smartreach", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Cold email" },
  { name: "Coldlytics", slug: "coldlytics", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Cold email analytics" },
  { name: "Mailmeteor", slug: "mailmeteor", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Gmail mail merge" },
  { name: "Yet Another Mail Merge", slug: "yamm", logoUrl: null, authType: "oauth_custom" as const, docsUrl: null, description: "Gmail mail merge" },
  { name: "Gmass", slug: "gmass", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Gmail mail merge" },
  { name: "Mailchimp", slug: "mailchimp", logoUrl: null, authType: "oauth_custom" as const, docsUrl: "https://mailchimp.com/developer/", description: "Email marketing" },
  { name: "SendGrid", slug: "sendgrid", logoUrl: null, authType: "api_key" as const, docsUrl: "https://docs.sendgrid.com/api-reference/", description: "Transactional email" },
  { name: "Postmark", slug: "postmark", logoUrl: null, authType: "api_key" as const, docsUrl: "https://postmarkapp.com/developer", description: "Transactional email" },
  { name: "Amazon SES", slug: "amazon-ses", logoUrl: null, authType: "api_key" as const, docsUrl: "https://docs.aws.amazon.com/ses/", description: "Transactional email" },
  { name: "Brevo", slug: "brevo", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.brevo.com/", description: "Marketing automation" },
  { name: "Klaviyo", slug: "klaviyo", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.klaviyo.com/", description: "Email marketing" },
  { name: "Customer.io", slug: "customer-io", logoUrl: null, authType: "api_key" as const, docsUrl: "https://customer.io/docs/api/", description: "Marketing automation" },
  { name: "ActiveCampaign", slug: "activecampaign", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.activecampaign.com/", description: "Marketing automation" },
  { name: "ConvertKit", slug: "convertkit", logoUrl: null, authType: "api_key" as const, docsUrl: "https://developers.convertkit.com/", description: "Email marketing" },
  { name: "Drip", slug: "drip", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Ecommerce marketing" },
  { name: "Zoho Campaigns", slug: "zoho-campaigns", logoUrl: null, authType: "oauth_custom" as const, docsUrl: "https://www.zoho.com/crm/developer/", description: "Email marketing" },
  { name: "Constant Contact", slug: "constant-contact", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Email marketing" },
  { name: "GetResponse", slug: "getresponse", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Email marketing" },
  { name: "AWeber", slug: "aweber", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Email marketing" },
  { name: "Omnisend", slug: "omnisend", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Marketing automation" },
  { name: "Drip Campaign", slug: "drip-campaign", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Drip campaigns" },
  { name: "Hunter", slug: "hunter", logoUrl: null, authType: "api_key" as const, docsUrl: "https://hunter.io/api-documentation", description: "Email finder" },
  { name: "Cognism", slug: "cognism", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "Sales intelligence" },
  { name: "ZoomInfo", slug: "zoominfo", logoUrl: null, authType: "api_key" as const, docsUrl: null, description: "B2B contact data" },
  { name: "Lusha", slug: "lusha", logoUrl: null, authType: "api_key" as const, docsUrl: "https://www.lusha.com/api/", description: "Contact enrichment" },
];

async function main() {
  for (const p of providers) {
    await prisma.providerDefinition.upsert({
      where: { slug: p.slug },
      create: {
        name: p.name,
        slug: p.slug,
        logoUrl: p.logoUrl,
        authType: p.authType,
        docsUrl: p.docsUrl,
        description: p.description,
      },
      update: {
        name: p.name,
        logoUrl: p.logoUrl,
        authType: p.authType,
        docsUrl: p.docsUrl,
        description: p.description,
      },
    });
  }
  console.log(`Seeded ${providers.length} provider definitions`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

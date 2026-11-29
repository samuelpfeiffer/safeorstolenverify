/** Oct 8 2026: blog index copy fixed by hand (Carfax price, AI-hype excerpt, "comprehensive", mobile-app keyword, featured article now the phone guide). */
import { Link } from '@/lib/router-compat';
import { PageSEO } from '@/components/seo/PageSEO';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Clock, Tag, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getRouteApi } from '@tanstack/react-router';
import { blogIndexQueryOptions } from '@/lib/blogPostQuery';
import { resolveLegacyRedirect, resolveRetiredBlogSlug } from '@/utils/legacyRedirectMap';

// Static articles for SEO (always shown as fallback + featured)
const staticArticles = [
  {
    title: 'Carfax and Free VIN Alternatives: Complete 2026 Guide',
    slug: 'carfax-vs-free-vin-alternatives',
    excerpt: 'What a paid Carfax report tells you that a free VIN check doesn\'t, and which free checks to run first when you want to know if a car is stolen.',
    category: 'Vehicle Safety',
    readTime: '10 min',
    keywords: ['carfax alternative', 'free vin check 2026', 'carfax safeorstolen comparison']
  },
  {
    title: 'How to Check if a Phone is Stolen Before Buying in 2026',
    slug: 'how-to-check-if-phone-stolen',
    excerpt: 'How to find the IMEI, run a stolen and blacklist check, and spot the red flags at the meetup before you pay for a used phone.',
    category: 'Buying Guides',
    readTime: '8 min',
    keywords: ['phone verification 2026', 'IMEI check', 'stolen phone checker']
  },
  {
    title: 'How AI is Transforming Stolen Item Detection in 2026',
    slug: 'ai-stolen-item-detection-2026',
    excerpt: 'What AI chat assistants like ChatGPT and Claude can and can\'t tell you about whether an item is stolen, and why a check against real theft reports still matters.',
    category: 'AI & Technology',
    readTime: '9 min',
    keywords: ['AI verification', 'ChatGPT stolen items', 'machine learning detection']
  },
  {
    title: 'Complete VIN Guide: Everything You Need to Know',
    slug: 'complete-vin-guide',
    excerpt: 'Where to find a Vehicle Identification Number, what each part of it means, and how to use it to check a car before you buy.',
    category: 'Vehicle Safety',
    readTime: '12 min',
    keywords: ['VIN decoder', 'vehicle history', 'car verification']
  },
  {
    title: 'Facebook Marketplace Safety Guide 2026',
    slug: 'facebook-marketplace-scams',
    excerpt: 'How to avoid scams and stolen goods on Facebook Marketplace in 2026. Verification tips, red flags, and how to use SafeOrStolen before buying.',
    category: 'Marketplace Safety',
    readTime: '10 min',
    keywords: ['facebook marketplace safety', 'avoid scams', 'verify items']
  },
  {
    title: 'Ultimate Marketplace Buyer\'s Guide',
    slug: 'ultimate-marketplace-buyers-guide',
    excerpt: 'Protect yourself on eBay, Facebook Marketplace, OfferUp, and Craigslist with this safety guide for secondhand purchases.',
    category: 'Marketplace Safety',
    readTime: '15 min',
    keywords: ['marketplace safety', 'buying guide', 'secondhand items']
  },
  {
    title: 'Complete IMEI Guide: Protect Yourself',
    slug: 'complete-imei-guide-protect-yourself',
    excerpt: 'Everything you need to know about IMEI numbers, blacklist checks, and protecting yourself from buying stolen or blacklisted smartphones.',
    category: 'Phone Security',
    readTime: '10 min',
    keywords: ['IMEI lookup', 'phone blacklist', 'mobile security']
  },
  {
    title: 'Firearm Serial Number Verification Guide',
    slug: 'firearm-serial-number-verification',
    excerpt: 'How to verify firearm serial numbers legally and safely. Check if guns are stolen before purchasing from private sellers.',
    category: 'Firearms Safety',
    readTime: '8 min',
    keywords: ['firearm verification', 'gun serial check', 'stolen firearm']
  },
  {
    title: 'Bicycle Stolen Serial Number Check Guide',
    slug: 'bicycle-stolen-serial-number-check',
    excerpt: 'Complete guide to finding and checking bicycle serial numbers. Verify if a bike is stolen before buying from Craigslist or marketplace.',
    category: 'Buying Guides',
    readTime: '7 min',
    keywords: ['bicycle serial number', 'bike stolen check', 'verify bike']
  },
  {
    title: 'Pawn Shop Stolen Item Verification',
    slug: 'pawn-shop-stolen-item-verification',
    excerpt: 'How pawn shops and resale stores can check serial numbers for theft reports before taking items in, including bulk checks.',
    category: 'Business',
    readTime: '9 min',
    keywords: ['pawn shop compliance', 'resale verification', 'business tools']
  },
  {
    title: 'How to Check if iPhone is Stolen',
    slug: 'how-to-check-if-iphone-stolen',
    excerpt: 'Step-by-step guide to verify any iPhone isn\'t stolen or blacklisted. IMEI check, Activation Lock, and SafeOrStolen verification.',
    category: 'Phone Security',
    readTime: '7 min',
    keywords: ['iPhone stolen check', 'IMEI verification', 'Apple verification']
  },
  {
    title: 'Scammer Tactics Exposed: Protect Yourself',
    slug: 'scammer-tactics-exposed',
    excerpt: 'Learn the most common scammer tactics used in secondhand marketplaces and how to protect yourself from fraud and stolen goods.',
    category: 'Fraud Prevention',
    readTime: '10 min',
    keywords: ['scam prevention', 'fraud tactics', 'marketplace scams']
  },
  {
    title: 'Theft Trends Report 2024',
    slug: 'theft-trends-report-2024',
    excerpt: 'Which items thieves target, how stolen goods get resold, and what that means for secondhand buyers.',
    category: 'Industry Insights',
    readTime: '9 min',
    keywords: ['theft statistics', 'stolen goods trends', 'crime data']
  },
  {
    title: 'Can You Run a Gun Serial Number Through NCIC?',
    slug: 'ncic-gun-serial-number-check',
    excerpt: 'Only police can search NCIC. What private citizens can do instead, including a free check of 220,000+ police reports of stolen guns.',
    category: 'Firearms Safety',
    readTime: '11 min',
    keywords: ['NCIC gun check', 'gun serial number check']
  },
  {
    title: 'ATF Gun Serial Number Check: What You Can and Can\'t Look Up',
    slug: 'atf-gun-serial-number-check',
    excerpt: 'The ATF has no public lookup and no gun registry. Here is what you can check instead, free, before you buy a used gun.',
    category: 'Firearms Safety',
    readTime: '12 min',
    keywords: ['ATF serial number check', 'used gun check']
  },
  {
    title: 'Stolen Gun Database by State: What You Can Search',
    slug: 'state-stolen-gun-database-guide',
    excerpt: 'Where stolen guns are recorded, which states offer a public search, and how to check a serial across 33 states and DC at once.',
    category: 'Firearms Safety',
    readTime: '5 min',
    keywords: ['stolen gun database', 'gun serial lookup by state']
  },
  {
    title: 'How to Check a Gun Serial Number at a Gun Show',
    slug: 'gun-show-serial-number-check',
    excerpt: 'How to check a gun serial number from your phone at a gun show: before you go, at the table, with walk-around sellers, and if it comes back stolen.',
    category: 'Firearms Safety',
    readTime: '5 min',
    keywords: ['gun show serial check', 'check gun before buying']
  },
  {
    title: 'Used Phone Buying Checklist: What to Check Before You Pay',
    slug: 'buying-used-phone-checklist',
    excerpt: 'Get and check the IMEI, match it in person, watch the seller remove their account, test everything, and pay safely.',
    category: 'Phone Security',
    readTime: '4 min',
    keywords: ['used phone checklist', 'IMEI check']
  },
  {
    title: 'How to Find the IMEI Number on Any Phone',
    slug: 'how-to-find-imei-number',
    excerpt: 'Dial *#06#, or find the IMEI in iPhone and Android settings, on the box or SIM tray, even on a locked phone.',
    category: 'Phone Security',
    readTime: '3 min',
    keywords: ['find IMEI number', 'IMEI *#06#']
  },
  {
    title: 'What Is a Blacklisted IMEI? (And Can You Unblacklist One?)',
    slug: 'what-is-a-blacklisted-imei',
    excerpt: 'What it means when carriers block a phone\'s IMEI after a loss, theft or unpaid bill, how to check it, and whether it can be removed.',
    category: 'Phone Security',
    readTime: '4 min',
    keywords: ['blacklisted IMEI', 'phone blacklist check']
  },
  {
    title: 'iCloud Locked Phone: What It Means for a Used-iPhone Buyer',
    slug: 'icloud-locked-phone-meaning',
    excerpt: 'What the Activation Lock screens say, why a used iPhone is still tied to someone else\'s Apple Account, and who can remove it.',
    category: 'Phone Security',
    readTime: '3 min',
    keywords: ['iCloud locked', 'activation lock']
  },
  {
    title: 'I Bought a Stolen Phone. What Do I Do Now?',
    slug: 'bought-stolen-phone-what-to-do',
    excerpt: 'What to do, in order: stop using it, keep the evidence, report it to police, and try to get your money back.',
    category: 'Phone Security',
    readTime: '4 min',
    keywords: ['bought stolen phone', 'what to do']
  },
  {
    title: 'Free VIN Lookup 2026: Check If Any Vehicle Is Stolen',
    slug: 'free-vin-lookup-guide',
    excerpt: 'Run a free VIN check for theft reports, year, make, model and open recalls in seconds, plus the other checks to run before buying.',
    category: 'Vehicle Safety',
    readTime: '7 min',
    keywords: ['free VIN lookup', 'stolen car check']
  },
  {
    title: 'How to Check if a Guitar Is Stolen Before You Buy It',
    slug: 'check-if-guitar-stolen',
    excerpt: 'How to check a used guitar before a Craigslist or Marketplace meetup: read the serial, run it, and know what a match means.',
    category: 'Buying Guides',
    readTime: '3 min',
    keywords: ['guitar serial check', 'stolen guitar']
  },
  {
    title: 'How to Verify an Item Before You Meet the Seller',
    slug: 'verify-item-before-meetup',
    excerpt: 'What to check before and at a Facebook Marketplace or OfferUp meetup, what to test, and when to walk away.',
    category: 'Marketplace Safety',
    readTime: '14 min',
    keywords: ['meetup checklist', 'marketplace safety']
  },
  {
    title: 'How to Check if Something Is Stolen From Your Phone',
    slug: 'stolen-verification-app-guide',
    excerpt: 'Which number to look up for phones, cars, guns, bikes and laptops, and how to run the check on your phone at a meetup.',
    category: 'Buying Guides',
    readTime: '6 min',
    keywords: ['stolen check app', 'check if stolen']
  },
  {
    title: 'Stolen, Blacklisted or Locked? The Checks a Used Item Needs',
    slug: 'complete-verification-guide',
    excerpt: 'What each check catches, who can run it, and which ones a used phone, car or bike needs.',
    category: 'Buying Guides',
    readTime: '6 min',
    keywords: ['stolen check', 'blacklist check']
  },
  {
    title: 'How to Read a Stolen Check Result',
    slug: 'verification-methodology',
    excerpt: 'What reported stolen, possible match and no report found mean, and what to do after each.',
    category: 'Buying Guides',
    readTime: '6 min',
    keywords: ['stolen check result', 'no report found']
  },
  {
    title: 'How Reliable Are Stolen Item Databases?',
    slug: 'data-source-credibility-stolen-goods-verification',
    excerpt: 'Police reports, carrier blacklists, owner registries and web results: how reliable each source is and how to judge a stolen check.',
    category: 'Industry Insights',
    readTime: '6 min',
    keywords: ['stolen item database', 'data sources']
  },
  {
    title: 'How to Sell Verified Items on Any Marketplace',
    slug: 'how-to-sell-verified-items',
    excerpt: 'Check an item before listing it and share a dated Proof of Clean Purchase record buyers can review.',
    category: 'Marketplace Safety',
    readTime: '6 min',
    keywords: ['sell verified items', 'proof of clean purchase']
  },
];

const categories = [
  'All Articles',
  'Buying Guides',
  'Vehicle Safety',
  'Phone Security',
  'Marketplace Safety',
  'Fraud Prevention',
  'Technology',
  'Industry Insights',
  'Case Studies',
  'Electronics Safety',
  'Verification'
];

// Strip HTML tags from content for clean text display
function stripHtml(html: string | null): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ').replace(/\s+/g, ' ').trim();
}

// Calculate reading time from content length
function calculateReadTime(content: string | null): string {
  if (!content) return '5 min';
  const words = stripHtml(content).split(/\s+/).length;
  const minutes = Math.max(3, Math.ceil(words / 200));
  return `${minutes} min`;
}

const blogIndexRoute = getRouteApi('/blog/');

export default function BlogIndexPage() {
  // Fetch dynamic blog posts from database. The route loader's posts seed the first render so it
  // matches the server HTML (Nov 29 2026: fixes React error #418 and a second fetch on load).
  const loaderPosts = blogIndexRoute.useLoaderData();
  const { data: dbArticles, isLoading } = useQuery({
    ...blogIndexQueryOptions(),
    initialData: loaderPosts ?? undefined,
  });

  // Combine static and dynamic articles, removing duplicates by slug
  const staticSlugs = new Set(staticArticles.map(a => a.slug));
  const dynamicArticles = (dbArticles || [])
    .filter(a => !staticSlugs.has(a.slug) && !resolveLegacyRedirect(`/blog/${a.slug}`) && !resolveRetiredBlogSlug(a.slug))
    .map(article => ({
      title: article.title,
      slug: article.slug,
      excerpt: stripHtml(article.excerpt) || stripHtml(article.content)?.substring(0, 200) || article.title,
      category: 'Latest Articles',
      readTime: article.reading_time ? `${article.reading_time} min` : calculateReadTime(article.content),
      keywords: article.meta_keywords?.split(',').map((k: string) => k.trim()).slice(0, 3) || ['verification', 'safety'],
      fromDb: true
    }));

  // Show static articles first, then dynamic ones
  const allArticles = [...staticArticles, ...dynamicArticles];
  const featuredArticle = staticArticles[1]; // "How to check if phone stolen"

  return (
    <>
      <PageSEO
        title="Blog - Stolen Item Guides & Safety Tips"
        description="Guides to checking secondhand items before you buy: finding the IMEI, VIN or serial number, spotting stolen goods on marketplaces, and what to do next."
        keywords="stolen item checker, verification guides, marketplace safety, IMEI lookup, VIN checks, buying guides, vehicle history alternative, free web app"
        canonical="/blog"
        type="website"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'SafeOrStolen Blog - Stolen Item Verification Guides 2026',
          description: 'Guides on checking secondhand items and avoiding stolen goods. SafeOrStolen covers phones, vehicles, license plates, electronics, power tools, firearms, and bicycles in one place.',
          url: 'https://safeorstolen.com/blog',
          publisher: {
            '@type': 'Organization',
            name: 'SafeOrStolen',
            logo: {
              '@type': 'ImageObject',
              url: 'https://safeorstolen.com/sos-logo.png'
            }
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': 'https://safeorstolen.com/blog'
          }
        }}
      />
      <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/10 pt-20">
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              SafeOrStolen Blog
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Plain guides to checking secondhand items before you buy, and what to do if something looks stolen
            </p>
            {dbArticles && dbArticles.length > 0 && (
              <p className="text-sm text-muted-foreground mt-4">
                {allArticles.length} articles available
              </p>
            )}
          </div>

          {/* Categories */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((category) => (
              <button
                key={category}
                className="px-4 py-2 rounded-full text-sm font-semibold bg-secondary/10 hover:bg-secondary/20 text-foreground transition-colors border border-secondary/20"
              >
                {category}
              </button>
            ))}
          </div>

          {/* Featured Article */}
          <Card className="mb-12 overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-background to-muted/10">
            <CardContent className="p-8">
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold">
                  FEATURED
                </span>
                <span className="text-sm text-muted-foreground">{featuredArticle.category}</span>
              </div>
              <h2 className="text-3xl font-bold mb-4 hover:text-primary transition-colors">
                <Link to={`/blog/${featuredArticle.slug}`}>
                  {featuredArticle.title}
                </Link>
              </h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                {featuredArticle.excerpt}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {featuredArticle.readTime} read
                  </span>
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    {featuredArticle.keywords.slice(0, 2).join(', ')}
                  </div>
                </div>
                <Link
                  to={`/blog/${featuredArticle.slug}`}
                  className="flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
                >
                  Read Article
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Loading more articles...</span>
            </div>
          )}

          {/* Article Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allArticles.map((article) => (
              <Card key={article.slug} className="overflow-hidden hover:border-primary/40 transition-all hover:shadow-lg group">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-1 rounded-[0.25rem] bg-secondary/10 text-secondary text-xs font-bold">
                      {article.category}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {article.readTime}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    <Link to={`/blog/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div className="flex flex-wrap gap-1">
                      {article.keywords.slice(0, 2).map((keyword) => (
                        <span key={keyword} className="text-xs px-2 py-1 rounded-[0.25rem] bg-muted/50 text-muted-foreground">
                          {keyword}
                        </span>
                      ))}
                    </div>
                    <Link
                      to={`/blog/${article.slug}`}
                      className="text-primary text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all"
                    >
                      Read
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-16 text-center">
            <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
              <CardContent className="p-12">
                <h2 className="text-3xl font-bold mb-4">Start Verifying Items Today</h2>
                <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
                  Enter an IMEI, VIN or serial number and see in a few seconds whether it's been reported stolen. Your first check is free.
                </p>
                <Link to="/verify">
                  <button className="px-8 py-4 bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold rounded-lg hover:opacity-90 transition-opacity text-lg">
                    Verify an Item Now
                  </button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}

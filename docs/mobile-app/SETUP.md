# SafeOrStolen app: getting it into Google Play and the App Store

App ID (both stores, permanent): **`com.safeorstolen.app`**. App name: **SafeOrStolen**.

## How the app works

- The app opens **safeorstolen.com** inside a native shell (Capacitor 8). Every website update in Lovable
  shows up in the app straight away, with no new store release needed.
- The app adds what a website can't do: the phone's **native barcode scanner** (IMEI, serial and VIN barcodes),
  an app icon and splash screen, a bottom tab bar, and an offline screen.
- Inside the app, **Google sign-in is hidden** (Google blocks it in embedded web views, and Apple would then
  require Sign in with Apple), and **install-our-app banners are hidden**. The website is unchanged.
- **Account deletion** (required by both stores) is at **https://safeorstolen.com/delete-account**, linked from
  Profile and from the app's Settings tab. It cancels Stripe subscriptions first, then deletes the account.
- **Push notifications are off in version 1.** Turning them on needs Firebase (Android) and an APNs key (iOS).
  See "Later" at the bottom.

## Step 1. Publish the website changes (required first)

The app loads the live site, so the scanner, account deletion and app-only tweaks must be live before review.
Merge the pull request and publish in Lovable. Then check that https://safeorstolen.com/delete-account loads.

## Step 2. Create the developer accounts (only you can do this)

| | Google Play | Apple App Store |
|---|---|---|
| Sign up | https://play.google.com/console/signup | https://developer.apple.com/programs/enroll/ |
| Cost | $25 once | $99 a year |
| Needs | Government ID, phone, payment card | Apple ID with two-factor sign-in, government ID |
| Account type | **Organization** if you have a D-U-N-S number (skips the 14-day tester rule below) | Organization needs a D-U-N-S number; Individual shows your own name as the seller |

**Google Play rule for new personal accounts:** you must run a **closed test with at least 12 testers for 14 days
in a row** before you can publish to everyone. Organization accounts don't have this rule.

## Step 3. Connect Codemagic (builds the apps for free)

Builds run on **Codemagic**, using `codemagic.yaml` in this repo. A personal account gets 500 free build
minutes a month on Apple M2 machines. One Android plus one iPhone build should use roughly 30–40 minutes.
Builds only start when you press **Start new build**. GitHub Actions copies of the same builds are kept as a
backup, but GitHub won't run them while the account has a billing lock.

1. Go to https://codemagic.io/signup and choose **Sign up with GitHub** (account **samuelpfeiffer**).
2. Click **Add application**, pick **GitHub**, then the repository **samuelpfeiffer/safeorstolenverify**.
   When asked for the project type, choose **Other**. Codemagic reads `codemagic.yaml` from the branch you build.
3. Use the **personal** account, not a Team: free minutes only apply to personal accounts.

## Step 4. Android: upload key, then build

The upload key was created for you (`upload.jks` and `README-KEEP-SECRET.txt`, sent to you in chat).
**Save both in your password manager first.** Codemagic won't let you download the key again.

1. In Codemagic, open **Settings → codemagic.yaml settings → Code signing identities → Android keystores**.
2. Upload `upload.jks` and fill in:
   - Keystore password and Key password: the password in `README-KEEP-SECRET.txt` (both are the same)
   - Key alias: `safeorstolen-upload`
   - Reference name: **`safeorstolen_upload`** (must match exactly)
3. Open the app in Codemagic → **Start new build** → workflow **Android release (.aab)** → branch `main`.
4. When it finishes (you also get an email), download the `.aab` from the build page.
5. In Play Console: **Test and release → Testing → Internal testing → Create new release**, and upload the
   `.aab`. Google requires the first upload to be done by hand. Automatic uploads can be turned on later
   (see the comments in `codemagic.yaml`).

## Step 5. iPhone: Apple key, certificate, profile, then build

**In Apple's websites:**
1. **Register the App ID.** In https://developer.apple.com/account/resources/identifiers, click **+**, then
   **App IDs**, then **App**. Description `SafeOrStolen`, Bundle ID **Explicit** `com.safeorstolen.app`,
   then **Register**.
2. **Create the app record.** In https://appstoreconnect.apple.com, go to **Apps → + → New App**: iOS, name
   `SafeOrStolen`, English (U.S.), bundle ID `com.safeorstolen.app`, SKU `safeorstolen-ios`.
3. **Create an API key.** In App Store Connect, go to **Users and Access → Integrations → App Store Connect API
   → Team Keys → +**. Name `Codemagic`, Access **Admin**. Download the `.p8` file (Apple only allows one
   download). Note the **Key ID** and the **Issuer ID**.

**In Codemagic:**
4. Open **Settings → Integrations → Developer Portal → Connect** (or **Manage keys → Add key**).
   - App Store Connect API key name: **`safeorstolen_asc`** (must match exactly)
   - Enter the Issuer ID and Key ID, upload the `.p8`, then **Save**.
5. Open **Code signing identities → iOS certificates → Generate certificate**: reference name
   `safeorstolen_distribution`, type **Apple Distribution**, key `safeorstolen_asc`, **Create certificate**.
   Download it, note the password, then upload it on the **Upload certificate** tab as Codemagic asks.

**Back in Apple's website:**
6. At https://developer.apple.com/account/resources/profiles/add, choose **App Store Connect**, then App ID
   `com.safeorstolen.app`, then the certificate you just created. Name it `SafeOrStolen App Store` and
   click **Generate**.

**In Codemagic:**
7. **Code signing identities → iOS provisioning profiles → Fetch profiles**. Select `SafeOrStolen App Store`,
   give it any reference name, then **Download selected**.
8. Open the app → **Start new build** → workflow **iOS release (TestFlight)** → branch `main`.
   The build uploads itself to App Store Connect and shows up in **TestFlight** about 10–30 minutes later.

**New version later:** change `APP_VERSION_NAME` in `codemagic.yaml` (for example `1.0.1`). Build numbers go
up automatically.

## Step 6. Fill in the store listings

Copy the text from `STORE_LISTING.md`. The icon and Play banner are in `store-assets/`.

**Screenshots:** take them on a real phone running the test build (TestFlight / internal testing):
- Apple: at least 3 screenshots from a 6.9-inch or 6.7-inch iPhone (for example iPhone 15/16/17 Pro Max).
- Google: at least 2 phone screenshots.
- Good shots: home screen, Scan button open on a barcode, a result, history, pricing.

## Step 7. Submit

- **Google:** Play Console → **Publishing overview → Send for review**. Personal accounts must finish the 14-day,
  12-tester closed test first.
- **Apple:** App Store Connect → your app → choose the TestFlight build → **Add for Review**. In **App Review
  Information**, give a test login (an email account with a check or two on it). Reviewers need it to see
  the checker.
- **Availability:** start with the **United States only** on both stores. US rules let the app use your
  existing Stripe website checkout. Outside the US, Apple requires its own in-app purchase system for digital checks.

## Later

- **Push notifications:** add Firebase (`android/app/google-services.json`) and an Apple APNs key, put
  `'@capacitor/push-notifications'` back in `includePlugins` in `capacitor.config.ts`, and turn on the
  Push Notifications capability in Xcode.
- **Other countries on iPhone:** add Apple in-app purchases for the $4.99 check and the $10/month plan.
- **Changing the app shell** (icon, permissions, plugins): edit, then run both Codemagic builds again with a higher `APP_VERSION_NAME`.
  Website changes don't need a new release.

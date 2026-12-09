import { Link } from "@/lib/router-compat";
import { SerialLocationGuide } from "@/components/guides/SerialLocationGuide";

/**
 * Dec 1 2026: /where-is-the-serial-number-on-iphone. Where to find the serial number and IMEI on every
 * iPhone, plus AirPods. /imei-checker stays the check page and this guide sends readers there.
 * Facts come from Apple Support's own pages, read Dec 1 2026 (articles 108037, 102858 and 108041):
 * - Settings > General > About shows the serial number; scroll down for EID, IMEI/MEID and ICCID;
 *   touch and hold a number to copy it.
 * - A computer (Finder on macOS Catalina or later, iTunes on older macOS, Apple Devices or iTunes on
 *   Windows) shows the serial; for iPhone click Phone Number under the device name for IMEI.
 * - Apple Account Devices list shows the device. The original box's barcode label shows the serial
 *   and IMEI/MEID.
 * - IMEI on the SIM tray: iPhone 6s/6s Plus through iPhone 13 family, SE 2nd and 3rd gen, 7, 8, X, XR,
 *   XS, 11, 12. IMEI engraved on the back: iPhone 5, 5c, 5s, 6, 6 Plus, SE 1st gen. Serial and IMEI on
 *   the SIM tray: iPhone 3G, 3GS, 4 (GSM), 4s. iPhone 14 models and later have no IMEI engraving.
 * - AirPods/AirPods Pro: underside of the charging case lid; AirPods Max: under the left ear cushion;
 *   paired iPhone: Settings > Bluetooth > AirPods > More Info button; also next to the box barcode.
 * The *#06# dial code isn't on Apple's page, so it isn't claimed here.
 */
const FIG = {
  settings: {
    src: "/images/guides/iphone-settings-serial-imei.svg",
    alt: "Diagram of iPhone Settings, General, About, with the Serial Number line and, further down, the IMEI line highlighted",
    caption:
      "Settings > General > About. The serial number is in the list; scroll down for the IMEI.",
    width: 800,
    height: 480,
  },
  tray: {
    src: "/images/guides/iphone-sim-tray-and-back-imei.svg",
    alt: "Diagram showing the IMEI printed on an iPhone SIM tray, and the IMEI engraved on the back of older iPhones",
    caption:
      "IMEI on the SIM tray (iPhone 6s through 13, SE 2nd and 3rd gen) or engraved on the back (iPhone 5 through 6 Plus, SE 1st gen).",
    width: 800,
    height: 400,
  },
  airpods: {
    src: "/images/guides/airpods-serial-number-location.svg",
    alt: "Diagram showing the AirPods serial number on the underside of the charging case lid, and on AirPods Max under the left ear cushion",
    caption:
      "AirPods and AirPods Pro: under the case lid. AirPods Max: under the left ear cushion.",
    width: 800,
    height: 370,
  },
};

const FAQS = [
  {
    question: "Where is the IMEI on an iPhone?",
    answer:
      "Open Settings, tap General, then tap About and scroll down to IMEI. On iPhone 6s through the iPhone 13 family and the iPhone SE (2nd and 3rd generation), the IMEI is also printed on the SIM tray. On iPhone 5 through iPhone 6 Plus and the first iPhone SE, it's engraved on the back.",
  },
  {
    question: "Where is the IMEI on an iPhone 14, 15 or newer?",
    answer:
      "In Settings > General > About, and on the barcode label of the original box. Apple says iPhone 14 models and later don't have an IMEI engraving, so the phone itself and the box are the places to look.",
  },
  {
    question: "Is the iPhone serial number the same as the IMEI?",
    answer:
      "No. The serial number is Apple's number for that device. The IMEI is the number carriers use to identify the phone on their networks. Both are in Settings > General > About. For a stolen phone check, the IMEI is the one to use.",
  },
  {
    question: "How do I find the IMEI if my iPhone won't turn on?",
    answer:
      "Look at the SIM tray on iPhone 6s through iPhone 13, the back of the phone on iPhone 5 through 6 Plus, or the barcode label on the original box. You can also connect the iPhone to a computer and look in Finder, the Apple Devices app or iTunes if the computer can still see it.",
  },
  {
    question: "Can I see my iPhone serial number without the phone?",
    answer:
      "Yes. Sign in to your Apple Account on another device and open your list of devices, or check the barcode label on the original box or your receipt.",
  },
  {
    question: "Where is the serial number on AirPods?",
    answer:
      "On AirPods and AirPods Pro, it's printed on the underside of the charging case lid. On AirPods Max, take off the left ear cushion to see it. On a paired iPhone, go to Settings > Bluetooth and tap the More Info button next to your AirPods.",
  },
  {
    question: "Can I check if an iPhone is stolen with the IMEI?",
    answer:
      "Yes. Enter the IMEI on SafeOrStolen to see if the phone has been reported stolen. It takes a few seconds and your first check is free. Paid checks also search the lost and stolen phone blacklist.",
  },
];

export default function WhereIsIPhoneSerialNumberPage() {
  return (
    <SerialLocationGuide
      path="/where-is-the-serial-number-on-iphone"
      title="Where Is the Serial Number and IMEI on an iPhone? Every Model | SafeOrStolen"
      description="Find the iPhone serial number and IMEI in Settings > General > About, on the SIM tray (iPhone 6s to 13), engraved on the back (iPhone 5 to 6 Plus) or on the box. Plus where the AirPods serial is."
      keywords="iphone serial number, where is the imei on an iphone, iphone imei location, iphone sim tray imei, iphone 15 imei, iphone serial number vs imei, find iphone imei without phone, airpods serial number location"
      h1="Where Is the Serial Number and IMEI on an iPhone?"
      breadcrumbName="iPhone serial number and IMEI"
      dateModified="2026-12-01"
      intro={
        <p>
          Every iPhone has a serial number and an IMEI, and you'll find both in
          Settings. Depending on the model, the IMEI may also be printed on the
          SIM tray or engraved on the back. This guide shows where to look on
          every iPhone, what to do if the phone won't turn on, and where the
          serial number is on AirPods. Once you have the IMEI, you can{" "}
          <Link to="/imei-checker" className="text-primary underline">
            check if the iPhone is stolen
          </Link>{" "}
          in a few seconds.
        </p>
      }
      quickAnswer={{
        question: "Where is the serial number and IMEI on an iPhone?",
        answer:
          "Open Settings, tap General, then tap About. The serial number is in the list, and the IMEI is further down. Touch and hold either number to copy it. On iPhone 6s through the iPhone 13 family and the iPhone SE (2nd and 3rd generation), the IMEI is also printed on the SIM tray. On iPhone 5 through iPhone 6 Plus and the first iPhone SE, it's engraved on the back. iPhone 14 and later have no engraving, so use Settings or the box label.",
      }}
      heroFigure={FIG.settings}
      stepsHeading="How to find the serial number and IMEI on an iPhone"
      steps={[
        {
          name: "Open Settings",
          text: "Open the Settings app and tap General.",
          image: FIG.settings.src,
        },
        {
          name: "Tap About",
          text: "Tap About. The serial number is in the list.",
          image: FIG.settings.src,
        },
        {
          name: "Scroll to the IMEI",
          text: "Scroll down to find the IMEI, along with the EID and ICCID.",
          image: FIG.settings.src,
        },
        {
          name: "Copy and check",
          text: "Touch and hold the IMEI to copy it, then paste it into a SafeOrStolen check before you pay.",
          image: FIG.settings.src,
        },
      ]}
      sections={[
        {
          id: "by-model",
          heading: "iPhone serial number and IMEI location by model",
          body: [
            "Settings > General > About works on every iPhone that turns on. Where else the numbers appear depends on the model.",
          ],
          table: {
            columns: ["iPhone models", "Serial number", "IMEI"],
            rows: [
              [
                "iPhone 14 and later",
                "Settings > General > About, and the box label",
                "Settings > General > About, and the box label (no engraving)",
              ],
              [
                "iPhone 6s through iPhone 13 family, iPhone SE (2nd and 3rd gen)",
                "Settings > General > About",
                "Settings, and printed on the SIM tray",
              ],
              [
                "iPhone 5, 5c, 5s, 6, 6 Plus, iPhone SE (1st gen)",
                "Settings > General > About",
                "Settings, and engraved on the back",
              ],
              [
                "iPhone 3G, 3GS, 4 (GSM), 4s",
                "Printed on the SIM tray",
                "Printed on the SIM tray",
              ],
            ],
          },
          figure: FIG.tray,
        },
        {
          id: "other-ways",
          heading: "Other ways to find an iPhone serial number or IMEI",
          list: [
            "On a computer: connect the iPhone and open Finder on a Mac (iTunes on older Macs) or the Apple Devices app or iTunes on Windows. Click the model name under the device name for the serial number, or Phone Number for the IMEI.",
            "In your Apple Account: open your list of devices and select the iPhone.",
            "On the box: the barcode label on the original packaging shows the serial number and the IMEI.",
          ],
        },
        {
          id: "serial-vs-imei",
          heading: "Serial number vs IMEI: which one to check",
          body: [
            "The serial number is Apple's number for the device. The IMEI is the number carriers use for the phone on their networks, and it's the one people report when a phone is stolen. Use the IMEI when you check a used iPhone, and make sure the number in Settings matches the tray, the box or whatever the seller sent you.",
          ],
        },
        {
          id: "airpods",
          heading: "Where is the serial number on AirPods?",
          body: [
            "On AirPods and AirPods Pro, the serial number is printed on the underside of the charging case lid. On AirPods Max, take off the left ear cushion to see it. If the AirPods are paired with an iPhone, go to Settings > Bluetooth and tap the More Info button next to them. It's also next to the barcode on the original box.",
            <>
              Then run it through the{" "}
              <Link
                to="/airpods-serial-number-check"
                className="text-primary underline"
              >
                AirPods serial number check
              </Link>
              .
            </>,
          ],
          figure: FIG.airpods,
        },
        {
          id: "buying-used",
          heading: "Buying a used iPhone? Use the IMEI like this",
          list: [
            "Ask the seller for a screenshot of Settings > General > About before you agree to meet.",
            <>
              Check the IMEI with{" "}
              <Link to="/imei-checker" className="text-primary underline">
                SafeOrStolen's IMEI checker
              </Link>
              . The first check is free.
            </>,
            "At the meetup, open Settings > General > About on the phone itself and make sure the IMEI matches.",
            "On models with a SIM tray IMEI, pop the tray out and compare that too.",
            "If the seller has the box, the barcode label should show the same serial number and IMEI.",
          ],
        },
        {
          id: "owners",
          heading: "Own an iPhone? Save the numbers now",
          body: [
            <>
              Take a screenshot of Settings &gt; General &gt; About and keep it
              somewhere other than the phone, along with your receipt. If the
              iPhone is ever stolen, give the IMEI to the police and your
              carrier, and{" "}
              <Link to="/report-stolen" className="text-primary underline">
                report it on SafeOrStolen
              </Link>
              , so anyone who checks that IMEI before buying sees your report.
            </>,
          ],
        },
      ]}
      faqs={FAQS}
      checkPath="/imei-checker"
      checkLabel="Check an iPhone IMEI"
      checkBlurb="SafeOrStolen checks the IMEI against its stolen-item reports in a few seconds, and paid checks also search the lost and stolen phone blacklist. Your first check is free."
      related={[
        { to: "/imei-checker", label: "Free IMEI checker" },
        {
          to: "/airpods-serial-number-check",
          label: "AirPods serial number check",
        },
        {
          to: "/blog/how-to-check-if-iphone-stolen",
          label: "How to check if an iPhone is stolen",
        },
        {
          to: "/where-is-the-serial-number-on-nintendo-switch",
          label: "Where is the serial number on a Nintendo Switch?",
        },
        {
          to: "/where-to-find-serial-number",
          label: "Where to find the serial number on any item",
        },
        {
          to: "/stolen-alerts",
          label: "Get an alert if an item is reported stolen",
        },
      ]}
    />
  );
}

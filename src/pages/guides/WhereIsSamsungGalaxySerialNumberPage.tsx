import { Link } from "@/lib/router-compat";
import { SerialLocationGuide } from "@/components/guides/SerialLocationGuide";

/**
 * Dec 2 2026: /where-is-the-serial-number-on-samsung-galaxy. Where to find the IMEI, serial number
 * and model number on a Samsung Galaxy phone or tablet. /check-samsung-stolen and /imei-checker stay
 * the check pages and this guide sends readers there.
 * Facts come from Samsung's own support pages, read Dec 2 2026 (US answer ANS00048604, Samsung
 * Canada "Find your Galaxy phone's IMEI, model number or serial number", Samsung Australia "How to
 * find phones model number, serial number or IMEI number"):
 * - Settings > About phone (About tablet on a tablet). AU: IMEI, model number and serial number show
 *   there; on lower software versions tap Status.
 * - Dial *#06# in the Phone app: IMEI and serial number appear. US and CA: only where the carrier
 *   supports it.
 * - Printed in small text near the bottom of the back of the device (US, CA: IMEI and serial; AU adds
 *   model number). Removable battery (for example XCover6 Pro): look under the battery.
 * - Original box may list the full IMEI and serial; carrier account details; sales receipt or contract.
 * - US: Samsung Members app > Support tab > tap the device's name at the top.
 * - Model numbers look like SM-G950W (Samsung Canada's S8 example).
 * None of the pages mentions the SIM tray, so this page doesn't either.
 */
const FIG = {
  settings: {
    src: "/images/guides/samsung-galaxy-about-phone-imei.svg",
    alt: "Diagram of a Samsung Galaxy phone showing Settings, About phone with the serial number and IMEI highlighted, and the Phone app with *#06# dialed",
    caption:
      "Settings > About phone shows the IMEI and serial number. Dialing *#06# shows them too, where your carrier supports it.",
    width: 800,
    height: 460,
  },
  printed: {
    src: "/images/guides/samsung-galaxy-back-and-box-imei.svg",
    alt: "Diagram showing the IMEI and serial number printed in small text near the bottom of the back of a Samsung Galaxy phone, and on the label of the original box",
    caption:
      "Samsung prints the IMEI and serial number in small text near the bottom of the back. The box label may list them too.",
    width: 800,
    height: 420,
  },
};

const FAQS = [
  {
    question: "Where is the IMEI on a Samsung Galaxy phone?",
    answer:
      "Open Settings and tap About phone. The IMEI is on that screen, along with the serial number and model number. You can also dial *#06# in the Phone app, where your carrier supports it. Samsung also prints the IMEI in small text near the bottom of the back of the phone.",
  },
  {
    question: "Does *#06# work on Samsung phones?",
    answer:
      "Yes, where your carrier supports it. Open the Phone app and dial *#06#. Once you enter the second #, the IMEI and serial number appear on screen. If nothing happens, use Settings > About phone instead.",
  },
  {
    question: "Where is the serial number on a Samsung Galaxy phone?",
    answer:
      "In Settings > About phone, by dialing *#06#, and printed in small text near the bottom of the back of the phone. The original box and your receipt or carrier contract may list it too.",
  },
  {
    question: "How do I find the IMEI on a Samsung phone that won't turn on?",
    answer:
      "Look at the small print near the bottom of the back of the phone, the label on the original box, your receipt or contract, or your account on your carrier's website. On a model with a removable battery, such as the Galaxy XCover6 Pro, look under the battery.",
  },
  {
    question: "Where is the IMEI on a Samsung Galaxy tablet?",
    answer:
      "Open Settings and tap About tablet. Samsung lists the same other places as for phones: the back of the device, the box, and your receipt or carrier account.",
  },
  {
    question: "What does a Samsung model number look like?",
    answer:
      "It starts with SM-, followed by letters and numbers. Samsung's own example is SM-G950W for certain Galaxy S8 models. You'll find it in Settings > About phone.",
  },
  {
    question: "Can I check if a Samsung phone is stolen with the IMEI?",
    answer:
      "Yes. Enter the IMEI on SafeOrStolen to see if the phone has been reported stolen. It takes a few seconds and your first check is free. Paid checks also search the lost and stolen phone blacklist.",
  },
];

export default function WhereIsSamsungGalaxySerialNumberPage() {
  return (
    <SerialLocationGuide
      path="/where-is-the-serial-number-on-samsung-galaxy"
      title="Where Is the IMEI and Serial Number on a Samsung Galaxy? 5 Ways | SafeOrStolen"
      description="Find a Samsung Galaxy IMEI and serial number in Settings > About phone, by dialing *#06#, on the back of the phone, or on the box. With diagrams, plus what to do if the phone won't turn on."
      keywords="samsung imei, where is the imei on a samsung phone, samsung serial number, samsung galaxy imei, *#06# samsung, samsung model number, find imei samsung without phone, samsung tablet imei"
      h1="Where Is the IMEI and Serial Number on a Samsung Galaxy?"
      breadcrumbName="Samsung Galaxy IMEI and serial number"
      dateModified="2026-12-02"
      intro={
        <p>
          Every Samsung Galaxy phone has an IMEI, a serial number and a model
          number, and you can find all three in a few seconds. This guide shows
          every place Samsung lists, including what to do if the phone won't
          turn on. Once you have the IMEI, you can{" "}
          <Link to="/check-samsung-stolen" className="text-primary underline">
            check if the Samsung is stolen
          </Link>{" "}
          before you pay.
        </p>
      }
      quickAnswer={{
        question: "Where is the IMEI and serial number on a Samsung Galaxy?",
        answer:
          "Open Settings and tap About phone (About tablet on a tablet). The IMEI, serial number and model number are on that screen; on older software, tap Status. You can also dial *#06# in the Phone app to show the IMEI and serial number, where your carrier supports it. Samsung also prints the IMEI and serial number in small text near the bottom of the back of the phone, and the original box may list them.",
      }}
      heroFigure={FIG.settings}
      stepsHeading="How to find the IMEI on a Samsung Galaxy"
      steps={[
        {
          name: "Open Settings",
          text: "Open the Settings app on the phone.",
          image: FIG.settings.src,
        },
        {
          name: "Tap About phone",
          text: "Scroll down and tap About phone. On a tablet, tap About tablet. On older software, tap Status as well.",
          image: FIG.settings.src,
        },
        {
          name: "Read the IMEI and serial number",
          text: "The IMEI, serial number and model number are listed on that screen.",
          image: FIG.settings.src,
        },
        {
          name: "Check it before you pay",
          text: "Enter the IMEI on SafeOrStolen to see if the phone has been reported stolen.",
          image: FIG.settings.src,
        },
      ]}
      sections={[
        {
          id: "all-ways",
          heading: "Every way to find a Samsung IMEI or serial number",
          body: [
            "Samsung lists these places. The first two need the phone to turn on; the rest don't.",
          ],
          table: {
            columns: ["Where to look", "What you'll find", "Needs the phone on?"],
            rows: [
              [
                "Settings > About phone (or About tablet)",
                "IMEI, serial number and model number",
                "Yes",
              ],
              [
                "Dial *#06# in the Phone app",
                "IMEI and serial number (where your carrier supports it)",
                "Yes",
              ],
              [
                "Samsung Members app > Support > tap your device's name",
                "Device details",
                "Yes",
              ],
              [
                "Small print near the bottom of the back of the phone",
                "IMEI and serial number",
                "No",
              ],
              [
                "Under the battery (models with a removable battery)",
                "IMEI, serial number and model number",
                "No",
              ],
              [
                "Original box, receipt or carrier contract, carrier account",
                "IMEI and serial number",
                "No",
              ],
            ],
          },
          figure: FIG.printed,
        },
        {
          id: "dial-code",
          heading: "Using *#06# on a Samsung phone",
          body: [
            "Open the Phone app and dial *#06#. As soon as you enter the second #, the IMEI and serial number appear. Samsung says this works where your carrier supports it, so if nothing shows up, go to Settings > About phone instead.",
          ],
        },
        {
          id: "imei-vs-serial",
          heading: "IMEI vs serial number vs model number",
          list: [
            "IMEI: the number carriers use to identify the phone on their networks. It's the one people report when a phone is stolen, and the one to check.",
            "Serial number: Samsung's own number for that one device.",
            "Model number: tells you which phone it is. It starts with SM-, for example SM-G950W for certain Galaxy S8 models.",
          ],
        },
        {
          id: "buying-used",
          heading: "Buying a used Samsung? Use the IMEI like this",
          list: [
            "Ask the seller for a screenshot of Settings > About phone before you agree to meet.",
            <>
              Check the IMEI with{" "}
              <Link
                to="/check-samsung-stolen"
                className="text-primary underline"
              >
                SafeOrStolen's Samsung IMEI check
              </Link>
              . The first check is free.
            </>,
            "At the meetup, dial *#06# or open About phone on the phone itself and make sure the IMEI matches.",
            "Compare the model number in About phone with the model the seller advertised.",
            "If the seller has the box, its label should show the same IMEI and serial number.",
          ],
        },
        {
          id: "owners",
          heading: "Own a Galaxy? Save the IMEI now",
          body: [
            <>
              Take a screenshot of Settings &gt; About phone and keep it
              somewhere other than the phone, with your receipt. If the phone is
              ever stolen, give the IMEI to the police and your carrier, and{" "}
              <Link to="/report-stolen" className="text-primary underline">
                report it on SafeOrStolen
              </Link>
              , so anyone who checks that IMEI before buying sees your report.
            </>,
          ],
        },
      ]}
      faqs={FAQS}
      checkPath="/check-samsung-stolen"
      checkLabel="Check a Samsung IMEI"
      checkBlurb="SafeOrStolen checks the IMEI against its stolen-item reports in a few seconds, and paid checks also search the lost and stolen phone blacklist. Your first check is free."
      related={[
        { to: "/check-samsung-stolen", label: "Samsung IMEI check" },
        { to: "/imei-checker", label: "Free IMEI checker" },
        {
          to: "/where-is-the-serial-number-on-iphone",
          label: "Where is the IMEI on an iPhone?",
        },
        { to: "/check-android", label: "Check an Android phone" },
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

import { Link } from "@/lib/router-compat";
import { SerialLocationGuide } from "@/components/guides/SerialLocationGuide";

/**
 * Dec 1 2026: /where-is-the-serial-number-on-xbox. Built for "xbox serial number lookup" style
 * searches (1,268 impressions at position 8.5 with a 3.4% click rate in the 28 days to Dec 1) where
 * people first need to find the number. /check-xbox stays the check page; this guide sends readers there.
 * Facts come from Xbox Support's own pages, read Dec 1 2026:
 * - Series X|S and Xbox One: serial on the sticker at the back of the console (the bottom of the
 *   console for Xbox One), and in Profile & system > Settings > System > Console info, where the
 *   serial number is first in the list. Open the guide with the Xbox button first.
 * - Console ID is second in that list and is a different number from the serial.
 * - Xbox 360: front behind the oval USB door, back above the A/V port, and the System Info screen.
 * Don't add a digit count or say what the digits mean; the support pages don't state either.
 */
const FIG = {
  sticker: {
    src: "/images/guides/xbox-serial-number-location.svg",
    alt: "Diagram showing the serial number sticker on the back of an Xbox Series X and an Xbox Series S, and on the bottom of an Xbox One",
    caption:
      "Xbox Series X and Series S: sticker on the back. Xbox One: sticker on the bottom.",
    width: 800,
    height: 440,
  },
  menu: {
    src: "/images/guides/xbox-console-info-menu.svg",
    alt: "Diagram of the Xbox menu path Profile and system, Settings, System, Console info, with Serial number first in the list and Console ID second",
    caption:
      "On screen: Profile & system > Settings > System > Console info. The serial number is first; the console ID is second.",
    width: 800,
    height: 380,
  },
  x360: {
    src: "/images/guides/xbox-360-serial-number-location.svg",
    alt: "Diagram of an Xbox 360 showing the serial number behind the oval USB door on the front and above the A/V port on the back",
    caption:
      "Xbox 360: behind the oval USB door on the front, above the A/V port on the back, and on the System Info screen.",
    width: 800,
    height: 340,
  },
};

const FAQS = [
  {
    question: "Where is the serial number on an Xbox Series X?",
    answer:
      "On the sticker on the back of the console, and on screen under Profile & system > Settings > System > Console info, where it is the first number in the list. Press the Xbox button on the controller to open the guide first.",
  },
  {
    question: "Where is the serial number on an Xbox Series S?",
    answer:
      "Same as the Series X: on the sticker on the back of the console, and in Profile & system > Settings > System > Console info. The serial number is the first item in that list.",
  },
  {
    question: "Where is the serial number on an Xbox One?",
    answer:
      "On the sticker on the bottom of the console, and in Profile & system > Settings > System > Console info. Turn the console over carefully to read the sticker, or read the number on screen.",
  },
  {
    question: "Is the Xbox console ID the same as the serial number?",
    answer:
      "No. In Console info the serial number is listed first and the console ID second, and they are different numbers. Use the serial number, the one that matches the sticker on the console, when you register the console, ask for a repair or check if it is stolen.",
  },
  {
    question: "Where is the serial number on an Xbox 360?",
    answer:
      "In three places: on the front of the console behind the oval USB door, on the back above the A/V port, and on the System Info screen in the Xbox 360 dashboard.",
  },
  {
    question: "Can I look up an Xbox by its serial number?",
    answer:
      "Yes. Enter the serial number on SafeOrStolen to see if the console has been reported stolen. It takes a few seconds and the first check is free. It works for Xbox Series X, Series S, Xbox One and Xbox 360.",
  },
  {
    question: "Can I find my Xbox serial number if the console won't turn on?",
    answer:
      "Yes. The sticker does not need power. Look on the back of a Series X or Series S, on the bottom of an Xbox One, or behind the USB door or above the A/V port on an Xbox 360.",
  },
];

export default function WhereIsXboxSerialNumberPage() {
  return (
    <SerialLocationGuide
      path="/where-is-the-serial-number-on-xbox"
      title="Where Is the Serial Number on an Xbox? Series X, Series S, One, 360 | SafeOrStolen"
      description="The Xbox serial number is on the sticker on the back (Series X|S) or bottom (Xbox One), and in Profile & system > Settings > System > Console info. Diagrams for every model, plus Xbox 360."
      keywords="xbox serial number, where is the serial number on xbox, xbox series x serial number location, xbox series s serial number, xbox one serial number location, xbox 360 serial number, xbox console id vs serial number, xbox serial number lookup"
      h1="Where Is the Serial Number on an Xbox?"
      breadcrumbName="Xbox serial number"
      dateModified="2026-12-01"
      intro={
        <p>
          Every Xbox shows its serial number on a sticker on the console and on
          screen in Console info. This guide shows exactly where on the Xbox
          Series X, Xbox Series S, Xbox One and Xbox 360, and how to tell the
          serial number apart from the console ID. Once you have it, you can{" "}
          <Link to="/check-xbox" className="text-primary underline">
            look up the Xbox serial number
          </Link>{" "}
          to see if the console has been reported stolen.
        </p>
      }
      quickAnswer={{
        question: "Where is the serial number on an Xbox?",
        answer:
          "On an Xbox Series X or Series S, the serial number is on the sticker on the back of the console. On an Xbox One, the sticker is on the bottom. On every one of them you can also press the Xbox button and go to Profile & system > Settings > System > Console info, where the serial number is the first item in the list. The console ID below it is a different number.",
      }}
      heroFigure={FIG.sticker}
      stepsHeading="How to find the serial number on an Xbox"
      steps={[
        {
          name: "Find the sticker",
          text: "Look on the back of an Xbox Series X or Series S, or on the bottom of an Xbox One.",
          image: FIG.sticker.src,
        },
        {
          name: "Open the guide",
          text: "Press the Xbox button on the controller.",
          image: FIG.menu.src,
        },
        {
          name: "Go to Console info",
          text: "Select Profile & system > Settings > System > Console info.",
          image: FIG.menu.src,
        },
        {
          name: "Read the first number",
          text: "The serial number is first in the list. The console ID is second and is a different number. The serial on screen should match the sticker.",
          image: FIG.menu.src,
        },
      ]}
      sections={[
        {
          id: "by-model",
          heading: "Xbox serial number location by model",
          table: {
            columns: [
              "Xbox model",
              "Serial number on the console",
              "Serial number on screen",
            ],
            rows: [
              [
                "Xbox Series X",
                "Sticker on the back of the console",
                "Profile & system > Settings > System > Console info (first in the list)",
              ],
              [
                "Xbox Series S",
                "Sticker on the back of the console",
                "Profile & system > Settings > System > Console info (first in the list)",
              ],
              [
                "Xbox One",
                "Sticker on the bottom of the console",
                "Profile & system > Settings > System > Console info (first in the list)",
              ],
              [
                "Xbox 360",
                "Front, behind the oval USB door, and back, above the A/V port",
                "System Info screen in the Xbox 360 dashboard",
              ],
            ],
          },
        },
        {
          id: "on-screen",
          heading: "How to see the Xbox serial number on screen",
          body: [
            "The number in Console info comes from the console itself, so it is the one to trust if a sticker is worn, missing or doesn't look right.",
          ],
          list: [
            "Press the Xbox button on the controller to open the guide.",
            "Select Profile & system, then Settings.",
            "Select System, then Console info.",
            "The serial number is first in the list.",
          ],
          figure: FIG.menu,
        },
        {
          id: "console-id",
          heading: "Serial number vs console ID",
          body: [
            "Console info shows two long numbers, and people mix them up all the time. The serial number is first and matches the sticker on the console. The console ID is second and is a different number. When you register the console, ask for a repair or check if an Xbox is stolen, use the serial number.",
          ],
        },
        {
          id: "xbox-360",
          heading: "Where is the serial number on an Xbox 360?",
          body: [
            "The Xbox 360 shows its serial number in three places: on the front of the console behind the oval USB door, on the back above the A/V port, and on the System Info screen in the Xbox 360 dashboard. The front and back numbers should match each other and the screen.",
          ],
          figure: FIG.x360,
        },
        {
          id: "buying-used",
          heading: "Buying a used Xbox? Use the serial number like this",
          list: [
            "Ask the seller for a photo of the serial number sticker before you agree to meet.",
            <>
              Check that number with{" "}
              <Link to="/check-xbox" className="text-primary underline">
                SafeOrStolen's Xbox serial number lookup
              </Link>
              . The first check is free.
            </>,
            "At the meetup, open Console info and make sure the first number matches the sticker and the photo.",
            "If the seller has the box, compare its label too. A box with a different serial number belongs to a different console.",
            "A sticker that is peeled, scratched or covered is a reason to slow down and go by the number in Console info.",
          ],
        },
        {
          id: "owners",
          heading: "Own an Xbox? Save the serial number now",
          body: [
            <>
              Take a photo of the sticker and of the Console info screen and
              keep them with your receipt. If the console is ever stolen, give
              the serial number to the police and{" "}
              <Link to="/report-stolen" className="text-primary underline">
                report it on SafeOrStolen
              </Link>
              , so anyone who checks that serial before buying sees your report.
            </>,
          ],
        },
      ]}
      faqs={FAQS}
      checkPath="/check-xbox"
      checkLabel="Look up an Xbox serial number"
      checkBlurb="SafeOrStolen checks the serial number against its stolen-item reports in a few seconds. It works for Xbox Series X, Series S, Xbox One and Xbox 360, and your first check is free."
      related={[
        { to: "/check-xbox", label: "Free Xbox serial number lookup" },
        {
          to: "/where-is-the-serial-number-on-ps5",
          label: "Where is the serial number on a PS5?",
        },
        {
          to: "/nintendo-switch-serial-number-check",
          label: "Nintendo Switch serial number check",
        },
        {
          to: "/check-gaming-console-stolen",
          label: "How to check if a game console is stolen",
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

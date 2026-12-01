import { Link } from "@/lib/router-compat";
import { SerialLocationGuide } from "@/components/guides/SerialLocationGuide";

/**
 * Dec 1 2026: /where-is-the-serial-number-on-ps5. Built for "ps5 serial number" (332 impressions,
 * 0.9% click rate in the 28 days to Dec 1) and "where is the ps5 serial number" searches, which are
 * about finding the number, not checking it. /check-ps5 stays the check page; this guide sends
 * readers there.
 * Facts come from Sony's own support pages, read Dec 1 2026:
 * - console serial and model number: bottom of the console when it stands upright, remove the base
 *   if attached; on screen at Settings > System > System Software > Console Information.
 * - model number: "CFI" followed by numbers and a letter.
 * - PS5 Slim (CFI-2000 model group) disc drive: own serial on the back of the drive next to the
 *   connector, 17 letters and numbers.
 * - DualSense: serial under the QR code on the back, 17 letters and numbers; model number above the
 *   QR code; on screen at Settings > Accessories > General > Advanced Settings > View Serial Number.
 * Model number groups (CFI-10xx, 11xx, 12xx original; CFI-20xx Slim; CFI-70xx Pro) are from the
 * public PS5 SKU list. Don't add claims about what the letters or digits mean; Sony doesn't publish it.
 */
const FIG = {
  label: {
    src: "/images/guides/ps5-serial-number-location.svg",
    alt: "Diagram of a PS5 standing upright with the base removed, showing the serial number and model number label on the bottom of the console",
    caption:
      "The serial number label is on the bottom of the PS5 when it stands upright. Take the base off first.",
    width: 800,
    height: 520,
  },
  menu: {
    src: "/images/guides/ps5-console-information-menu.svg",
    alt: "Diagram of the PS5 menu path Settings, System, System Software, Console Information, with the Serial Number line highlighted",
    caption:
      "On screen: Settings > System > System Software > Console Information.",
    width: 800,
    height: 360,
  },
  extras: {
    src: "/images/guides/ps5-disc-drive-and-dualsense-serial.svg",
    alt: "Diagram of the PS5 Slim disc drive with its serial number next to the connector, and a DualSense controller with its serial number under the QR code on the back",
    caption:
      "The PS5 Slim disc drive and every DualSense controller have their own 17-character serial numbers.",
    width: 800,
    height: 400,
  },
};

const FAQS = [
  {
    question: "Where is the serial number on a PS5 Slim?",
    answer:
      "In the same place as the original PS5: on the bottom of the console when it stands upright, after you take off the base if one is attached. It is also on screen under Settings > System > System Software > Console Information. If the Slim has the detachable disc drive, the drive has a second serial number of its own on its back, next to the connector.",
  },
  {
    question: "Where is the serial number on a PS5 Pro?",
    answer:
      "On the bottom of the console when it stands upright (remove the base if attached), and on screen under Settings > System > System Software > Console Information. PS5 Pro model numbers start with CFI-70.",
  },
  {
    question: "Is the PS5 serial number the same as the model number?",
    answer:
      "No. The model number tells you which kind of PS5 it is and starts with CFI, for example a CFI-20 number for a PS5 Slim. The serial number belongs to that one console. Both are printed on the same label on the bottom of the console. Use the serial number when you check if a PS5 is stolen.",
  },
  {
    question: "How do I find my PS5 serial number without the console?",
    answer:
      "Look at your purchase receipt, the original box if you kept it, or any photos you took of the label. If your PS5 was stolen, give that serial number to the police and add it to a stolen report on SafeOrStolen so anyone who checks it before buying will see it.",
  },
  {
    question: "Can I find a PS5 serial number if the console won't turn on?",
    answer:
      "Yes. The label on the bottom of the console does not need power. Stand the console upright, remove the base if attached, and read the serial number from the label.",
  },
  {
    question: "Do the PS5 controller and disc drive have serial numbers?",
    answer:
      "Yes. Every DualSense controller has a 17-character serial number under the QR code on its back, and you can also see it under Settings > Accessories > General > Advanced Settings > View Serial Number. The detachable disc drive for the PS5 Slim has its own 17-character serial number on its back, next to the connector.",
  },
  {
    question: "What should I do with the PS5 serial number once I have it?",
    answer:
      "If you are buying a used PS5, check the serial number on SafeOrStolen before you pay. It takes a few seconds and the first check is free. If you own the PS5, take a photo of the label and keep it somewhere safe, so you have the number if the console is ever stolen.",
  },
];

export default function WhereIsPS5SerialNumberPage() {
  return (
    <SerialLocationGuide
      path="/where-is-the-serial-number-on-ps5"
      title="Where Is the Serial Number on a PS5? Every Model, With Diagrams | SafeOrStolen"
      description="The PS5 serial number is on the label on the bottom of the console when it stands upright (remove the base), and in Settings > System > System Software > Console Information. Original, Slim and Pro."
      keywords="ps5 serial number, where is the serial number on a ps5, ps5 serial number location, ps5 slim serial number, ps5 pro serial number, playstation 5 serial number, ps5 model number, dualsense serial number, ps5 disc drive serial number"
      h1="Where Is the Serial Number on a PS5?"
      breadcrumbName="PS5 serial number"
      dateModified="2026-12-01"
      intro={
        <p>
          Every PS5 has its serial number in two places: on a label on the
          console itself and on screen in the system settings. This guide shows
          both for the original PS5, the PS5 Slim and the PS5 Pro, disc or
          digital, plus the serial numbers on the Slim's disc drive and the
          DualSense controller. Once you have the number, you can{" "}
          <Link to="/check-ps5" className="text-primary underline">
            check if the PS5 is stolen
          </Link>{" "}
          in a few seconds.
        </p>
      }
      quickAnswer={{
        question: "Where is the serial number on a PS5?",
        answer:
          "Stand the PS5 upright and take off the base if it is attached. The serial number is on the label on the bottom of the console, next to the model number (which starts with CFI). You can also see it on screen: Settings > System > System Software > Console Information, next to Serial Number. It works the same way on the original PS5, the PS5 Slim and the PS5 Pro.",
      }}
      heroFigure={FIG.label}
      stepsHeading="How to find the serial number on a PS5"
      steps={[
        {
          name: "Stand the console upright",
          text: "Turn the PS5 so it stands vertically. If the base is attached, remove it.",
          image: FIG.label.src,
        },
        {
          name: "Read the label on the bottom",
          text: "The label on the bottom of the console shows the serial number and the model number. The model number starts with CFI.",
          image: FIG.label.src,
        },
        {
          name: "Open Console Information",
          text: "On the home screen, go to Settings > System > System Software > Console Information.",
          image: FIG.menu.src,
        },
        {
          name: "Match the two numbers",
          text: "The number next to Serial Number on screen should match the label. If you are buying, check that serial number on SafeOrStolen before you pay.",
          image: FIG.menu.src,
        },
      ]}
      sections={[
        {
          id: "by-model",
          heading: "PS5 serial number location by model",
          body: [
            "Sony puts the label in the same spot on every PS5, so you look in the same place whether you have the launch console, the Slim or the Pro. The model number on the label tells you which one you have.",
          ],
          table: {
            columns: [
              "PS5 model",
              "Model number starts with",
              "Serial number on the device",
              "Serial number on screen",
            ],
            rows: [
              [
                "Original PS5, disc or digital",
                "CFI-10, CFI-11 or CFI-12",
                "Label on the bottom when it stands upright (remove the base)",
                "Settings > System > System Software > Console Information",
              ],
              [
                "PS5 Slim, disc or digital",
                "CFI-20",
                "Label on the bottom when it stands upright (remove the base)",
                "Settings > System > System Software > Console Information",
              ],
              [
                "PS5 Pro",
                "CFI-70",
                "Label on the bottom when it stands upright (remove the base)",
                "Settings > System > System Software > Console Information",
              ],
              [
                "PS5 Slim disc drive",
                "Made for the CFI-20 Slim",
                "Its own 17-character serial on the back of the drive, next to the connector",
                "Read it from the drive itself",
              ],
              [
                "DualSense controller",
                "CFI-ZCT (above the QR code)",
                "Its own 17-character serial under the QR code on the back",
                "Settings > Accessories > General > Advanced Settings > View Serial Number",
              ],
            ],
          },
        },
        {
          id: "on-screen",
          heading: "How to see the PS5 serial number on screen",
          body: [
            "The on-screen serial number comes from the console itself, so it is the one to trust. A label can wear off or get swapped, but the number in Console Information can't.",
          ],
          list: [
            "Go to the home screen and open Settings.",
            "Select System, then System Software.",
            "Select Console Information. The serial number is next to Serial Number.",
          ],
          figure: FIG.menu,
        },
        {
          id: "disc-drive-controller",
          heading:
            "Serial numbers on the PS5 Slim disc drive and DualSense controller",
          body: [
            "The PS5 Slim's disc drive can be bought and attached separately, so it carries its own serial number: 17 letters and numbers on the back of the drive, next to the connector. If you buy a used drive on its own, that is the number to check.",
            "Each DualSense controller has a 17-character serial number printed under the QR code on its back, with the model number above the QR code. On a PS5 you can also see it under Settings > Accessories > General > Advanced Settings > View Serial Number.",
          ],
          figure: FIG.extras,
        },
        {
          id: "buying-used",
          heading: "Buying a used PS5? Use the serial number like this",
          list: [
            "Ask the seller for a photo of the label on the bottom of the console before you agree to meet.",
            <>
              Check that serial number with{" "}
              <Link to="/check-ps5" className="text-primary underline">
                SafeOrStolen's PS5 serial number check
              </Link>
              . The first check is free.
            </>,
            "At the meetup, open Console Information and make sure the on-screen serial matches the label and the photo.",
            "If the seller has the box, compare its label too. A box with a different serial number belongs to a different console.",
            "A label that is scratched off, peeled or covered is a reason to slow down and go by the on-screen number.",
          ],
        },
        {
          id: "owners",
          heading: "Own a PS5? Save the serial number now",
          body: [
            <>
              Take a photo of the label and a screenshot of Console Information
              and keep them with your receipt. If the console is ever stolen,
              give the serial number to the police and{" "}
              <Link to="/report-stolen" className="text-primary underline">
                report it on SafeOrStolen
              </Link>
              , so anyone who checks that serial before buying sees your report.
            </>,
          ],
        },
      ]}
      faqs={FAQS}
      checkPath="/check-ps5"
      checkLabel="Check a PS5 serial number"
      checkBlurb="SafeOrStolen checks the serial number against its stolen-item reports in a few seconds. It works for the original PS5, the PS5 Slim and the PS5 Pro, and your first check is free."
      related={[
        { to: "/check-ps5", label: "Free PS5 serial number check" },
        {
          to: "/where-is-the-serial-number-on-xbox",
          label: "Where is the serial number on an Xbox?",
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

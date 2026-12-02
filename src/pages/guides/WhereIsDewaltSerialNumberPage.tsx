import { Link } from "@/lib/router-compat";
import { SerialLocationGuide } from "@/components/guides/SerialLocationGuide";

/**
 * Dec 2 2026: /where-is-the-serial-number-on-dewalt-tools. Where to find the serial number, model
 * number and date code on DeWalt tools, batteries and chargers. /check-power-tools-stolen stays the
 * check page and this guide sends readers there.
 * Facts come from DeWalt's own support pages, read Dec 2 2026 ("How do I find model and serial
 * numbers on my tool", support article 360012644698 "Where is the DEWALT serial number on my
 * cordless tool", "Date code batteries chargers", and article 12983903633933):
 * - Model number is on the rating label and always starts with D. Full model with batteries is on
 *   the packaging or receipt.
 * - Serial number: usually on the rating label or in the battery compartment; digits only or
 *   letters and digits. Cordless tools traditionally had it on the ID label on the side; newer
 *   cordless tools may have it where the battery goes in, just below the QR code (DCD996 example).
 * - Tool date code: year then week, 8 digits as 4-2-2, last pair sometimes letters (2017-22-59).
 * - Battery: model on the warning label (battery facing up); 6-digit date code printed on the top
 *   near the charging cells, starting with the year.
 * - Charger: model on a label on the side; 6-digit date code engraved on the bottom.
 * - Register each tool in a kit individually; batteries and chargers don't need registering.
 * DeWalt's pages give no serial number for batteries or chargers, so none is claimed. Milwaukee's
 * pages don't say where its numbers are, so Milwaukee is left out until a source does.
 */
const FIG = {
  tool: {
    src: "/images/guides/dewalt-tool-serial-number-location.svg",
    alt: "Diagram of a DeWalt cordless tool showing the serial number on the rating label on the side, and on newer tools at the battery port just below a QR code",
    caption:
      "Older DeWalt cordless tools: ID label on the side. Newer ones: where the battery slides in, just below the QR code.",
    width: 800,
    height: 460,
  },
  battery: {
    src: "/images/guides/dewalt-battery-charger-date-code.svg",
    alt: "Diagram of a DeWalt battery with its six-digit date code on top near the charging cells, and a DeWalt charger with its date code engraved on the bottom",
    caption:
      "Batteries: six-digit date code on top. Chargers: six-digit date code engraved on the bottom.",
    width: 800,
    height: 380,
  },
};

const FAQS = [
  {
    question: "Where is the serial number on a DeWalt drill?",
    answer:
      "DeWalt says cordless tools have traditionally had the serial number on the ID label on the side of the tool. On newer cordless tools it may be where the battery slides in, just below the QR code. Take the battery off and look there if the side label doesn't show it.",
  },
  {
    question: "What does a DeWalt serial number look like?",
    answer:
      "DeWalt says it can be all numbers, or letters and numbers. It's different from the model number, which always starts with D, and from the date code, which starts with the year the tool was made.",
  },
  {
    question: "Where is the model number on a DeWalt tool?",
    answer:
      "On the rating label. DeWalt model numbers always start with the letter D. The full model number of a kit, including batteries, is on the original packaging or your receipt.",
  },
  {
    question: "How do I read a DeWalt date code?",
    answer:
      "On tools it's eight digits: the year, then the week it was made, then two more characters that are sometimes letters. DeWalt's example is 2017-22-59. On batteries and chargers it's a six-digit code that starts with the year.",
  },
  {
    question: "Where is the date code on a DeWalt battery?",
    answer:
      "With the battery facing up, the six-digit date code is printed on the plastic on top, near the charging cells. The model number is on the warning label.",
  },
  {
    question: "Where is the date code on a DeWalt charger?",
    answer:
      "Engraved on the bottom of the charger. The model number is on a label on the side.",
  },
  {
    question: "Can I check if a DeWalt tool is stolen?",
    answer:
      "Yes. Enter the serial number on SafeOrStolen to see if the tool has been reported stolen. It takes a few seconds and your first check is free. Use the serial number, not the model number or date code, because those are shared by many tools.",
  },
];

export default function WhereIsDewaltSerialNumberPage() {
  return (
    <SerialLocationGuide
      path="/where-is-the-serial-number-on-dewalt-tools"
      title="Where Is the Serial Number on a DeWalt Tool? Drills, Batteries, Chargers | SafeOrStolen"
      description="DeWalt serial numbers are on the rating label on the side of the tool or, on newer cordless tools, at the battery port below the QR code. Plus where the model number and date code are on batteries and chargers."
      keywords="dewalt serial number, where is the serial number on a dewalt drill, dewalt serial number location, dewalt date code, dewalt battery date code, dewalt charger date code, dewalt model number, dewalt serial number lookup"
      h1="Where Is the Serial Number on a DeWalt Tool?"
      breadcrumbName="DeWalt serial number"
      dateModified="2026-12-02"
      intro={
        <p>
          A DeWalt tool carries three numbers: a model number, a date code and a
          serial number. Only the serial number belongs to that one tool, so
          it's the one to check. This guide shows where DeWalt puts it on
          cordless tools, and where the model number and date code are on
          batteries and chargers. Once you have it, you can{" "}
          <Link
            to="/check-power-tools-stolen"
            className="text-primary underline"
          >
            check if the tool is stolen
          </Link>{" "}
          in a few seconds.
        </p>
      }
      quickAnswer={{
        question: "Where is the serial number on a DeWalt tool?",
        answer:
          "DeWalt says the serial number is usually on the rating label or in the battery compartment. Cordless tools have traditionally had it on the ID label on the side of the tool. Newer cordless tools may have it where the battery slides in, just below the QR code. The model number, which always starts with D, is on the rating label.",
      }}
      heroFigure={FIG.tool}
      stepsHeading="How to find the serial number on a DeWalt tool"
      steps={[
        {
          name: "Look at the side label",
          text: "Find the rating label (ID label) on the side of the tool. The model number starts with D; the serial number is listed separately.",
          image: FIG.tool.src,
        },
        {
          name: "Take the battery off",
          text: "On newer cordless tools, look where the battery slides in. The serial number is just below the QR code.",
          image: FIG.tool.src,
        },
        {
          name: "Don't mix up the numbers",
          text: "The date code starts with the year the tool was made. The serial number is the one that belongs to this tool alone.",
          image: FIG.tool.src,
        },
        {
          name: "Check it before you pay",
          text: "Enter the serial number on SafeOrStolen to see if the tool has been reported stolen.",
          image: FIG.tool.src,
        },
      ]}
      sections={[
        {
          id: "numbers",
          heading: "DeWalt model number, date code and serial number",
          table: {
            columns: ["Number", "What it looks like", "Where it is"],
            rows: [
              [
                "Model number",
                "Always starts with D",
                "Rating label on the tool; full kit model on the box or receipt",
              ],
              [
                "Serial number",
                "Numbers only, or letters and numbers",
                "Rating label (ID label on the side) or the battery port, below the QR code",
              ],
              [
                "Tool date code",
                "8 characters: year, week, then two more (e.g. 2017-22-59)",
                "On the tool",
              ],
              [
                "Battery date code",
                "6 digits, starting with the year",
                "Printed on top of the battery, near the charging cells",
              ],
              [
                "Charger date code",
                "6 digits, starting with the year",
                "Engraved on the bottom of the charger",
              ],
            ],
          },
        },
        {
          id: "batteries-chargers",
          heading: "DeWalt batteries and chargers",
          body: [
            "With a battery facing up, the model number is on the warning label and the six-digit date code is printed on the plastic on top, near the charging cells. On a charger, the model number is on a label on the side and the six-digit date code is engraved on the bottom. DeWalt's support pages point to the model number and date code for batteries and chargers, so when you buy a used kit, check the serial number on each tool.",
          ],
          figure: FIG.battery,
        },
        {
          id: "buying-used",
          heading: "Buying used DeWalt tools? Do this first",
          list: [
            "Ask the seller for a photo of the label with the serial number on every tool in the kit.",
            <>
              Check each serial with{" "}
              <Link
                to="/check-power-tools-stolen"
                className="text-primary underline"
              >
                SafeOrStolen's power tool check
              </Link>
              . The first check is free.
            </>,
            "At the meetup, read the serial on each tool yourself and make sure it matches the photo.",
            "A label that's scratched, peeled or painted over is a reason to slow down.",
            <>
              Buying a lot of tools at once? See{" "}
              <Link
                to="/how-to-check-if-tools-stolen"
                className="text-primary underline"
              >
                how to check if tools are stolen
              </Link>
              .
            </>,
          ],
        },
        {
          id: "owners",
          heading: "Own DeWalt tools? Record the serials now",
          body: [
            <>
              Take a photo of the label on every tool and keep it with your
              receipts. DeWalt asks you to register each tool in a kit
              individually; batteries and chargers don't need registering. If a
              tool is ever stolen, give the serial number to the police and{" "}
              <Link to="/report-stolen" className="text-primary underline">
                report it on SafeOrStolen
              </Link>
              , so anyone who checks that serial before buying sees your report.
            </>,
          ],
        },
      ]}
      faqs={FAQS}
      checkPath="/check-power-tools-stolen"
      checkLabel="Check a DeWalt serial number"
      checkBlurb="SafeOrStolen checks the serial number against its stolen-item reports in a few seconds. It works for any tool brand, and your first check is free."
      related={[
        {
          to: "/check-power-tools-stolen",
          label: "Power tool serial number check",
        },
        {
          to: "/how-to-check-if-tools-stolen",
          label: "How to check if tools are stolen",
        },
        {
          to: "/check-heavy-equipment-stolen",
          label: "Check heavy equipment",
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

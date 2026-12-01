import { Link } from "@/lib/router-compat";
import { SerialLocationGuide } from "@/components/guides/SerialLocationGuide";

/**
 * Dec 1 2026: /where-is-the-serial-number-on-nintendo-switch. Model-by-model guide for finding the
 * serial number; /nintendo-switch-serial-number-check stays the check page and this guide sends
 * readers there.
 * Facts come from Nintendo's own support pages, read Dec 1 2026 (Americas support article 58879 and
 * the UK "How to Find the Serial Number on Nintendo Switch 2 and Nintendo Switch consoles" page):
 * - Switch (HAC-001) and Switch Lite (HDH-001): white sticker on the bottom of the system.
 * - Switch OLED Model (HEG-001) and Switch 2 (BEE-001): fully open the stand on the back; white
 *   sticker under it.
 * - On screen: HOME Menu > System Settings > System > Serial Information (the UK page calls it
 *   Serial Numbers); the console serial is at the top of the list.
 * - Americas serials begin XAW or XKW (Switch), XJW (Lite), XTW (OLED), HAW or HAU (Switch 2).
 * - UK page: serial sticker is visible in the window on the bottom of the original package.
 * Dock and Joy-Con serials aren't covered by those pages; don't add claims about them.
 */
const FIG = {
  sticker: {
    src: "/images/guides/nintendo-switch-serial-number-location.svg",
    alt: "Diagram showing the serial number sticker on the bottom edge of a Nintendo Switch and Switch Lite, and under the open stand on the back of a Switch OLED Model and Switch 2",
    caption:
      "Switch and Switch Lite: sticker on the bottom edge. Switch OLED Model and Switch 2: sticker under the stand on the back.",
    width: 800,
    height: 500,
  },
  menu: {
    src: "/images/guides/nintendo-switch-serial-information-menu.svg",
    alt: "Diagram of the Nintendo Switch menu path HOME Menu, System Settings, System, Serial Information, with the console serial number at the top of the list",
    caption:
      "On screen: System Settings > System > Serial Information. The console serial is at the top.",
    width: 800,
    height: 360,
  },
};

const FAQS = [
  {
    question: "Where is the serial number on a Nintendo Switch OLED?",
    answer:
      "Fully open the stand on the back of the console. The serial number is on a white sticker under the stand. You can also see it on screen under System Settings > System > Serial Information, at the top of the list.",
  },
  {
    question: "Where is the serial number on a Nintendo Switch 2?",
    answer:
      "Same place as the OLED Model: open the stand on the back all the way and look for the white sticker underneath. It is also in System Settings > System > Serial Information.",
  },
  {
    question: "Where is the serial number on a Nintendo Switch Lite?",
    answer:
      "On the white sticker on the bottom edge of the console, and in System Settings > System > Serial Information. Switch Lite consoles sold in the Americas have serial numbers that start with XJW.",
  },
  {
    question: "What do the first letters of a Switch serial number mean?",
    answer:
      "They tell you which console it is. For systems sold in the Americas, Nintendo lists XAW or XKW for the original Switch, XJW for the Switch Lite, XTW for the Switch OLED Model, and HAW or HAU for the Switch 2. If the letters don't match the console in front of you, ask why before you buy.",
  },
  {
    question: "Can I find a Switch serial number if the sticker is missing?",
    answer:
      "Yes. Go to System Settings from the HOME Menu, then System, then Serial Information. The console's serial number is at the top of the list. In some regions the menu item is called Serial Numbers.",
  },
  {
    question: "Is the Switch serial number on the box?",
    answer:
      "Nintendo says the serial sticker can be seen through the window on the bottom of the original box. If the seller has the box, that number should match the console.",
  },
  {
    question:
      "Can I check if a Nintendo Switch is stolen with the serial number?",
    answer:
      "Yes. Enter the serial number on SafeOrStolen to see if the console has been reported stolen. It takes a few seconds and your first check is free. It works for the Switch, Switch Lite, Switch OLED Model and Switch 2.",
  },
];

export default function WhereIsSwitchSerialNumberPage() {
  return (
    <SerialLocationGuide
      path="/where-is-the-serial-number-on-nintendo-switch"
      title="Where Is the Serial Number on a Nintendo Switch? Every Model | SafeOrStolen"
      description="The Nintendo Switch serial number is on a sticker on the bottom edge (Switch, Lite) or under the stand on the back (OLED, Switch 2), and in System Settings > System > Serial Information."
      keywords="nintendo switch serial number, where is the serial number on a nintendo switch, switch oled serial number location, switch lite serial number, nintendo switch 2 serial number, switch serial number prefix xaw xkw xjw xtw, serial information switch"
      h1="Where Is the Serial Number on a Nintendo Switch?"
      breadcrumbName="Nintendo Switch serial number"
      dateModified="2026-12-01"
      intro={
        <p>
          Every Nintendo Switch has its serial number on a white sticker and in
          the system settings, but the sticker sits in a different spot
          depending on the model. This guide shows where it is on the original
          Switch, the Switch Lite, the Switch OLED Model and the Switch 2, plus
          what the first letters tell you. Once you have the number, you can{" "}
          <Link
            to="/nintendo-switch-serial-number-check"
            className="text-primary underline"
          >
            check if the Switch is stolen
          </Link>{" "}
          in a few seconds.
        </p>
      }
      quickAnswer={{
        question: "Where is the serial number on a Nintendo Switch?",
        answer:
          "On the original Switch and the Switch Lite, the serial number is on a white sticker on the bottom edge of the console. On the Switch OLED Model and the Switch 2, fully open the stand on the back and the white sticker is underneath. On every model you can also go to System Settings > System > Serial Information, where the console's serial number is at the top of the list.",
      }}
      heroFigure={FIG.sticker}
      stepsHeading="How to find the serial number on a Nintendo Switch"
      steps={[
        {
          name: "Find the sticker",
          text: "Look at the bottom edge of an original Switch or Switch Lite. On a Switch OLED Model or Switch 2, open the stand on the back all the way and look underneath.",
          image: FIG.sticker.src,
        },
        {
          name: "Open System Settings",
          text: "From the HOME Menu, select System Settings.",
          image: FIG.menu.src,
        },
        {
          name: "Go to Serial Information",
          text: "Select System, then Serial Information.",
          image: FIG.menu.src,
        },
        {
          name: "Match the numbers",
          text: "The console's serial number is at the top of the list and should match the sticker. If you are buying, check it on SafeOrStolen before you pay.",
          image: FIG.menu.src,
        },
      ]}
      sections={[
        {
          id: "by-model",
          heading: "Nintendo Switch serial number location by model",
          body: [
            "The sticker sits in one of two places, depending on whether the console has a stand on the back. The model numbers and serial prefixes below are the ones Nintendo lists for consoles sold in the Americas.",
          ],
          table: {
            columns: [
              "Switch model",
              "Model number",
              "Serial starts with (Americas)",
              "Serial number sticker",
            ],
            rows: [
              [
                "Nintendo Switch (original)",
                "HAC-001",
                "XAW or XKW",
                "White sticker on the bottom edge",
              ],
              [
                "Nintendo Switch Lite",
                "HDH-001",
                "XJW",
                "White sticker on the bottom edge",
              ],
              [
                "Nintendo Switch OLED Model",
                "HEG-001",
                "XTW",
                "White sticker under the stand on the back",
              ],
              [
                "Nintendo Switch 2",
                "BEE-001",
                "HAW or HAU",
                "White sticker under the stand on the back",
              ],
            ],
          },
        },
        {
          id: "on-screen",
          heading: "How to see the Switch serial number on screen",
          body: [
            "The number in Serial Information comes from the console itself, so it's the one to go by if the sticker is worn, peeled or missing.",
          ],
          list: [
            "From the HOME Menu, select System Settings.",
            "Select System.",
            "Select Serial Information. In some regions it's called Serial Numbers.",
            "The console's serial number is at the top of the list.",
          ],
          figure: FIG.menu,
        },
        {
          id: "prefix",
          heading: "What the first letters tell you",
          body: [
            "The first three letters of the serial match the model. A Switch Lite sold in the Americas starts with XJW and an OLED Model with XTW, for example. If a seller says it's an OLED but the serial starts with XAW, you're looking at an original Switch, and that's worth a question before you pay.",
          ],
        },
        {
          id: "buying-used",
          heading: "Buying a used Switch? Use the serial number like this",
          list: [
            "Ask the seller for a photo of the serial number sticker before you agree to meet.",
            <>
              Check that number with{" "}
              <Link
                to="/nintendo-switch-serial-number-check"
                className="text-primary underline"
              >
                SafeOrStolen's Nintendo Switch serial number check
              </Link>
              . The first check is free.
            </>,
            "At the meetup, open Serial Information and make sure the number on screen matches the sticker and the photo.",
            "Make sure the first letters match the model you're paying for.",
            "If the seller has the box, compare the serial you can see through the window on the bottom.",
          ],
        },
        {
          id: "owners",
          heading: "Own a Switch? Save the serial number now",
          body: [
            <>
              Take a photo of the sticker and of the Serial Information screen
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
      checkPath="/nintendo-switch-serial-number-check"
      checkLabel="Check a Switch serial number"
      checkBlurb="SafeOrStolen checks the serial number against its stolen-item reports in a few seconds. It works for the Switch, Switch Lite, Switch OLED Model and Switch 2, and your first check is free."
      related={[
        {
          to: "/nintendo-switch-serial-number-check",
          label: "Free Nintendo Switch serial number check",
        },
        {
          to: "/where-is-the-serial-number-on-ps5",
          label: "Where is the serial number on a PS5?",
        },
        {
          to: "/where-is-the-serial-number-on-xbox",
          label: "Where is the serial number on an Xbox?",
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

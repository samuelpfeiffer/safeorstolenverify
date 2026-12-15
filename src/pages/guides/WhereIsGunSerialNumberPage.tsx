import { Link } from "@/lib/router-compat";
import { SerialLocationGuide } from "@/components/guides/SerialLocationGuide";

/**
 * Dec 2 2026: /where-is-the-serial-number-on-a-gun. Where the serial number is on a pistol, rifle
 * or shotgun. /firearms-check stays the check page (it's top 3 for some searches, so it isn't
 * edited); this guide sends readers there and to the brand lookup pages.
 * Glock, Smith & Wesson, Ruger and Sig Sauer's own support pages, read Dec 2 2026, don't say where
 * the serial is, so the facts here come from the federal marking rule, 27 CFR 478.92 (current
 * version on regulations.atf.gov, effective Jan 22 2026; text matches Cornell LII):
 * - Licensed makers and importers put an individual serial number on the frame or receiver, in a
 *   way that can't readily be obliterated, altered or removed; at least .003 inch deep; serial in
 *   print no smaller than 1/16 inch.
 * - Model, caliber or gauge go on the frame or receiver, or on the barrel or pistol slide.
 * - Maker's name and city and state on the frame or receiver, or a serial that starts with the
 *   abbreviated license number and a hyphen. Dealers must use that format when they mark a
 *   privately made firearm.
 * - Multi-piece frames: the marked part is the outermost housing of the sear (handgun) or breech
 *   blocking part (other guns); two matching halves each carry the same serial. Frames or receivers
 *   sold on their own carry their own serial.
 * - Glock's G44 manual: "The slide guide rails are identified by a serial number."
 * 18 U.S.C. 922(k) and the no-public-registry line match the brand pages. Don't add brand-specific
 * spots (serial plate, trigger guard, etc.) without a maker source.
 */
const FIG = {
  frame: {
    src: "/images/guides/gun-serial-number-frame-receiver.svg",
    alt: "Diagram of a pistol and a rifle showing the serial number on the pistol's frame, the lower part with the grip and trigger, and on the rifle's receiver in the middle of the gun",
    caption:
      "The serial number goes on the frame or receiver: the lower part of a pistol, or the middle section of a rifle or shotgun.",
    width: 800,
    height: 460,
  },
};

const FAQS = [
  {
    question: "Where is the serial number on a gun?",
    answer:
      "On the frame or receiver. Federal rules require licensed makers and importers to put an individual serial number there. On a pistol, the frame is the lower part that holds the grip and trigger. On a rifle or shotgun, the receiver is the middle section that holds the action. The exact spot varies by maker and model.",
  },
  {
    question: "Where is the serial number on a Glock?",
    answer:
      "Like every gun sold by a licensed maker, a Glock's serial number is on its frame. Some Glock parts carry a serial number too: Glock's manual for the G44, for example, says the slide guide rails are identified by a serial number. Use the number on the frame for a stolen check.",
  },
  {
    question: "Is the serial number on the slide or barrel the one that counts?",
    answer:
      "No. The serial that identifies the gun is on the frame or receiver. The model and caliber can be on the barrel or slide instead, and some makers also number other parts. If another number on the gun doesn't match the frame, ask the seller why before you buy.",
  },
  {
    question: "How deep does a gun serial number have to be?",
    answer:
      "At least .003 inch, with characters no smaller than 1/16 inch, under 27 CFR 478.92. It has to be marked so it can't readily be obliterated, altered or removed.",
  },
  {
    question: "What if the serial number is scratched off or altered?",
    answer:
      "Don't buy the gun. Possessing a gun with an altered or obliterated serial number is a federal crime under 18 U.S.C. 922(k), even if you didn't alter it. Leave and tell local police on their non-emergency line.",
  },
  {
    question: "Can I look up who owns a gun by serial number?",
    answer:
      "No. The United States has no public gun registry, and owner records are not public. A serial check tells you whether that gun was reported stolen or lost in the records searched, not who owns it.",
  },
  {
    question: "Can I check if a gun is stolen by serial number?",
    answer:
      "Yes. Enter the serial number from the frame or receiver on SafeOrStolen. It checks police reports of stolen and lost guns plus SafeOrStolen's own theft reports in a few seconds. A single check costs $4.99.",
  },
];

export default function WhereIsGunSerialNumberPage() {
  return (
    <SerialLocationGuide
      path="/where-is-the-serial-number-on-a-gun"
      title="Where Is the Serial Number on a Gun? Pistols, Rifles, Shotguns | SafeOrStolen"
      description="A gun's serial number is on the frame or receiver: the lower part of a pistol, the middle section of a rifle or shotgun. What federal rules require, what to do if it's altered, and how to check it."
      keywords="where is the serial number on a gun, gun serial number location, where is the serial number on a pistol, where is the serial number on a rifle, where is the serial number on a glock, frame or receiver serial number, gun serial number requirements, 27 cfr 478.92"
      h1="Where Is the Serial Number on a Gun?"
      breadcrumbName="Gun serial number location"
      dateModified="2026-12-02"
      intro={
        <p>
          Every gun made or imported by a licensed maker or importer in the
          United States carries a serial number on its frame or receiver, the
          part the law treats as the firearm. This guide shows where that is on pistols, rifles and
          shotguns, what federal rules say about the marking, and what to do if
          the number looks wrong. Once you have it, you can{" "}
          <Link to="/firearms-check" className="text-primary underline">
            check if the gun is stolen
          </Link>{" "}
          in a few seconds.
        </p>
      }
      quickAnswer={{
        question: "Where is the serial number on a gun?",
        answer:
          "On the frame or receiver. Federal rules (27 CFR 478.92) require licensed makers and importers to mark an individual serial number there, at least .003 inch deep. On a pistol, that's the lower part with the grip and trigger. On a rifle or shotgun, it's the receiver, the middle section that holds the action. The model and caliber may be on the frame or receiver, or on the barrel or slide.",
      }}
      heroFigure={FIG.frame}
      stepsHeading="How to find the serial number on a gun"
      steps={[
        {
          name: "Make the gun safe",
          text: "Unload it and keep it pointed in a safe direction before you handle it.",
        },
        {
          name: "Find the frame or receiver",
          text: "On a pistol, it's the lower part with the grip and trigger. On a rifle or shotgun, it's the middle section that holds the action.",
          image: FIG.frame.src,
        },
        {
          name: "Read the serial number",
          text: "Look along both sides and the underside of the frame or receiver. The model and caliber may be on the barrel or slide instead.",
          image: FIG.frame.src,
        },
        {
          name: "Check it before you buy",
          text: "Enter the serial number from the frame or receiver on SafeOrStolen to see if the gun has been reported stolen.",
          image: FIG.frame.src,
        },
      ]}
      sections={[
        {
          id: "what-rules-require",
          heading: "What federal rules say about gun serial numbers",
          body: [
            "The rule for licensed makers and importers is 27 CFR 478.92. Here's what it requires on each gun:",
          ],
          table: {
            columns: ["Marking", "Where it goes"],
            rows: [
              ["Individual serial number", "Frame or receiver"],
              [
                "Maker's or importer's name and city and state (or a serial that starts with their short license number and a hyphen)",
                "Frame or receiver",
              ],
              ["Model (if it has one)", "Frame or receiver, or barrel or pistol slide"],
              ["Caliber or gauge", "Frame or receiver, or barrel or pistol slide"],
              ["Country of manufacture (imports)", "Frame or receiver, or barrel or pistol slide"],
            ],
          },
          list: [
            "The serial must be at least .003 inch deep, in characters no smaller than 1/16 inch.",
            "It must be marked so it can't readily be obliterated, altered or removed.",
            "A frame or receiver sold on its own carries its own serial number.",
            "On a frame made of several pieces, the marked part is the outer housing that holds the sear on a handgun. Two matching halves each carry the same serial.",
          ],
        },
        {
          id: "serial-format",
          heading: "A serial that starts with a license number",
          body: [
            "Some serials begin with a short license number and a hyphen. Licensed makers may use that format, and dealers must use it when they put a serial number on a privately made firearm. It doesn't mean anything is wrong. What matters is that the number is clear and looks untouched.",
          ],
        },
        {
          id: "brands",
          heading: "Glock, Smith & Wesson, Ruger and Sig Sauer",
          body: [
            "The rule is the same for every brand: the serial that identifies the gun is on the frame or receiver. The exact spot depends on the model, so read along both sides and the underside. Some makers also number other parts; Glock's G44 manual, for example, says the slide guide rails are identified by a serial number. Go by the number on the frame.",
            <>
              Brand lookups:{" "}
              <Link
                to="/glock-serial-number-lookup"
                className="text-primary underline"
              >
                Glock
              </Link>
              ,{" "}
              <Link
                to="/smith-wesson-serial-number-lookup"
                className="text-primary underline"
              >
                Smith &amp; Wesson
              </Link>
              ,{" "}
              <Link
                to="/ruger-serial-number-lookup"
                className="text-primary underline"
              >
                Ruger
              </Link>{" "}
              and{" "}
              <Link
                to="/sig-sauer-serial-number-lookup"
                className="text-primary underline"
              >
                Sig Sauer
              </Link>
              .
            </>,
          ],
        },
        {
          id: "altered",
          heading: "If the serial number looks altered",
          body: [
            "Scratches, grinding, a re-stamped number, paint or a sticker over the serial are all reasons to walk away. Possessing a gun with an altered or obliterated serial number is a federal crime under 18 U.S.C. 922(k), even if you didn't alter it. Leave and tell local police on their non-emergency line.",
          ],
        },
        {
          id: "buying-used",
          heading: "Buying a used gun? Use the serial number like this",
          list: [
            "Ask the seller for the serial number before you meet.",
            <>
              Check it with{" "}
              <Link to="/firearms-check" className="text-primary underline">
                SafeOrStolen's gun serial number lookup
              </Link>
              . A single check costs $4.99.
            </>,
            "At the meetup, read the serial on the frame or receiver yourself and make sure it matches.",
            "For the strongest check, buy through a licensed dealer (FFL), or ask local police to run the serial.",
          ],
        },
        {
          id: "owners",
          heading: "Own a gun? Record the serial number now",
          body: [
            <>
              Write down the serial number, make, model and caliber, take a
              photo of the marking, and keep both somewhere other than where the
              gun is stored. If it's ever stolen, give the serial number to the
              police and{" "}
              <Link to="/report-stolen-gun" className="text-primary underline">
                report the stolen gun on SafeOrStolen
              </Link>
              , so anyone who checks that serial before buying sees your report.
            </>,
          ],
        },
      ]}
      faqs={FAQS}
      checkPath="/firearms-check"
      checkLabel="Check a gun serial number"
      checkBlurb="SafeOrStolen checks the serial number against police reports of stolen and lost guns and its own theft reports in a few seconds. A single check costs $4.99."
      related={[
        { to: "/firearms-check", label: "Free gun serial number lookup" },
        {
          to: "/how-to-check-if-a-gun-is-stolen",
          label: "How to check if a gun is stolen",
        },
        { to: "/stolen-gun-statistics", label: "Stolen gun statistics" },
        { to: "/report-stolen-gun", label: "Report a stolen gun" },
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

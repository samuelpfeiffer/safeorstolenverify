import { ItemLandingPageTemplate } from '@/components/seo/ItemLandingPageTemplate';

// Oct 5 2026: rewritten by hand. The old copy claimed searches of police, pawn-shop and Sony
// databases that the check never runs. This version only describes what actually happens, and
// absorbs the two PS5 blog guides (now 301'd here) so Google sees one strong PS5 page.
const CheckPS5Page = () => {
  return (
    <ItemLandingPageTemplate
      title="Free PS5 Serial Number Checker: Check if a PS5 Is Stolen"
      metaDescription="Free PS5 serial number check online: enter the serial from a used PS5, Slim or Pro and see in seconds if it is reported stolen. First check free, no card."
      h1="Free PS5 Serial Number Checker"
      itemType="PlayStation 5"
      dateModified="2026-11-12"
      searchPlaceholder="Enter the PS5 serial number"
      keywords={[
        'ps5 serial number check',
        'ps5 serial number checker',
        'ps5 serial number check free',
        'playstation 5 serial number check',
        'ps5 serial number lookup',
        'how to check if ps5 is stolen',
        'how to check if ps5 is banned before buying',
        'ps5 pro serial number check',
        'ps5 slim serial number check'
      ]}
      founderNote={[
        "Consoles change hands in parking lots for cash, with no paperwork and no way back if it goes wrong. My friend Glen Thomure took a tablet that way from someone he trusted. It turned out to be stolen, police ran the serial number, and Glen was the one arrested. That's why I built SafeOrStolen.",
        "So here's what I'd tell a friend buying a used PS5: get the serial number before you drive anywhere, check it here, and match it to the one on the console's screen when you meet. If the seller gets strange about any of that, you already have your answer."
      ]}
      quickAnswer={{
        question: "How do I check a PS5 serial number?",
        answer: "Find the serial number on the label on the bottom of the console (when it stands upright; remove the stand if attached), or on the PS5 itself under Settings > System > System Software > Console Information. Enter it at SafeOrStolen (safeorstolen.com/check-ps5), which checks it against its stolen-item reports and gives you a result in a few seconds. The first check is free. Before you pay, also make sure the number on the console matches the box, then sign in to your own PlayStation account to test for a ban."
      }}
      sections={[
        {
          heading: "Where to find the serial number on every PS5 model",
          paragraphs: [
            "Every PS5 shows its serial number in two places: printed on a label on the console, and on screen in the system settings. The on-screen number is the one that can't be swapped, so it is the one to trust. If it doesn't match the label or the box, don't buy the console."
          ],
          table: {
            columns: ["Model", "Model numbers", "Where the serial number is"],
            rows: [
              ["PS5 (original, disc or digital)", "CFI-10xx, CFI-11xx, CFI-12xx", "Label on the bottom of the console when it stands upright (remove the stand if attached), and on the box label"],
              ["PS5 Slim (disc or digital)", "CFI-20xx", "Label on the bottom of the console when it stands upright (remove the stand if attached), and on the box label"],
              ["PS5 Pro", "CFI-70xx", "Label on the bottom of the console when it stands upright (remove the stand if attached), and on the box label"],
              ["Any PS5, on screen", "All models", "Settings > System > System Software > Console Information"]
            ]
          }
        },
        {
          heading: "How to know if a PS5 is stolen: 6 warning signs",
          paragraphs: [
            "Run the serial number check first. Then watch for these signs, because most stolen consoles are sold fast, for cash, by sellers who avoid questions."
          ],
          list: [
            "The price is far below other used PS5s listed near you",
            "The seller won't send a photo of the serial number before you meet",
            "There's no box, or the box has a different serial number than the console",
            "The console is still signed in to someone else's PlayStation account",
            "The seller has several consoles or new electronics for sale at once",
            "They push for a quick cash deal in a parking lot and won't meet somewhere public with cameras"
          ]
        },
        {
          heading: "How to check if a PS5 is banned before buying",
          paragraphs: [
            "The SafeOrStolen serial number check tells you whether the console has been reported stolen. A PlayStation Network ban is a separate setting on Sony's side, and a banned PS5 can't play online, use the PlayStation Store or download games, so test for it in person before you pay.",
            "Ask the seller to have the console set up and connected to the internet. Sign in with your own PlayStation account, open the PlayStation Store, and start an online game or a download. If the console says it can't connect to PlayStation Network while your phone works fine on the same Wi-Fi, walk away. Sign out of your account when you're done."
          ]
        },
        {
          heading: "Checklist for buying a used PS5",
          list: [
            "Ask for a photo of the serial number before you agree to meet, and check it here",
            "At the meetup, compare the serial on the label, the box and Console Information; all three should match",
            "Sign in to your own PlayStation account and test the Store and online play",
            "Have the seller sign out of their account and turn off Console Sharing and Offline Play under Settings > Users and Accounts > Other",
            "Watch the seller reset the console: Settings > System > System Software > Reset Options > Reset Your Console",
            "Check the controller pairs and charges, and the disc drive reads a disc if it has one",
            "Pay in a way that leaves a record, and keep the listing and messages"
          ]
        },
        {
          heading: "Xbox, Nintendo Switch and other consoles",
          paragraphs: [
            "The same check works for any console with a serial number. On an Xbox Series X or S the serial is under Settings > System > Console info and on the sticker on the back. On a Nintendo Switch it is on the bottom edge of the console and under System Settings > System > Serial Information. A Steam Deck or PS4 works the same way: find the serial on the console's label and check it on SafeOrStolen."
          ]
        }
      ]}
      content={{
        intro: "Check a PlayStation 5 serial number for free before you buy a used console. It works for the original PS5, the PS5 Slim and the PS5 Pro, disc or digital. Results in a few seconds, 1 free check, no credit card.",

        whatIs: "A PS5 serial number check looks for that exact console in theft reports. When a PS5 is stolen, the owner gives its serial number to the police and their insurer, and can report it on SafeOrStolen. SafeOrStolen searches its own stolen-item reports for the serial number, including listings and posts that mention it. Sony keeps no public lookup for stolen consoles, so SafeOrStolen is where buyers check: run the serial here, then inspect the console in person. Buying a different console? Use the <a href=\"/check-xbox\">Xbox serial number lookup</a> or the <a href=\"/nintendo-switch-serial-number-check\">Nintendo Switch serial number check</a>.",

        howItWorks: "Type the serial number into the search box. SafeOrStolen searches its stolen-item reports at the same time and returns one of three results: reported stolen, possible match, or no report found in the records searched. Each result lists the sources it searched and is saved to your account with the date. After the check you can get a $4.99 verification certificate showing you checked the console before the sale.",

        whyCheck: "Game consoles are among the most commonly stolen and resold electronics, because they are easy to carry and sell quickly online. If you buy a stolen PS5, police can return it to the owner and you lose what you paid. A stolen or banned console can also be blocked from PlayStation Network. A few minutes of checking before you pay protects you.",

        benefits: [
          "Free PS5 serial number check, 1 free check with no card",
          "Works for PS5, PS5 Slim and PS5 Pro, disc or digital",
          "Searches SafeOrStolen theft reports",
          "Results in a few seconds, with every source listed",
          "Dated record of every check saved to your account",
          "Also works for Xbox, Nintendo Switch, Steam Deck and PS4",
          "Optional $4.99 certificate to show you checked before buying",
          "Free web app for checking at the meetup"
        ],

        process: [
          "Ask the seller for a photo of the serial number label on the bottom of the console",
          "Enter the serial number on SafeOrStolen",
          "Read the result and the sources that were searched",
          "At the meetup, match the serial on the label, the box and Console Information",
          "Sign in to your own PlayStation account to test for a PSN ban before you pay"
        ],

        faqs: [
          {
            question: "Where is the serial number on a PS5?",
            answer: "On a label on the bottom of the console when it stands upright (remove the stand if attached), on the label on the box, and on screen under Settings > System > System Software > Console Information. The on-screen number is the one to trust, because labels and boxes can be swapped."
          },
          {
            question: "Is the PS5 serial number check free?",
            answer: "Yes. SafeOrStolen gives you 1 free check when you sign up, no credit card needed. After that it is $4.99 for 1 check or $10 a month for unlimited checks."
          },
          {
            question: "How do I know if a PS5 is stolen?",
            answer: "Check the serial number on SafeOrStolen, then look for the usual signs: a price far below other used PS5s, no box or a box with a different serial, a seller who won't share the serial before meeting, several consoles for sale at once, or a console still signed in to someone else's account."
          },
          {
            question: "Can Sony tell me if a PS5 is stolen?",
            answer: "Sony does not offer a public stolen-console lookup. Owners report thefts to the police, and the police can contact Sony. As a buyer, your options are to check the serial number here, inspect the console in person, and test that it can sign in to PlayStation Network."
          },
          {
            question: "Can I check a PS5 Pro or PS5 Slim serial number?",
            answer: "Yes. SafeOrStolen's check works the same way for every PS5 model. The PS5 Slim has model numbers starting CFI-20 and the PS5 Pro CFI-70, and both show the serial on the label on the bottom of the console and in Console Information."
          },
          {
            question: "What should I do if the PS5 comes back as stolen?",
            answer: "Don't buy it, and don't confront the seller. Leave, report the listing to the marketplace, and give the listing details to your local police on their non-emergency line. If you already bought it, contact the police and keep your messages and payment record."
          },
          {
            question: "How do I check a PS5 serial number online?",
            answer: "Type the serial number into the search box at safeorstolen.com/check-ps5 and press check. SafeOrStolen searches its theft reports and shows the result in a few seconds, with every source it searched. It works on your phone too, so you can check the console at the meetup. The first check is free."
          },
          {
            question: "Can you track a stolen PS5 with the serial number?",
            answer: "The serial number is what ties a stolen PS5 back to its owner. If your PS5 was stolen, give the serial number to the police and report it on SafeOrStolen at safeorstolen.com/report-stolen, so anyone who checks that serial before buying will see your report."
          },
          {
            question: "Should I ask the seller for the serial number?",
            answer: "Yes, before you agree to meet. An honest seller can send a photo in a minute. If they refuse, or the number at the meetup doesn't match, walk away."
          }
        ]
      }}
    />
  );
};

export default CheckPS5Page;

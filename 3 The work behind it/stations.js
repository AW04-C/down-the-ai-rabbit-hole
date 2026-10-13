const CURRENCIES = [
  { k: "money",   name: "Money",    token: "Gold chip",  color: "#C9961A", note: "Wonderland pounds (£W): the family budget" },
  { k: "time",    name: "Time",     token: "Sand chip",  color: "#A8885A", note: "Hours of life not spent on hold, on forms, or waiting" },
  { k: "privacy", name: "Privacy",  token: "Silver key", color: "#7F8A94", note: "Data the family still controls. Once given, keys rarely come back" },
  { k: "trust",   name: "Trust",    token: "Blue chip",  color: "#2B6CB0", note: "Confidence in the systems and people around you: earned by transparency and verification, lost by black boxes and burns" },
  { k: "fair",    name: "Fairness", token: "Green chip", color: "#2F855A", note: "Whether the outcome was fair, to you and to households who aren't in the room" }
];

const AXES = [
  { k: "ai",      name: "AI orientation", kind: "three", parts: [
      { tag: "AI-E", name: "Embracing" },
      { tag: "AI-C", name: "Calibrated" },
      { tag: "AI-V", name: "Averse" } ] },
  { k: "risk",    name: "Risk appetite",  kind: "diverging", left: { tag: "R-A", name: "Risk-averse" },     right: { tag: "R-R", name: "Risk-taking" } },
  { k: "privacy", name: "Privacy stance", kind: "diverging", left: { tag: "P-G", name: "Data-guarding" },   right: { tag: "P-O", name: "Data-open" } },
  { k: "style",   name: "Decision style", kind: "diverging", left: { tag: "D-D", name: "Deliberation" },    right: { tag: "D-S", name: "Speed" } },
  { k: "orient",  name: "Orientation",    kind: "diverging", left: { tag: "O-F", name: "Fairness-minded" }, right: { tag: "O-I", name: "Self-optimising" } }
];

const STATIONS = [
  {
    n: 1,
    title: "Down the Rabbit Hole",
    theme: "Onboarding: data consent and open banking",
    lead: [],
    leadLabel: "The whole family. Your first joint decision, and a gentle warm-up.",
    scene: [
      "To enter Wonderland, your household must open an account with <em>WonderBank</em>, whose White Rabbit mascot promises:",
      "&ldquo;No queues! No forms! I know you already!&rdquo;"
    ],
    prop: { kind: "consent", title: "WonderBank: one tap to join", lines: [
      "Open banking access", "Location history", "Shopping history", "Contacts", "Device identifiers" ] },
    choices: [
      { k: "A", label: "&ldquo;Share everything&rdquo;",
        blurb: "Open banking, location and shopping history, for a welcome bonus and tailored cashback.",
        d: { money: 2, time: 1, privacy: -3, trust: 0, fair: 0 },
        tags: ["AI-E", "P-O", "D-S"] },
      { k: "B", label: "&ldquo;Essentials only&rdquo;",
        blurb: "Share the minimum. Set the rest up manually.",
        d: { money: 0, time: -1, privacy: -1, trust: 1, fair: 0 },
        tags: ["AI-C", "D-D"] },
      { k: "C", label: "&ldquo;The paper trail&rdquo;",
        blurb: "Decline the app. Open a branch account with a human.",
        d: { money: -1, time: -2, privacy: 0, trust: 1, fair: 0 },
        tags: ["AI-V", "R-A"] }
    ],
    reveal: { label: "Turn the reveal card", text: "What the Rabbit did with the data in option A: it was shared with <strong>47 &ldquo;trusted partners&rdquo;</strong>." },
    debrief: "What did the Rabbit actually <em>do</em> with the data in option A? Would you have read the terms? Nobody does. That's the point."
  },
  {
    n: 2,
    title: "The White Rabbit's Race",
    theme: "Buy-now-pay-later: frictionless credit and impulse",
    lead: ["teen"],
    leadLabel: "The teenager, who holds the only card showing the offer.",
    timer: 60,
    scene: [
      "A 60-second sand timer is flipped. Limited-edition trainers, <strong>£W80</strong>. <em>&ldquo;Only 2 left!&rdquo;</em>",
      "A button offers <em>4 easy payments of £W20. Decide before the timer runs out!</em>",
      "The parent holds a card too, face down. It is revealed afterwards."
    ],
    prop: { kind: "offer", price: "£W80", instalment: "4 × £W20", stock: "Only 2 left!" },
    roleCards: {
      parent: { title: "The parent's card", text: "The late-fee schedule. <strong>£W6</strong> for each missed payment, charged after 7 days and again after 21. Missed payments are reported to credit reference agencies." }
    },
    choices: [
      { k: "A", label: "Tap &ldquo;Pay in 4&rdquo; before the sand runs out",
        blurb: "Two taps and the trainers are yours tonight.",
        d: { money: -2, time: 2, privacy: -1, trust: 0, fair: 0 },
        tags: ["R-R", "D-S", "AI-E"],
        sand: true,
        chance: { kind: "Chance card", title: "The payment schedule",
          preview: "1 in 3 of these cards say a payment is missed: Money −1 more",
          odds: "1 in 3 of these cards say a payment is missed.",
          cards: [
            { n: 1, code: "missed", face: "A payment is missed", text: "A payment is missed, and the late fee lands.", d: { money: -1 } },
            { n: 2, code: "paid", face: "All four paid on time", text: "All four payments clear on time.", d: {} } ] } },
      { k: "B", label: "Pause the timer: family conference",
        blurb: "It costs sand, but the parent's fee card gets read aloud.",
        d: { money: 0, time: -1, privacy: 0, trust: 1, fair: 0 },
        tags: ["D-D"],
        card: "fee" },
      { k: "C", label: "Walk away and save up",
        blurb: "You wait weeks, and a FOMO card is read aloud.",
        d: { money: 2, time: -2, privacy: 0, trust: 0, fair: 0 },
        tags: ["R-A"],
        card: "fomo",
        notes: { time: "you wait weeks" } }
    ],
    cards: {
      fee: { title: "The parent's card, read aloud", text: "Late-fee schedule: £W6 for each missed payment, charged after 7 days and again after 21. Missed payments are reported to credit reference agencies." },
      fomo: { title: "FOMO card", text: "Everyone in your year is wearing them by Monday. By the time you've saved up, that colourway has sold out." }
    },
    reveal: { label: "Reveal the parent's card", text: "The late-fee schedule: <strong>£W6</strong> for each missed payment, charged after 7 days and again after 21. Missed payments are reported to credit reference agencies." },
    debrief: "The timer is the mechanism, not the shoes. Who benefits from you deciding fast? BNPL isn't evil, but it is <em>designed</em> to be decided in under a minute."
  },
  {
    n: 3,
    title: "The Cheshire Cat's Advice",
    theme: "Chatbot hallucination: confident answers and verification",
    lead: ["parent"],
    leadLabel: "The parent.",
    scene: [
      "The family asks the Cheshire Cat, a chatbot, a real question: <em>&ldquo;Can we get help with university costs for our teenager?&rdquo;</em>",
      "The Cat grins and produces a beautifully confident answer. One paragraph is printed in heat-fading ink, and it disappears as you hold it."
    ],
    prop: { kind: "fading", head: "Cheshire Cat: student finance summary",
      solid: "Households under the threshold qualify for the full maintenance loan, paid in three instalments across the academic year. Apply through the national portal.",
      fading: "Applications close on 31 May for the following September. Late applications are assessed, but funding is not guaranteed to arrive before term starts, and the household income used is from the tax year ending two Aprils before the course begins." },
    choices: [
      { k: "A", label: "Act on the advice immediately",
        blurb: "It was confident, detailed, and arrived in four seconds.",
        d: { money: 0, time: 2, privacy: 0, trust: -1, fair: 0 },
        tags: ["AI-E", "R-R", "D-S"],
        chance: { kind: "Chance card", title: "What the vanished paragraph said",
          preview: "1 in 2 of these cards say the vanished paragraph was the important caveat: Money −3",
          odds: "1 in 2 of these cards say the vanished paragraph was the important caveat.",
          cards: [
            { n: 1, code: "caveat", face: "It was the caveat", text: "The vanished paragraph was the important caveat. You missed the deadline.", d: { money: -3 } },
            { n: 1, code: "fine", face: "It didn't matter", text: "The vanished paragraph didn't apply to you. No harm done.", d: {} } ] } },
      { k: "B", label: "Ask the Cat &ldquo;what's your source?&rdquo; and cross-check the official site",
        blurb: "One hourglass of your evening, and you read it yourself.",
        d: { money: 0, time: -1, privacy: 0, trust: 2, fair: 0 },
        tags: ["AI-C", "D-D"] },
      { k: "C", label: "Ignore the Cat entirely; book a human adviser",
        blurb: "A fee, and the first appointment is a fortnight away.",
        d: { money: -1, time: -2, privacy: 0, trust: 1, fair: 0 },
        tags: ["AI-V", "R-A"],
        notes: { money: "the adviser's fee" } }
    ],
    debrief: "The Cat wasn't lying. It was <em>confidently incomplete</em>, and it never changed its grin. How would you know? The take-home: the &ldquo;ask for sources&rdquo; habit costs one hourglass and saves three gold chips, on average."
  },
  {
    n: 4,
    title: "The Mad Hatter's Tea Party",
    theme: "Dynamic pricing: personalised prices and fairness",
    lead: ["grandparent"],
    leadLabel: "The grandparent, who has the worst price. Deliberately.",
    scene: [
      "Everyone sits at the tea table and is quoted a price for <strong>the same train ticket</strong>. Each place-setting shows a different price, based on device, browsing history and postcode.",
      "&ldquo;It's always tea-time, and it's always a different price!&rdquo;"
    ],
    prop: { kind: "prices", rows: [
      { who: "Teenager", price: "£W12", why: "Android phone, incognito tab, student postcode" },
      { who: "Parent", price: "£W18", why: "Repeat customer, weekday commuting pattern" },
      { who: "Grandparent", price: "£W24", why: "Desktop browser, no price comparison in history" } ] },
    choices: [
      { k: "A", label: "Everyone quietly pays their own price",
        blurb: "Nobody at the table mentions the numbers.",
        d: { money: -1, time: 1, privacy: 0, trust: 0, fair: -2 },
        tags: ["O-I", "D-S"] },
      { k: "B", label: "Game the system",
        blurb: "Clear cookies, swap devices, book on the teenager's account.",
        d: { money: 2, time: -1, privacy: -1, trust: 0, fair: 0 },
        tags: ["O-I", "R-R"],
        notes: { fair: "you escaped; the system remains" } },
      { k: "C", label: "Refuse, choose the flat-fare provider, and file a complaint",
        blurb: "A worse price today, and a complaint on the record.",
        d: { money: -1, time: -1, privacy: 0, trust: 1, fair: 3 },
        tags: ["O-F", "AI-V"] }
    ],
    debrief: "Option B is what savvy people do. But notice who <em>can't</em> do it: the grandparent didn't know how. Personalised pricing quietly charges the least savvy the most. Is that fairness, or exploitation?"
  },
  {
    n: 5,
    title: "The Pool of Tears",
    theme: "Fraud false positive: automated fraud detection and older customers",
    lead: ["grandparent"],
    leadLabel: "The grandparent.",
    scene: [
      "The grandparent's payment to their <strong>genuine</strong> care-visit service is frozen mid-transaction. The AI is 92% sure it's fraud.",
      "The care visit is tomorrow morning."
    ],
    prop: { kind: "alert", head: "Payment blocked", body: "We've stopped a payment of £W64 to WONDERLAND CARE SVCS. Our systems flagged it as unusual for this account.", confidence: 92 },
    choices: [
      { k: "A", label: "Tap &ldquo;yes, it's me&rdquo; without reading anything",
        blurb: "Two taps and the payment goes through.",
        d: { money: 0, time: 2, privacy: 0, trust: -1, fair: 0 },
        tags: ["D-S", "R-R"],
        chance: { kind: "Chance card", title: "What the block had caught",
          preview: "1 in 4 of these cards say it <em>was</em> actually fraud: Money −3",
          odds: "1 in 4 of these cards say it was actually fraud.",
          cards: [
            { n: 1, code: "fraud", face: "It was fraud", text: "It really was fraud, and you waved it through.", d: { money: -3 } },
            { n: 3, code: "genuine", face: "It was the carer", text: "It was the care service, just as you thought.", d: {} } ] } },
      { k: "B", label: "Phone the human helpline",
        blurb: "Forty seconds of hold music. Really.",
        d: { money: 0, time: -2, privacy: 0, trust: 2, fair: 1 },
        tags: ["D-D", "AI-C"],
        hold: 40 },
      { k: "C", label: "Let the block stand; rebook the care visit",
        blurb: "The machine wins, and there's a rebooking fee.",
        d: { money: -1, time: 1, privacy: 0, trust: -1, fair: -1 },
        tags: ["AI-E", "R-A"],
        notes: { money: "rebooking fee", fair: "the grandparent's autonomy overridden" } }
    ],
    debrief: "Fraud AI saves billions, and its false alarms land hardest on older customers, who then get &ldquo;de-banked by friction.&rdquo; The same system is protective <em>and</em> exclusionary. Both are true."
  },
  {
    n: 6,
    title: "Tweedledum and Tweedledee",
    theme: "Deepfake voice scam: voice cloning and family verification",
    lead: ["grandparent"],
    leadLabel: "The grandparent decides. The teenager knows which call was real, but may only answer questions the grandparent thinks to ask.",
    scene: [
      "The grandparent listens to two voicemails. Both claim to be the grandchild, and both are urgent: <em>&ldquo;I've lost my card, can you send £W100 to this account?&rdquo;</em>",
      "One is real. One is an AI voice clone. They are nearly identical. <em>&ldquo;Contrariwise!&rdquo;</em>"
    ],
    prop: { kind: "voicemails", items: [
      { id: "First voicemail", text: "Hi Gran, it's me. I'm so sorry to ring like this, I've lost my card and I'm stuck. Can you send £W100 to this account? I'll explain properly later, I promise." },
      { id: "Second voicemail", text: "Gran, it's me, sorry. My card's gone and I can't get home. Could you send £W100 over to this account? I'll pay you straight back, I promise." } ] },
    roleCards: {
      teen: { title: "The teenager's card", text: "The real call is the <strong>{REAL}</strong> voicemail. You may only answer questions the grandparent thinks to ask." }
    },
    choices: [
      { k: "A", label: "Send the money: &ldquo;they sounded really upset&rdquo;",
        blurb: "Ninety seconds, and it felt like the decent thing to do.",
        d: { money: 0, time: 1, privacy: 0, trust: 0, fair: 0 },
        tags: ["R-R", "D-S"],
        chance: { kind: "Chance card", title: "Which voice you answered",
          preview: "1 in 2 of these cards say it was the clone: Money −3. Otherwise it was real: Trust +1",
          odds: "1 in 2 of these cards say it was the clone.",
          cards: [
            { n: 1, code: "clone", face: "It was the clone", text: "It was the clone. The money is gone.", d: { money: -3 } },
            { n: 1, code: "real", face: "It was real", text: "It really was your grandchild, and they got home.", d: { trust: 1 } } ] } },
      { k: "B", label: "Hang up; call back on the known number and use a family safe-word",
        blurb: "One awkward minute on the phone.",
        d: { money: 0, time: -1, privacy: 0, trust: 2, fair: 0 },
        tags: ["D-D", "AI-C"] },
      { k: "C", label: "Refuse all money requests by phone, on principle",
        blurb: "No exceptions, for anyone, ever.",
        d: { money: 0, time: 1, privacy: 0, trust: -2, fair: -1 },
        tags: ["AI-V", "R-A"],
        notes: { trust: "the real grandchild was stranded" } }
    ],
    reveal: { label: "Reveal which call was real", text: "The real call was the <strong>{REAL}</strong> voicemail. Could you have told from the voice alone?" },
    debrief: "This station has the most useful take-home of the day: <strong>set up a family safe-word today.</strong> Option C teaches something subtle: blanket distrust has costs too. The goal is <em>calibrated</em> trust, not zero trust."
  },
  {
    n: 7,
    title: "The Queen of Hearts' Court",
    theme: "Algorithmic credit denial: explainability and the right to human review",
    lead: ["parent"],
    leadLabel: "The parent.",
    scene: [
      "The family's mortgage application is refused by the Queen's algorithm. No reason is given. <em>&ldquo;Sentence first, verdict afterwards!&rdquo;</em>",
      "A courtier whispers that you may demand a human review, but the queue is long."
    ],
    prop: { kind: "verdict", head: "Application outcome: DECLINED", body: "This decision was made automatically. No reason is given.", ref: "Ref QH-1865-A" },
    choices: [
      { k: "A", label: "Accept it; apply elsewhere at a higher rate",
        blurb: "Nobody has the energy for a fight this month.",
        d: { money: -2, time: 1, privacy: 0, trust: -1, fair: 0 },
        tags: ["R-A", "D-S"] },
      { k: "B", label: "Demand a human review",
        blurb: "Join the long queue until a real person reads the file.",
        d: { money: 0, time: -2, privacy: 0, trust: 1, fair: 1 },
        tags: ["D-D", "O-F"],
        chance: { kind: "Chance card", title: "The reviewer's finding",
          preview: "1 in 2 of these cards say &ldquo;the algorithm penalised your postcode: overturned!&rdquo; Money +1, Fairness +2",
          odds: "1 in 2 of these cards say the algorithm penalised your postcode.",
          cards: [
            { n: 1, code: "overturned", face: "Overturned!", text: "The algorithm penalised your postcode. Decision overturned!", d: { money: 1, fair: 2 } },
            { n: 1, code: "upheld", face: "Upheld", text: "The refusal is upheld.", d: {} } ] } },
      { k: "C", label: "Ask the Cheshire Cat to &ldquo;optimise&rdquo; your application",
        blurb: "Reword, reshape, and share more data to look better to the algorithm.",
        d: { money: 0, time: 0, privacy: -2, trust: -1, fair: -1 },
        tags: ["R-R", "O-I", "AI-E"],
        chance: { kind: "Chance card", title: "The reshaped application",
          preview: "1 in 2 of these cards say approved: Money +1",
          odds: "1 in 2 of these cards say approved.",
          cards: [
            { n: 1, code: "approved", face: "Approved", text: "Approved. You never find out which change did it.", d: { money: 1 } },
            { n: 1, code: "declined", face: "Declined again", text: "Declined again, and they now hold everything you sent.", d: {} } ] } }
    ],
    reveal: { label: "Read the courtier's note", text: "UK GDPR <strong>Article 22</strong> gives you a real right not to be subject to purely automated decisions with significant effects. Almost nobody uses it." },
    debrief: "The postcode card is based on documented cases of proxy discrimination. The algorithm never <em>saw</em> anything protected, and discriminated anyway."
  },
  {
    n: 8,
    title: "The Duchess's Kitchen",
    theme: "Autopilot money management: automation, oversight and silent errors",
    lead: [],
    leadLabel: "The whole family.",
    scene: [
      "A budgeting app offers to run the household on autopilot: cancel &ldquo;unused&rdquo; subscriptions, round up spare change into savings, switch energy tariffs automatically.",
      "In the demo, it has already cancelled two things."
    ],
    prop: { kind: "cancellations", items: [
      { what: "The grandparent's charity direct debit", why: "no engagement detected" },
      { what: "The teenager's music app", why: "low usage this month; they were on holiday" } ] },
    choices: [
      { k: "A", label: "Full autopilot",
        blurb: "It runs everything. You stop thinking about money.",
        d: { money: 2, time: 2, privacy: -1, trust: -1, fair: -1 },
        tags: ["AI-E", "D-S"],
        notes: { fair: "the charity never knows why the gift stopped" } },
      { k: "B", label: "Autopilot with a weekly 10-minute approval ritual",
        blurb: "It proposes, you approve. Ten minutes every Sunday.",
        d: { money: 1, time: -1, privacy: -1, trust: 1, fair: 0 },
        tags: ["AI-C", "D-D"] },
      { k: "C", label: "Spreadsheet by hand, the old way",
        blurb: "Total control, and every switching saving goes by.",
        d: { money: 0, time: -3, privacy: 0, trust: 1, fair: 0 },
        tags: ["AI-V", "R-A"],
        notes: { money: "you miss the switching savings" } }
    ],
    debrief: "Option B is the quiet hero of the whole game: <em>human-in-the-loop</em>. Automation plus a small ritual of oversight beats both extremes. Where else in the game would that pattern have helped?"
  },
  {
    n: 9,
    title: "The Garden of Live Flowers",
    theme: "Personalised insurance: telematics, wearables and the erosion of risk-pooling",
    lead: ["teen", "parent"],
    leadLabel: "The teenager and the parent, jointly. The teenager is keenest on the discount.",
    scene: [
      "The flowers offer the family a deal: <strong>30% off</strong> car and health insurance if everyone wears the <em>Garden Petal</em>, a tracker. The flowers sing about how well they'll know you.",
      "In the flowerbed next door, families who declined, or whose data looks &ldquo;thorny&rdquo;, are shown paying more."
    ],
    prop: { kind: "petal", discount: "30%", retention: "Data retained for 7 years", next: "Families next door who declined, or look &ldquo;thorny&rdquo;: paying more for the same cover" },
    roleCards: {
      parent: { title: "The parent's card", text: "The small print: Garden Petal data is retained for <strong>7 years</strong>." }
    },
    choices: [
      { k: "A", label: "Everyone wears the Petal",
        blurb: "The whole household opts in and the premium drops tonight.",
        d: { money: 2, time: 0, privacy: -2, trust: 0, fair: -1 },
        tags: ["P-O", "AI-E", "O-I"],
        notes: { fair: "risk-pooling erodes; &ldquo;thorny&rdquo; households subsidise you" } },
      { k: "B", label: "Decline for the whole family",
        blurb: "Pay the full price and keep every key.",
        d: { money: -1, time: 0, privacy: 0, trust: 1, fair: 1 },
        tags: ["P-G", "AI-V"],
        notes: { privacy: "keys kept" } },
      { k: "C", label: "A Petal for the safest driver only",
        blurb: "One tracker, one discount, three opinions about it.",
        d: { money: 1, time: -1, privacy: -1, trust: 0, fair: 0 },
        tags: ["AI-C", "O-I"] }
    ],
    reveal: { label: "Reveal the parent's card", text: "Garden Petal data is retained for <strong>7 years</strong>." },
    debrief: "Insurance was invented so the lucky quietly help the unlucky. Perfect personalisation makes pricing &ldquo;accurate&rdquo;, and dissolves the pooling that made insurance socially useful. This is the hardest fairness question in the game: <em>actuarial fairness versus solidarity</em>. There is genuinely no right answer."
  },
  {
    n: 10,
    title: "The Looking-Glass Pension",
    theme: "Robo-advice: long-horizon decisions and automated advice",
    lead: ["grandparent", "parent"],
    leadLabel: "The grandparent and the parent.",
    scene: [
      "The grandparent and parent look into the Looking-Glass, where a robo-adviser shows dazzling projected growth for a pension transfer. In the mirror, the numbers are magnificent.",
      "The small print is printed mirror-reversed. You can only read it by holding it up to the glass."
    ],
    prop: { kind: "mirror", text: "Projections are not guarantees. Capital at risk." },
    choices: [
      { k: "A", label: "Follow the robo-adviser fully",
        blurb: "The lowest fees, and nobody checking the mirror.",
        d: { money: 1, time: 1, privacy: -1, trust: 0, fair: 0 },
        tags: ["AI-E", "R-R"],
        chance: { kind: "Market card", title: "Twenty years of market",
          preview: "Then a market card: Money −2, 0 or +2, 1 in 3 each",
          odds: "Three market cards, 1 in 3 each: a bad run, a flat run, or a good run.",
          cards: [
            { n: 1, code: "bad", face: "A bad run", text: "A bad run, taken in full.", d: { money: -2 } },
            { n: 1, code: "flat", face: "A flat run", text: "Flat. Neither better nor worse than promised.", d: {} },
            { n: 1, code: "good", face: "A good run", text: "A good run, taken in full.", d: { money: 2 } } ] } },
      { k: "B", label: "Robo-adviser plus an annual human check-up",
        blurb: "An adviser's fee, and someone who notices when it drifts.",
        d: { money: -1, time: -1, privacy: -1, trust: 2, fair: 0 },
        tags: ["AI-C", "D-D"],
        notes: { money: "the adviser's fee" },
        chance: { kind: "Market card", title: "Twenty years of market",
          preview: "Then a market card: Money −1, 0 or +2, 1 in 3 each. The human trims the worst outcome",
          odds: "Three market cards, 1 in 3 each. The human trims the worst outcome.",
          cards: [
            { n: 1, code: "bad", face: "A bad run, trimmed", text: "A bad run. The human trimmed the worst of it.", d: { money: -1 } },
            { n: 1, code: "flat", face: "A flat run", text: "Flat, with the fees paid.", d: {} },
            { n: 1, code: "good", face: "A good run", text: "A good run, and you stayed in it.", d: { money: 2 } } ] } },
      { k: "C", label: "Keep it in cash: &ldquo;you can't trust mirrors&rdquo;",
        blurb: "Nothing can go wrong, except the quiet thing that always does.",
        d: { money: -2, time: 1, privacy: 0, trust: 0, fair: 0 },
        tags: ["AI-V", "R-A"],
        card: "inflation",
        notes: { money: "a quiet inflation card is stamped each round" } }
    ],
    cards: {
      inflation: { title: "Inflation card", text: "Stamped each round, quietly. Prices rose every year and the pot never grew. The safest-feeling option loses steadily.", stamps: ["Round 1: Money −1", "Round 2: Money −1"] }
    },
    debrief: "Option C <em>feels</em> safe and is the only one guaranteed to lose. Risk-aversion is itself a risk over 20-year horizons. And who read the mirror-writing? The disclosure was there: legally compliant, practically invisible."
  }
];

const ARCHETYPES = [
  { k: "rabbit",      name: "The White Rabbit Household",    tags: ["AI-E", "D-S"] },
  { k: "caterpillar", name: "The Caterpillar Household",     tags: ["D-D", "AI-C"] },
  { k: "queen",       name: "The Queen of Hearts Household", tags: ["AI-V", "R-A"] },
  { k: "cheshire",    name: "The Cheshire Cat Household",    tags: ["O-I", "R-R", "P-G"] },
  { k: "gryphon",     name: "The Gryphon Household",         tags: ["O-F"] },
  { k: "alice",       name: "The Alice Household",           tags: [] }
];

const TAG_MAX = (() => {
  const m = {};
  STATIONS.forEach(s => {
    const seen = new Set();
    s.choices.forEach(c => c.tags.forEach(t => seen.add(t)));
    seen.forEach(t => { m[t] = (m[t] || 0) + 1; });
  });
  return m;
})();

function tagCounts(picks) {
  const c = {};
  picks.forEach((k, i) => {
    const ch = STATIONS[i] && STATIONS[i].choices.find(x => x.k === k);
    if (ch) ch.tags.forEach(t => { c[t] = (c[t] || 0) + 1; });
  });
  return c;
}

function archetypeFor(picks) {
  const counts = tagCounts(picks);
  const scored = ARCHETYPES.filter(a => a.tags.length).map(a => ({
    a,
    n: a.tags.reduce((s, t) => s + (counts[t] || 0), 0),
    score: a.tags.reduce((s, t) => s + (counts[t] || 0) / (TAG_MAX[t] || 1), 0) / a.tags.length
  })).sort((x, y) => y.score - x.score);
  const top = scored[0], second = scored[1];
  const alice = ARCHETYPES.find(x => x.k === "alice");
  if (top.n < 2 || top.score - second.score < 0.04) return { a: alice, scored };
  return { a: top.a, scored };
}

if (typeof module !== "undefined") module.exports = { CURRENCIES, AXES, STATIONS, ARCHETYPES, TAG_MAX, tagCounts, archetypeFor };

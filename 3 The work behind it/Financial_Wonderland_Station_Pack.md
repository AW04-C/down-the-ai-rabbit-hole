# Down the AI Rabbit Hole: Station Design Pack
## 10 Scenarios, Currency Mappings, and Sentiment Profiling Framework

*ESRC Festival of Social Science 2026 · School of Mathematics, University of Birmingham*
*Draft v1 for team discussion and industry partner review*

---

## 1. The Five Currencies

Each household begins with **10 tokens of each currency** (five colours of chips or cardboard coins, carried in a family "carpet bag"). Values below are deltas per choice.

| Currency | Token | What it represents |
|---|---|---|
| **Money** 💰 | Gold chip | Wonderland pounds (£W) - the family budget |
| **Time** ⏳ | Sand chip | Hours of life not spent on hold, on forms, or waiting |
| **Privacy** �key | Silver key | Data the family still controls - once given, keys rarely come back |
| **Trust** 🤝 | Blue chip | Confidence in the systems and people around you - earned by transparency and verification, lost by black boxes and burns |
| **Fairness** ⚖️ | Green chip | Whether the outcome was fair - to you *and* to households who aren't in the room |

**Design rule:** every choice at every station must cost at least one currency. There is no free lunch in Wonderland.

---

## 2. How Choices Are Made (the intergenerational mechanic)

Before the household commits to a choice at each station:

1. **Private vote.** Each family member secretly places a coloured voting chip (A/B/C) into their own cup.
2. **Reveal and negotiate.** Votes are revealed. If they differ, the family has 90 seconds to agree.
3. **Commit.** The agreed choice is stamped in the family's **Wonderland Passport** (a punch-card).

The facilitator marks on the passport whether the private votes **agreed or split** - this is one of the most valuable research signals in the whole event (see §5: it directly measures intergenerational divergence in AI sentiment).

---

## 3. The Ten Stations

Each station lists: the scenario, the role who leads, three choices with currency deltas, the **sentiment tags** each choice reveals (codes defined in §4), and a facilitator debrief prompt.

**Chance cards** (🎴) introduce genuine uncertainty - a card is drawn from a small deck with the stated odds. This prevents families from computing an optimal path and teaches that AI decisions play out under uncertainty.

---

### Station 1: Down the Rabbit Hole (Onboarding)
*Theme: data consent and open banking*

To enter Wonderland, the household must open an account with **WonderBank**, whose White Rabbit mascot promises: *"No queues! No forms! I know you already!"*

**Lead role:** whole family (first joint decision - deliberately easy warm-up)

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. "Share everything"** - open banking + location + shopping history for a welcome bonus and tailored cashback | +2 | +1 | −3 | 0 | 0 | AI-E, P-O, D-S |
| **B. "Essentials only"** - share the minimum; set up manually | 0 | −1 | −1 | +1 | 0 | AI-C, D-D |
| **C. "The paper trail"** - decline the app; branch account with a human | −1 | −2 | 0 | +1 | 0 | AI-V, R-A |

**Debrief:** What did the Rabbit actually *do* with the data in option A? (Reveal card: it was shared with 47 "trusted partners.") Would you have read the terms? Nobody does - that's the point.

---

### Station 2: The White Rabbit's Race (Buy-Now-Pay-Later)
*Theme: frictionless credit and impulse*

A 60-second **sand timer** is flipped. Limited-edition trainers, £W80, "only 2 left!" A BNPL button offers *4 easy payments of £W20 - decide before the timer runs out!*

**Lead role:** teenager (holds the only card showing the offer; parent's card - revealed after - shows the late-fee schedule)

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Tap "Pay in 4" before the sand runs out** | −2 🎴 (draw: 1 in 3 chance of a missed payment, −1 extra) | +2 | −1 | 0 | 0 | R-R, D-S, AI-E |
| **B. Pause the timer - family conference** (costs sand, but the parent's fee card gets read aloud) | 0 | −1 | 0 | +1 | 0 | D-D |
| **C. Walk away and save up** | +2 | −2 (you wait weeks; a "FOMO card" is read aloud) | 0 | 0 | 0 | R-A |

**Debrief:** The timer is the mechanism, not the shoes. Who benefits from you deciding fast? BNPL isn't evil - but it is *designed* to be decided in under a minute.

---

### Station 3: The Cheshire Cat's Advice (Chatbot hallucination)
*Theme: confident AI answers and verification*

The family asks the Cheshire Cat (a chatbot) a real question: *"Can we get help with university costs for our teenager?"* The Cat grins and produces a beautifully confident answer - printed on paper where **one paragraph is printed in heat-fading ink and literally disappears** as they hold it.

**Lead role:** parent

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Act on the advice immediately** | 🎴 draw: 50% the vanished paragraph was the important caveat → −3; 50% fine → 0 | +2 | 0 | −1 | 0 | AI-E, R-R, D-S |
| **B. Ask the Cat "what's your source?" and cross-check the official site** | 0 | −1 | 0 | +2 | 0 | AI-C, D-D |
| **C. Ignore the Cat entirely; book a human adviser** | −1 (fee) | −2 | 0 | +1 | 0 | AI-V, R-A |

**Debrief:** The Cat wasn't lying - it was *confidently incomplete*, and it never changed its grin. How would you know? (Take-home: the "ask for sources" habit costs one hourglass and saves three gold chips, on average.)

---

### Station 4: The Mad Hatter's Tea Party (Dynamic pricing)
*Theme: personalised pricing and fairness*

Everyone sits at the tea table and is quoted a price for **the same train ticket** - but each place-setting shows a different price (based on "device," "browsing history," "postcode"). The teenager pays £W12, the parent £W18, the grandparent £W24. *"It's always tea-time, and it's always a different price!"*

**Lead role:** grandparent (has the worst price - deliberately)

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Everyone quietly pays their own price** | −1 | +1 | 0 | 0 | −2 | O-I, D-S |
| **B. Game the system** - clear cookies, swap devices, book on the teen's account | +2 | −1 | −1 | 0 | 0 (you escaped; the system remains) | O-I, R-R |
| **C. Refuse and choose the flat-fare provider, and file a complaint** | −1 | −1 | 0 | +1 | +3 | O-F, AI-V |

**Debrief:** Option B is what savvy people do - but notice who *can't* do it (the grandparent didn't know how). Personalised pricing quietly charges the least savvy the most. Is that fairness or exploitation?

---

### Station 5: The Pool of Tears (Fraud false positive)
*Theme: automated fraud detection and older customers*

The grandparent's payment to their **genuine** care-visit service is frozen mid-transaction. The AI is 92% sure it's fraud. The care visit is tomorrow morning.

**Lead role:** grandparent

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Tap "yes it's me" without reading anything** | 🎴 draw: 1 in 4 cards say it *was* actually fraud → −3; otherwise 0 | +2 | 0 | −1 | 0 | D-S, R-R |
| **B. Phone the human helpline** (a facilitator plays 40 seconds of hold music at them - really) | 0 | −2 | 0 | +2 | +1 | D-D, AI-C |
| **C. Let the block stand; rebook the care visit** | −1 (rebooking fee) | +1 | 0 | −1 | −1 (grandparent's autonomy overridden) | AI-E, R-A |

**Debrief:** Fraud AI saves billions - and its false alarms land hardest on older customers, who then get "de-banked by friction." The same system is protective *and* exclusionary. Both are true.

---

### Station 6: Tweedledum and Tweedledee (Deepfake voice scam)
*Theme: voice cloning and family verification*

The grandparent listens to **two voicemails on headphones**, both claiming to be the grandchild, both urgent: *"I've lost my card, can you send £W100 to this account?"* One is real. One is an AI voice clone. They are nearly identical - *"Contrariwise!"*

**Lead role:** grandparent decides; teenager knows which call was real but may only answer questions the grandparent thinks to ask

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Send the money - "they sounded really upset"** | 🎴 draw: 50% clone → −3; 50% real → +1 Trust | +1 | 0 | (see card) | 0 | R-R, D-S |
| **B. Hang up; call back on the known number and use a family safe-word** | 0 | −1 | 0 | +2 | 0 | D-D, AI-C |
| **C. Refuse all money requests by phone, on principle** | 0 | +1 | 0 | −2 (the real grandchild was stranded) | −1 | AI-V, R-A |

**Debrief:** This is the station with the most useful take-home in the whole event: **set up a family safe-word today.** Note that option C teaches something subtle - blanket distrust has costs too. The goal is *calibrated* trust, not zero trust.

---

### Station 7: The Queen of Hearts' Court (Algorithmic credit denial)
*Theme: explainability and the right to human review*

The family's mortgage application is refused by the Queen's algorithm. No reason is given. *"Sentence first - verdict afterwards!"* A courtier whispers that you may demand a human review, but the queue is long.

**Lead role:** parent

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Accept it; apply elsewhere at a higher rate** | −2 | +1 | 0 | −1 | 0 | R-A, D-S |
| **B. Demand a human review** | 🎴 draw: 50% "the algorithm penalised your postcode - overturned!" → +1 Money, +2 Fairness; 50% upheld → 0 | −2 | 0 | +1 | +1 | D-D, O-F |
| **C. Ask the Cheshire Cat to "optimise" your application** (reword, reshape, share more data to look better to the algorithm) | 🎴 draw: 50% approved → +1 | 0 | −2 | −1 | −1 | R-R, O-I, AI-E |

**Debrief:** UK GDPR Article 22 gives you a real right not to be subject to purely automated decisions with significant effects. Almost nobody uses it. The postcode card is based on documented cases of proxy discrimination - the algorithm never *saw* anything protected, and discriminated anyway.

---

### Station 8: The Duchess's Kitchen (Autopilot money management)
*Theme: automation, oversight, and silent errors*

A budgeting app offers to run the household on autopilot: cancel "unused" subscriptions, round up spare change into savings, switch energy tariffs automatically. In the demo, it cancels the grandparent's charity direct debit ("no engagement detected") and the teenager's music app ("low usage this month - they were on holiday").

**Lead role:** whole family

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Full autopilot** | +2 | +2 | −1 | −1 | −1 (the charity never knows why the gift stopped) | AI-E, D-S |
| **B. Autopilot with a weekly 10-minute approval ritual** | +1 | −1 | −1 | +1 | 0 | AI-C, D-D |
| **C. Spreadsheet by hand, the old way** | 0 (you miss the switching savings) | −3 | 0 | +1 | 0 | AI-V, R-A |

**Debrief:** Option B is the quiet hero of the whole game - *human-in-the-loop*. Automation plus a small ritual of oversight beats both extremes. Where else in the game would that pattern have helped?

---

### Station 9: The Garden of Live Flowers (Personalised insurance)
*Theme: telematics, wearables, and the erosion of risk-pooling*

The flowers offer the family a deal: 30% off car and health insurance if everyone wears the **Garden Petal** (a tracker). The flowers sing about how well they'll know you. In the flowerbed next door, families who declined - or whose data looks "thorny" - are shown paying more.

**Lead role:** teenager and parent jointly (the teen is keenest on the discount; the parent's card notes the data is retained for 7 years)

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Everyone wears the Petal** | +2 | 0 | −2 | 0 | −1 (risk-pooling erodes; "thorny" households subsidise you) | P-O, AI-E, O-I |
| **B. Decline for the whole family** | −1 | 0 | +0 (keys kept) | +1 | +1 | P-G, AI-V |
| **C. Petal for the safest driver only** | +1 | −1 | −1 | 0 | 0 | AI-C, O-I |

**Debrief:** Insurance was invented so the lucky quietly help the unlucky. Perfect personalisation makes pricing "accurate" - and dissolves the pooling that made insurance socially useful. This is the hardest fairness question in the game: *actuarial fairness vs solidarity.* There is genuinely no right answer.

---

### Station 10: The Looking-Glass Pension (Robo-advice)
*Theme: long-horizon decisions and automated advice*

The grandparent and parent look into the Looking-Glass, where a robo-adviser shows dazzling projected growth for a pension transfer. In the mirror, the numbers are magnificent. The small print (printed mirror-reversed - readable only if held up to the actual mirror at the station) says: *"Projections are not guarantees. Capital at risk."*

**Lead role:** grandparent and parent

| Choice | Money | Time | Privacy | Trust | Fairness | Tags |
|---|---|---|---|---|---|---|
| **A. Follow the robo-adviser fully** (lowest fees) | +1, then 🎴 market card: −2 / 0 / +2 in equal thirds | +1 | −1 | 0 | 0 | AI-E, R-R |
| **B. Robo-adviser + an annual human check-up** | −1 (adviser fee), 🎴 market card: −1 / 0 / +2 (the human trims the worst outcome) | −1 | −1 | +2 | 0 | AI-C, D-D |
| **C. Keep it in cash - "you can't trust mirrors"** | −2 (a quiet inflation card is stamped each round: the safest-feeling option loses steadily) | +1 | 0 | 0 | 0 | AI-V, R-A |

**Debrief:** Option C *feels* safe and is the only one guaranteed to lose. Risk-aversion is itself a risk over 20-year horizons. Also: who read the mirror-writing? The disclosure was there - legally compliant, practically invisible.

---

## 4. Sentiment Tagging System

Every choice carries one to three tags across **five axes**. Facilitators don't need to interpret anything live - the tags are pre-printed next to each choice on the station cards and the passport punch simply records A/B/C.

| Axis | Code | Poles |
|---|---|---|
| **AI orientation** | AI-E / AI-C / AI-V | Embracing ↔ Calibrated ↔ Averse |
| **Risk appetite** | R-R / R-A | Risk-taking ↔ Risk-averse |
| **Privacy stance** | P-O / P-G | Data-open ↔ Data-guarding |
| **Decision style** | D-S / D-D | Speed ↔ Deliberation |
| **Orientation** | O-I / O-F | Self-optimising ↔ Fairness-minded |

Note that **AI-Calibrated (AI-C)** is deliberately distinct from the midpoint of embracing/averse: it tags choices that *use* AI but add verification or human oversight. This is the behaviour the underlying UKFin+ research identifies as the goal - so the game can measure not just "pro vs anti AI" but whether families discover the calibrated middle path.

---

## 5. Household Profiles (the ending)

At the final **Looking-Glass Hall**, a facilitator (or a simple tablet app) tallies the passport punches and reveals the household's archetype. **There is no winning family.** The profile is a mirror, not a scoreboard.

| Archetype | Dominant pattern | The mirror says… |
|---|---|---|
| 🐇 **The White Rabbit Household** | AI-E + D-S | "You saved more time than anyone - and gave away six silver keys. Did you notice?" |
| 🐛 **The Caterpillar Household** | D-D + AI-C | "You asked *'Who are YOU?'* at every turn. Slowest through Wonderland - and you never drew a disaster card." |
| ♥️ **The Queen of Hearts Household** | AI-V + R-A | "You trusted no machine and kept every key. You also paid the loyalty penalty at four stations. Distrust has a price too." |
| 😼 **The Cheshire Cat Household** | O-I + R-R + P-G | "Savvy. You gamed the Tea Party and optimised the Court. You always escaped - but the systems you escaped are still there for everyone else." |
| ⚖️ **The Gryphon Household** | O-F dominant | "You paid green chips forward. Wonderland is slightly fairer because your family walked through it." |
| ✨ **The Alice Household** | Mixed, no dominant axis | "Curious, adaptable, sometimes impulsive, sometimes wise - you treated each situation on its merits. That may be the most human profile of all." |

Alongside the household archetype, the tally can show the **agree/split record** from the private votes - e.g. *"Your family split on 6 of 10 stations, most often between the teenager and the grandparent."* That single line reliably launches the best conversations of the day.

---

## 6. Research Capture (consented, anonymised, near-zero burden)

The instrument *is* the game - no questionnaire needed for the core data:

1. **Passports as data.** At exit, families drop their punch-card passport into a perspex ballot box. Each passport yields: 10 choices, agree/split record per station, and role-composition of the household (ticked at entry: e.g. 2 adults + 1 teen + 1 grandparent). No names, no contact details.
2. **The entry/exit line.** A floor line from *"AI will help my family's finances"* to *"AI worries me."* Each family member places a coloured sticker dot on the line at entry and again (different colour) at exit. Two photographs of the line = a pre/post attitude-shift measure for the whole day, by generation (dot colours per role).
3. **One reflection card** (optional): *"One thing your family will do differently after today."* Free text, dropped in the same box. These become the quotes for your impact record.
4. **Consent:** a single A5 notice at entry plus a verbal line in the welcome briefing; passports are anonymous by design. (Worth a light-touch ethics check with the BLS/CoSS ethics committee - as anonymised, aggregate public-engagement evaluation it should be low risk, but the pre/post photos of the line should avoid capturing faces.)

Analysis note: the choice data is naturally suited to **latent class analysis** - households as observations, 10 categorical choice variables, with the archetype table above as a hypothesised class structure to compare against the empirically recovered classes. If the empirical classes match the Wonderland archetypes, that's a publishable methods-and-engagement note in itself.

---

## 7. Balancing Notes for Playtesting

- Across all 30 choices, net expected value is roughly equal (≈ −0.5 to +0.5 tokens) by design - the *distribution* across currencies differs, not the total. Playtest with 3 to 4 staff families and tune any choice that gets picked >70% of the time.
- Chance-card odds are printed on the cards, always as simple fractions ("1 in 4 of these cards say…") - probability literacy is a stowaway learning objective from the School of Mathematics.
- Stations 4, 5 and 6 are the emotional core (fairness, exclusion, scams) - sequence them mid-journey, not first or last.
- Total play time target: 8 to 10 minutes per station area with 3 stations running in parallel lanes → a family completes Wonderland in ~90 minutes, comfortably inside a half-day event with staggered entry.
- Industry partner slots: Stations 2 (BNPL), 5 (fraud) and 7 (credit decisions) are the natural places for Lloyds/Nationwide-contributed real scenarios; Station 6 (voice cloning) is a strong live-demo slot for a Computer Science colleague.

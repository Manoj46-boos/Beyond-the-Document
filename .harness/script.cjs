"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/lib/engine/script-data.ts
var script_data_exports = {};
__export(script_data_exports, {
  DESCRIPTION_BODY: () => DESCRIPTION_BODY,
  DESCRIPTION_HEAD: () => DESCRIPTION_HEAD,
  DESCRIPTION_TAIL: () => DESCRIPTION_TAIL,
  KEY_SOURCES_LINE: () => KEY_SOURCES_LINE,
  NEXT_VIDEO_DEFAULT: () => NEXT_VIDEO_DEFAULT,
  PINNED_COMMENT: () => PINNED_COMMENT,
  SCRIPT: () => SCRIPT,
  TAGS: () => TAGS,
  TITLE_OPTIONS: () => TITLE_OPTIONS,
  VIDEO_TITLE: () => VIDEO_TITLE
});
module.exports = __toCommonJS(script_data_exports);
var P = (type, sceneKey, props = {}) => ({
  type,
  sceneKey,
  ...props
});
var SCRIPT = [
  // ────────────────────────────────────────────────────────────────────────────
  // COLD OPEN — THE CONFIDENCE PARADOX  [0:00 – 1:05]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "cold",
    title: "The confidence paradox",
    beats: [
      {
        vo: "In 2026, BNY surveyed 501 ultra-high-net-worth individuals \u2014 every one of them with at least ten million dollars in investable assets.",
        pauseAfter: 550,
        scene: P("twinNumbers", "co-open", {
          phase: "intro",
          cornerNote: "BNY Wealth \xB7 Wealth in Motion 2026 \xB7 n = 501 \xB7 $10M+ investable assets"
        })
      },
      {
        vo: "Two numbers from that survey, put side by side, tell you almost everything about the state of wealth transfer at the top of the market.",
        pauseAfter: 550,
        scene: P("twinNumbers", "co-open", { phase: "beside" })
      },
      {
        vo: "Sixty-seven percent said they were highly confident their estate plan would meet its objectives.",
        pauseAfter: 500,
        voStyle: "reveal",
        dropOut: true,
        scene: P("twinNumbers", "co-open", { phase: "revealA" })
      },
      {
        vo: "Fifty-three percent admitted their plan was not complete.",
        pauseAfter: 550,
        voStyle: "reveal",
        dropOut: true,
        scene: P("twinNumbers", "co-open", { phase: "revealB" })
      },
      {
        vo: "Read that again. The majority of the wealthiest people in America are confident in plans they themselves describe as unfinished.",
        pauseAfter: 650,
        voStyle: "reveal",
        scene: P("twinNumbers", "co-open", { phase: "collide" })
      },
      {
        vo: "That is not a documentation problem. That is a perception problem \u2014 and perception problems are the expensive kind, because nobody bills you for them until it's too late.",
        pauseAfter: 650,
        scene: P("twinNumbers", "co-open", { phase: "verdict" })
      },
      {
        vo: "I'm going to show you exactly where these plans break \u2014 in three layers \u2014 what the trust structures actually do and, just as importantly, what they cost you. And at the end, I'll give you a five-layer scorecard you can run your own plan against in about ten minutes.",
        pauseAfter: 600,
        scene: P("host", "co-promise", {
          stage: "desk",
          gesture: "present",
          expression: "measured",
          entrance: "walk",
          kicker: "TODAY",
          headline: "Where the plans break \u2014",
          sub: "three gaps \xB7 the structures \xB7 what they cost \xB7 a five-layer scorecard"
        })
      },
      {
        vo: "One note before we start: nothing here is legal or tax advice. This is education. The execution belongs to a qualified estate attorney in your jurisdiction \u2014 and by the end, you'll know exactly what to ask them.",
        pauseAfter: 500,
        scene: P("host", "co-promise", {
          kicker: "EDUCATION, NOT ADVICE",
          headline: "One note before we start",
          sub: "the execution belongs to a qualified estate attorney in your jurisdiction"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT I — WHAT THE DATA ACTUALLY SAYS  [1:05 – 3:20]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "data",
    title: "What the data actually says",
    beats: [
      {
        vo: "Let's be precise about the evidence, because this topic is full of recycled statistics that fall apart under scrutiny \u2014 we'll deal with the biggest one later in this video.",
        pauseAfter: 550,
        scene: P("host", "da-lead", {
          stage: "shelf",
          gesture: "present",
          entrance: "walk",
          kicker: "ACT I \xB7 THE EVIDENCE",
          headline: "Precision first",
          sub: "every number on screen carries its source \u2014 and one famous statistic dies later"
        })
      },
      {
        vo: "BNY's report is called Wealth in Motion. Five hundred and one respondents, ten million plus in investable assets. Here's the anatomy of their planning, element by element:",
        pauseAfter: 550,
        scene: P("statCards", "da-card", {
          cards: [
            { big: "501", label: "UHNW respondents", tag: "BNY \xB7 Wealth in Motion 2026", tone: "gold" },
            { big: "$10M+", label: "minimum investable assets", tone: "neutral" }
          ],
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "Seventy-one percent have a healthcare directive. Sixty-nine percent have a will. Sixty-three percent have a durable financial power of attorney. Fifty percent have a revocable trust.",
        pauseAfter: 550,
        scene: P("barsCompare", "da-bars", {
          title: "The anatomy of an estate plan \xB7 % complete",
          bars: [
            { label: "healthcare directive", value: 71, tone: "gold" },
            { label: "will", value: 69, tone: "gold" },
            { label: "durable financial POA", value: 63, tone: "gold" },
            { label: "revocable trust", value: 50, tone: "neutral" },
            { label: "asset titling coordinated", value: 44, tone: "down" },
            { label: "irrevocable trust", value: 43, tone: "down" },
            { label: "business succession plan", value: 31, tone: "down" }
          ],
          yMax: 100,
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "Forty-four percent have actually coordinated their asset titling \u2014 meaning the assets are titled to match the documents. Forty-three percent have an irrevocable trust. And thirty-one percent \u2014 less than a third \u2014 have a business succession plan.",
        pauseAfter: 600,
        scene: P("barsCompare", "da-bars", {})
      },
      {
        vo: "Notice the shape of that curve. It descends. The cheap, simple documents are nearly universal. The expensive, complex, genuinely protective work \u2014 titling, irrevocable structures, succession \u2014 is where completion collapses.",
        pauseAfter: 600,
        scene: P("bigText", "da-curve", {
          lines: ["The cheap documents are universal.", "The protective work is where", "completion collapses."]
        })
      },
      {
        vo: "And here's the detail most coverage missed. BNY also surveyed trust and estate attorneys at the Heckerling Institute \u2014 the premier estate planning conference in the United States \u2014 about the top mistakes they see.",
        pauseAfter: 550,
        scene: P("quoteCard", "da-heck", {
          kicker: "THE DETAIL MOST COVERAGE MISSED",
          lines: ["BNY also surveyed the attorneys \u2014", "at the Heckerling Institute \u2014", "about the top mistakes they see."],
          icon: "asterisk",
          soft: true,
          source: "BNY survey of trust & estate attorneys \xB7 Heckerling Institute (2026)"
        })
      },
      {
        vo: "The number one answer, cited by thirty-nine percent: the families don't fully understand their own estate plans. Twenty-six percent cited asset titling errors. Nineteen percent cited outdated documents.",
        pauseAfter: 600,
        scene: P("barsCompare", "da-mistakes", {
          title: "The attorneys\u2019 verdict \xB7 top mistakes cited",
          bars: [
            { label: "families don\u2019t fully understand their own plans", value: 39, tone: "down" },
            { label: "asset titling errors", value: 26, tone: "down" },
            { label: "outdated documents", value: 19, tone: "down" }
          ],
          yMax: 100,
          source: "BNY / Heckerling attorney survey (2026)"
        })
      },
      {
        vo: "So the first finding is uncomfortable but clean: at this wealth level, an estate plan is rarely missing. It's uncomprehended, uncoordinated, and uncurrent.",
        pauseAfter: 650,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "da-3words", {
          lines: ["Uncomprehended.", "Uncoordinated.", "Uncurrent."]
        })
      },
      {
        vo: "Three different failures, and none of them are solved by paying a lawyer to draft one more document.",
        pauseAfter: 550,
        scene: P("host", "da-3words", {
          gesture: "shrug",
          kicker: "FINDING ONE",
          headline: "None of these are solved",
          sub: "by paying a lawyer to draft one more document"
        })
      },
      {
        vo: "There's a second dataset that sharpens this. Bernstein \u2014 the AllianceBernstein unit \u2014 interviewed 107 ultra-wealthy clients with an average net worth of two hundred million dollars for their 2026 Wealth Beyond Measure report. These are not merely rich families; this is family-office territory.",
        pauseAfter: 550,
        scene: P("statCards", "da-bernstein", {
          cards: [
            { big: "107", label: "ultra-wealthy clients interviewed", tag: "Bernstein \xB7 Wealth Beyond Measure 2026", tone: "gold" },
            { big: "$200M", label: "average net worth \u2014 family-office territory", tone: "neutral" }
          ],
          source: "Bernstein \u2014 Wealth Beyond Measure (2026)"
        })
      },
      {
        vo: "Among the business owners in that study: seventy-two percent could clearly articulate their estate plan. Only fifty-six percent could articulate their succession plan.",
        pauseAfter: 600,
        scene: P("splitNumbers", "da-split", {
          mode: "vs",
          cornerNote: "among business owners \xB7 Bernstein 2026",
          stats: [
            { big: "72%", label: "can articulate the estate plan \u2014 who inherits", tone: "gold" },
            { big: "56%", label: "can articulate the succession plan \u2014 who runs it", tone: "down" }
          ]
        })
      },
      {
        vo: "That sixteen-point gap is the entire thesis of this video in one statistic. Wealthy families are excellent at deciding who receives the assets. They are mediocre at deciding who runs things \u2014 the business, the trusts, the family itself.",
        pauseAfter: 550,
        scene: P("splitNumbers", "da-split", { mode: "vs-punch" })
      },
      {
        vo: "Distribution is solved. Continuity is not.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "da-thesis", {
          lines: ["Distribution is solved.", "Continuity is not."]
        })
      },
      {
        vo: "So why does the work stall? Three gaps. And the first one is the one nobody sends an invoice for.",
        pauseAfter: 700,
        scene: P("host", "da-three", {
          gesture: "count1",
          kicker: "THE ROADMAP",
          headline: "Three gaps \u2014 and the first one",
          sub: "is the one nobody sends an invoice for"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT II — GAP ONE: THE PEOPLE PROBLEM  [3:20 – 6:40]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "people",
    title: "Gap one \u2014 the people problem",
    beats: [
      {
        vo: "The most cited research on why wealth transfers fail comes from Roy Williams and Vic Preisser, who studied 3,250 wealthy families over twenty years, published in Preparing Heirs. Their attribution of failure:",
        pauseAfter: 550,
        scene: P("pieChart", "pe-donut", {
          title: "Why wealth transfers fail",
          donut: true,
          slices: [
            { label: "breakdown of communication & trust inside the family", value: 60, tone: "gold" },
            { label: "inadequately prepared heirs", value: 25, tone: "neutral" },
            { label: "legal, tax & technical failures", value: 15, tone: "sage" }
          ],
          source: "Williams & Preisser \xB7 Preparing Heirs (2003) \xB7 3,250 families, 20 years"
        })
      },
      {
        vo: "Sixty percent: breakdown of communication and trust inside the family. Twenty-five percent: inadequately prepared heirs. Fifteen percent: legal, tax, and technical failures \u2014 the stuff estate planning conferences actually talk about.",
        pauseAfter: 550,
        scene: P("pieChart", "pe-donut", {})
      },
      {
        vo: "Now \u2014 both sides, as always on this channel. That study is one body of practitioner research, not a peer-reviewed census. Treat the exact percentages as directional, not gospel. But the direction is corroborated by the live 2026 data, and this is where it gets interesting.",
        pauseAfter: 550,
        scene: P("quoteCard", "pe-caveat", {
          kicker: "BOTH SIDES, AS ALWAYS",
          lines: ["One body of practitioner research \u2014", "not a peer-reviewed census.", "Directional. But corroborated by the 2026 data."],
          icon: "shield",
          soft: true
        })
      },
      {
        vo: "BNY found that only twenty percent of respondents said their heirs are very prepared to manage inherited wealth. Forty-two percent openly fear their heirs lack financial literacy. Forty-five percent say their heirs have limited experience handling significant money.",
        pauseAfter: 600,
        scene: P("barsCompare", "pe-heirs", {
          title: "The readiness gap \xB7 BNY 2026",
          bars: [
            { label: "heirs are \u201Cvery prepared\u201D to manage inherited wealth", value: 20, tone: "down" },
            { label: "fear their heirs lack financial literacy", value: 42, tone: "down" },
            { label: "heirs have limited experience with significant money", value: 45, tone: "down" }
          ],
          yMax: 100,
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "And what do families do with that fear? They delay. BNY's data shows respondents intend to transfer meaningful wealth during their lifetimes \u2014 yet fifty-five percent of total wealth is still expected to move only after the owner dies.",
        pauseAfter: 550,
        scene: P("dotGrid", "pe-delay", {
          total: 100,
          highlight: 55,
          caption: "of total wealth moves only after the owner dies",
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "The plan says \u201Cengage the next generation.\u201D The behavior says \u201Cpostpone until I\u2019m not here to see it.\u201D",
        pauseAfter: 700,
        voStyle: "reveal",
        scene: P("bigText", "pe-plan", {
          lines: ["The plan says: engage.", "The behavior says: postpone."]
        })
      },
      {
        vo: "Now, the statistic you\u2019ve heard \u2014 \u201Cseventy percent of family wealth is gone by the second generation, ninety by the third.\u201D Shirtsleeves to shirtsleeves.",
        pauseAfter: 550,
        scene: P("host", "pe-myth1", {
          gesture: "present",
          kicker: "THE STATISTIC YOU\u2019VE HEARD",
          headline: "\u201C70% gone by generation two.\u201D",
          sub: "shirtsleeves to shirtsleeves \u2014 now hold that thought"
        })
      },
      {
        vo: "I need to be straight with you: the CFA Institute has examined this, and family wealth researcher Jim Grubman traced it back to a single, methodologically flawed study from 1987. There is no robust evidence for a seventy-percent failure rule. None.",
        pauseAfter: 650,
        voStyle: "reveal",
        dropOut: true,
        scene: P("stampCard", "pe-myth2", {
          stamp: "NO EVIDENCE",
          tone: "down",
          sub: "the 70% rule traces to a single, methodologically flawed study",
          dataChip: { big: "1987", label: "one flawed study \u2014 CFA Institute \xB7 Jim Grubman" }
        })
      },
      {
        vo: "But here\u2019s the twist that makes the myth dangerous rather than merely wrong \u2014 and Grubman makes this point himself: when parents believe wealth inevitably destroys heirs, they shield their children from financial decisions entirely.",
        pauseAfter: 550,
        scene: P("quoteCard", "pe-twist", {
          kicker: "WHY THE MYTH IS DANGEROUS, NOT JUST WRONG",
          lines: ["Parents who believe the myth", "shield their children from", "financial decisions entirely."],
          icon: "asterisk"
        })
      },
      {
        vo: "The children arrive at the inheritance with zero practice. And the prophecy fulfills itself. The false statistic causes the failure it predicts.",
        pauseAfter: 700,
        voStyle: "quote",
        voice: "en-GB-SoniaMultilingualNeural",
        dropOut: true,
        scene: P("quoteCard", "pe-prophecy", {
          kicker: "JIM GRUBMAN \xB7 VIA CFA INSTITUTE",
          lines: ["\u201CIt then becomes", "a self-fulfilling prophecy.\u201D"],
          icon: "quote",
          soft: true
        })
      },
      {
        vo: "So what do the confident families do instead? Back to Bernstein's two-hundred-million-dollar cohort. They split respondents by confidence in their estate planning, and the difference was stark:",
        pauseAfter: 550,
        scene: P("host", "pe-instead", {
          gesture: "present",
          kicker: "WHAT THE CONFIDENT FAMILIES DO",
          headline: "The confidence split",
          sub: "Bernstein \xB7 $200M average cohort \xB7 split by estate-planning confidence"
        })
      },
      {
        vo: "Ninety-three percent of high-confidence families have a concrete plan to prepare the rising generation for leadership. Among low-confidence families: sixty-one percent.",
        pauseAfter: 600,
        scene: P("barsCompare", "pe-confidence", {
          title: "A concrete plan to prepare the rising generation",
          bars: [
            { label: "high-confidence families", value: 93, tone: "gold" },
            { label: "low-confidence families", value: 61, tone: "neutral" }
          ],
          yMax: 100,
          source: "Bernstein \u2014 Wealth Beyond Measure (2026)"
        })
      },
      {
        vo: "And the preparation isn't a lecture. The most common methods: formal education \u2014 thirty-seven percent \u2014 and sharing family history and lessons learned, thirty-five percent. The families that treat wealth as an apprenticeship, not a surprise, are the ones that sleep well.",
        pauseAfter: 600,
        scene: P("statCards", "pe-methods", {
          cards: [
            { big: "37%", label: "formal education", tone: "gold" },
            { big: "35%", label: "shared family history & lessons learned", tone: "neutral" }
          ],
          source: "Bernstein \u2014 Wealth Beyond Measure (2026)"
        })
      },
      {
        vo: "Let me make this concrete. If your children's first exposure to the family balance sheet is a reading of the will, the plan is unfinished \u2014 regardless of how many trusts exist.",
        pauseAfter: 650,
        voStyle: "calm",
        scene: P("host", "pe-concrete", {
          stage: "desk",
          gesture: "leanIn",
          expression: "serious",
          kicker: "THE TEST",
          headline: "If the first exposure to the balance sheet",
          sub: "is a reading of the will \u2014 the plan is unfinished, whatever the binder says"
        })
      },
      {
        vo: "The document transfers assets. Only the process transfers judgment. Gap two is where judgment gets institutionalized.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "pe-close", {
          lines: ["Documents transfer assets.", "Only process transfers judgment."]
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT III — GAP TWO: NO OPERATING SYSTEM  [6:40 – 8:50]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "system",
    title: "Gap two \u2014 no operating system",
    beats: [
      {
        vo: "Here is a finding from Bernstein that I think is the most underrated number in the entire report.",
        pauseAfter: 500,
        scene: P("host", "sy-lead", {
          stage: "shelf",
          entrance: "walk",
          gesture: "present",
          kicker: "GAP TWO \xB7 GOVERNANCE",
          headline: "The most underrated number",
          sub: "in the entire report"
        })
      },
      {
        vo: "Ninety-six percent of these families convene in some form \u2014 dinners, holidays, a family text thread. But only thirty-five percent convene in a structured way: a formal meeting, a retreat, a family council. And only about ten percent do it monthly or quarterly.",
        pauseAfter: 600,
        scene: P("splitNumbers", "sy-talk", {
          mode: "vs",
          cornerNote: "~10% convene monthly or quarterly \xB7 Bernstein (Jul 2026)",
          stats: [
            { big: "96%", label: "convene in some form \u2014 dinners, holidays, a text thread", tone: "gold" },
            { big: "35%", label: "convene in a structured way \u2014 council, retreat, formal meeting", tone: "down" }
          ]
        })
      },
      {
        vo: "Nearly every family communicates. Roughly a third governs. That gap \u2014 between talking and governing \u2014 is where estates quietly go unfinished, because governance is the mechanism that converts your intentions into decisions after you\u2019re gone.",
        pauseAfter: 650,
        voStyle: "reveal",
        scene: P("bigText", "sy-gap", {
          lines: ["96% talk.", "35% govern.", "The gap is where plans quietly go unfinished."]
        })
      },
      {
        vo: "What does the finished version look like? Two documents most families have never heard of, sitting above the will and the trusts:",
        pauseAfter: 550,
        scene: P("host", "sy-above", {
          gesture: "present",
          kicker: "THE FINISHED VERSION",
          headline: "Two documents most families",
          sub: "have never heard of \u2014 sitting above the will and the trusts"
        })
      },
      {
        vo: "One: a family constitution. Not a legal instrument \u2014 a moral one. It records why the wealth exists, the family\u2019s history, its values, and the rights and responsibilities of members. It answers the question every heir eventually asks: what is this money for?",
        pauseAfter: 550,
        scene: P("stackDiagram", "sy-stack", {
          tier: 0,
          source: "practitioner standard \xB7 family governance literature"
        })
      },
      {
        vo: "Two: a governance charter. The operational layer. Who sits on the family council. How trustees are selected and replaced. How the investment committee functions. How disputes get resolved \u2014 mediation before litigation. Who votes, on what, and when.",
        pauseAfter: 600,
        scene: P("stackDiagram", "sy-stack", { tier: 1 })
      },
      {
        vo: "And this is where next-generation preparation stops being a slogan. The strongest families run what practitioners call a \u201Cfamily bank\u201D: heirs pitch real investment or business proposals to a board of family members and advisors. Approved projects get funded \u2014 as loans, with accountability.",
        pauseAfter: 550,
        scene: P("host", "sy-bank", {
          stage: "desk",
          gesture: "present",
          kicker: "THE FAMILY BANK",
          headline: "Heirs pitch real proposals",
          sub: "a board of family + advisors \xB7 funded as loans \xB7 with accountability"
        })
      },
      {
        vo: "The heir learns capital allocation with real consequences at a scale that can't sink the family. That is the opposite of the self-fulfilling prophecy we just discussed.",
        pauseAfter: 550,
        scene: P("host", "sy-bank", {
          kicker: "THE ANTI-PROPHECY",
          headline: "Capital allocation, practiced",
          sub: "real consequences at a scale that can\u2019t sink the family"
        })
      },
      {
        vo: "Note what Bernstein\u2019s data says about why families feel confident. The top drivers weren\u2019t document features. They were: alignment with family goals, ongoing monitoring, and advisor oversight. Process. Not paperwork.",
        pauseAfter: 600,
        scene: P("barsCompare", "sy-drivers", {
          title: "What actually drives confidence",
          bars: [
            { label: "alignment with family goals", value: 37, tone: "gold" },
            { label: "ongoing monitoring", value: 29, tone: "gold" },
            { label: "advisor oversight", value: 27, tone: "gold" }
          ],
          yMax: 100,
          source: "Bernstein (Jul 2026 companion analysis)"
        })
      },
      {
        vo: "Now. I can hear the objection from the technically minded viewers: \u201CThis is soft. Show me the structures.\u201D Fair.",
        pauseAfter: 500,
        scene: P("host", "sy-objection", {
          gesture: "shrug",
          kicker: "THE OBJECTION",
          headline: "\u201CThis is soft.",
          sub: "show me the structures.\u201D \u2014 fair."
        })
      },
      {
        vo: "Gap three is the engineering \u2014 and this is where I'll show you both sides of every tool, because every one of them has a cost that the sales brochures skip.",
        pauseAfter: 700,
        scene: P("host", "sy-objection", {
          kicker: "GAP THREE \xB7 THE ENGINEERING",
          headline: "Both sides of every tool \u2014",
          sub: "including the cost the sales brochures skip"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT IV — GAP THREE: THE TECHNICAL ARCHITECTURE (AND ITS PRICE)  [8:50 – 13:30]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "tech",
    title: "Gap three \u2014 the technical architecture",
    beats: [
      {
        vo: "First, the ground rules changed. The One Big Beautiful Bill Act, signed July 4th, 2025, set the federal estate, gift, and generation-skipping transfer exemption at fifteen million dollars per person \u2014 thirty million per married couple \u2014 starting in 2026, indexed for inflation from 2027, with no sunset.",
        pauseAfter: 600,
        scene: P("statCards", "te-obbba", {
          cards: [
            { big: "$15M", label: "federal exemption \xB7 per person, 2026", tag: "OBBBA \xB7 signed Jul 4, 2025", tone: "gold" },
            { big: "$30M", label: "per married couple \xB7 indexed from 2027 \xB7 no sunset", tone: "neutral" }
          ],
          source: "OBBBA (July 4, 2025) \xB7 IRS 2026 figures"
        })
      },
      {
        vo: "The top federal rate remains forty percent above the exemption. The annual gift exclusion is nineteen thousand dollars per recipient in 2026.",
        pauseAfter: 600,
        scene: P("statCards", "te-obbba", {
          cards: [
            { big: "40%", label: "top federal rate \u2014 above the exemption", tone: "down" },
            { big: "$19K", label: "annual gift exclusion \xB7 per recipient, 2026", tone: "neutral" }
          ],
          source: "OBBBA (July 4, 2025) \xB7 IRS 2026 figures"
        })
      },
      {
        vo: "Two consequences follow, and they pull in opposite directions.",
        pauseAfter: 600,
        scene: P("host", "te-two", {
          gesture: "count1",
          kicker: "POST-2025 PLANNING",
          headline: "Two consequences,",
          sub: "and they pull in opposite directions"
        })
      },
      {
        vo: "Consequence one: for families under thirty million, federal estate tax pressure has genuinely eased. Bernstein observed estate planning activity rising after the law \u2014 twenty percent of respondents reviewed their plan because of it \u2014 but the strategic center of gravity has shifted from transfer taxes to income taxes. Specifically: basis.",
        pauseAfter: 600,
        scene: P("host", "te-consequence1", {
          kicker: "CONSEQUENCE ONE",
          headline: "The center of gravity moves:",
          sub: "transfer taxes \u2192 income taxes. Specifically: basis."
        })
      },
      {
        vo: "Under Section 1014 of the tax code, assets held until death receive a step-up in cost basis to fair market value. The capital gain that accrued over your lifetime is, for income tax purposes, erased.",
        pauseAfter: 600,
        scene: P("statCards", "te-1014", {
          cards: [
            { big: "\xA71014", label: "step-up in basis at death \u2014 the lifetime gain is erased for income tax", tone: "gold" }
          ],
          source: "IRC \xA71014"
        })
      },
      {
        vo: "Which creates the central trade-off of post-2025 planning: Gift an appreciated asset into an irrevocable trust today, and you remove future appreciation from your estate \u2014 but the heirs generally inherit your original cost basis.",
        pauseAfter: 600,
        scene: P("balanceScale", "te-scale", {
          side: "left",
          headline: "Gift now",
          sub: "freeze the value \xB7 remove growth from the estate \xB7 heirs keep your low basis"
        })
      },
      {
        vo: "Hold a low-basis asset until death, and the gain disappears. For a family with, say, decades-old concentrated stock, gifting the wrong asset into the wrong trust can trade a tax they no longer owe for a tax their children will absolutely owe.",
        pauseAfter: 550,
        scene: P("balanceScale", "te-scale", {
          side: "right",
          headline: "Hold until death",
          sub: "keep the step-up \xB7 the gain is erased \xB7 but you stay in the taxable estate"
        })
      },
      {
        vo: "That is what an unfinished technical plan looks like in 2026: structures built for the pre-2025 war.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "te-war", {
          lines: ["Structures built for the pre-2025 war \u2014", "that is an unfinished technical plan."]
        })
      },
      {
        vo: "Consequence two: \u201Cpermanent\u201D in tax law means \u201Cuntil Congress says otherwise.\u201D Proposals to cut the exemption back to three-and-a-half million with rates up to sixty-five percent are live in the Senate.",
        pauseAfter: 550,
        scene: P("statCards", "te-rollback", {
          cards: [
            { big: "$3.5M", label: "proposed rollback exemption \u2014 live in the Senate", tone: "down" },
            { big: "65%", label: "proposed top rate \u2014 up from 40%", tone: "down" }
          ],
          source: "For the 99.5% Act / Sanders proposals \u2014 proposed, not law"
        })
      },
      {
        vo: "I\u2019m not predicting they pass \u2014 the probability is genuinely uncertain. But a plan that only works under today\u2019s law is not a finished plan. It\u2019s a bet.",
        pauseAfter: 650,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "te-bet", {
          lines: ["A plan that only works under today\u2019s law", "is not a finished plan.", "It is a bet."]
        })
      },
      {
        vo: "And the federal exemption is not the only tax. Twelve states and DC levy their own estate taxes. Oregon\u2019s exemption is one million dollars. Massachusetts: two million. New York applies a cliff \u2014 exceed the exemption by five percent and the entire estate is taxed, not just the excess.",
        pauseAfter: 600,
        scene: P("stateMap", "te-map", {
          states: [
            { code: "OR", label: "OR \xB7 $1M exemption", tone: "down" },
            { code: "MA", label: "MA \xB7 $2M", tone: "down" },
            { code: "NY", label: "NY \xB7 5% cliff \u2014 the entire estate is taxed", tone: "down" },
            { code: "WA", label: "WA \xB7 own estate tax", tone: "down" }
          ],
          caption: "12 states + DC levy their own estate tax",
          source: "Tax Foundation \xB7 Estate and Inheritance Taxes by State (2026)"
        })
      },
      {
        vo: "A thirty-million-dollar family in Manhattan has a very different problem than the same family in Miami. If your plan doesn\u2019t name your state\u2019s regime, it\u2019s unfinished.",
        pauseAfter: 600,
        scene: P("host", "te-regime", {
          kicker: "STATE LAW DOES NOT FOLLOW FEDERAL LAW",
          headline: "Manhattan \u2260 Miami",
          sub: "if the plan doesn\u2019t name your state\u2019s regime, it\u2019s unfinished"
        })
      },
      {
        vo: "Now the toolkit \u2014 three structures, each with its real price.",
        pauseAfter: 550,
        scene: P("host", "te-toolkit", {
          stage: "shelf",
          entrance: "walk",
          gesture: "count1",
          kicker: "THE TOOLKIT",
          headline: "Three structures,",
          sub: "each with its real price"
        })
      },
      {
        vo: "The SLAT \u2014 Spousal Lifetime Access Trust. One spouse gifts assets into an irrevocable trust for the benefit of the other spouse and descendants. You use the lifetime exemption, freeze the value, remove future growth from the estate \u2014 and the beneficiary spouse keeps indirect access. It\u2019s the workhorse of married UHNW planning.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", {
          col: 0,
          what: "One spouse gifts into an irrevocable trust; the beneficiary spouse keeps indirect access. The workhorse of married UHNW planning."
        })
      },
      {
        vo: "The price, and there are three. First: no step-up in basis on the gifted assets \u2014 the trade-off we just covered. Second: divorce or the premature death of the beneficiary spouse can sever your access to the money entirely. You have made an irrevocable gift to a trust built around a marriage. Marriages end; mortality is certain.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", { col: 0, price: true })
      },
      {
        vo: "Third: if both spouses create mirror-image SLATs for each other, the IRS can invoke the reciprocal trust doctrine \u2014 a 1969 Supreme Court case, Estate of Grace \u2014 and uncross the trusts, pulling both back into the estates. Competent drafting differentiates trustees, terms, and funding dates. But if your two SLATs were signed on the same day with identical terms, ask your attorney about that this week.",
        pauseAfter: 600,
        scene: P("quoteCard", "te-grace", {
          kicker: "RECIPROCAL TRUST DOCTRINE",
          lines: ["Mirror-image SLATs can be uncrossed \u2014", "both pulled back into the estates.", "Drafting must differentiate trustees, terms, funding."],
          icon: "quote",
          source: "United States v. Estate of Grace, 395 U.S. 316 (1969)"
        })
      },
      {
        vo: "The GRAT \u2014 Grantor Retained Annuity Trust. You transfer an asset, take back annuity payments for a fixed term, and whatever grows above an IRS-assumed interest rate passes to your heirs gift-tax-free. It\u2019s a bet on outperformance, and the hurdle is the Section 7520 rate \u2014 which, as of November 2026, sits at six point two percent.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", {
          col: 1,
          what: "Transfer an asset, take back annuity payments; growth above the \xA77520 rate passes gift-tax-free.",
          chip: { big: "6.2%", label: "\xA77520 hurdle \xB7 November 2026" }
        })
      },
      {
        vo: "The price. If the asset doesn\u2019t beat the hurdle, the GRAT returns everything to you and you\u2019ve paid setup costs for nothing \u2014 a failed GRAT is a zero, not a catastrophe, which is the honest upside. But if you die during the term, the assets snap back into your taxable estate and the strategy is defeated. And the remainder that passes to heirs carries no step-up.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", { col: 1, price: true })
      },
      {
        vo: "In a six-percent-rate environment, a GRAT on an index fund is a weak bet; a GRAT on a pre-IPO position or a rapidly appreciating private business is where the math can work. Practitioners also debate whether GRATs are being overused at all \u2014 the National Association of Estate Planners has published exactly that challenge. Structure follows the asset, not the fashion.",
        pauseAfter: 600,
        scene: P("host", "te-gratnote", {
          kicker: "THE HONEST READ",
          headline: "Structure follows the asset,",
          sub: "not the fashion \u2014 NAEPC has published exactly that challenge"
        })
      },
      {
        vo: "The DAPT \u2014 Domestic Asset Protection Trust. An irrevocable trust in a state like Alaska, Nevada, South Dakota, or Wyoming that lets you be a discretionary beneficiary while shielding assets from future creditors. For physicians, executives, and business owners with liability exposure, it\u2019s genuinely useful \u2014 proactively, before any claim exists.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", {
          col: 2,
          what: "An irrevocable trust (AK \xB7 NV \xB7 SD \xB7 WY) where you stay a discretionary beneficiary, shielded from future creditors \u2014 proactively."
        })
      },
      {
        vo: "The price: a DAPT is only as strong as the court that respects it. In In re Huber, a 2013 case, a Washington bankruptcy court applied Washington law, disregarded the debtor\u2019s Alaska trust, and voided the transfers. A DAPT is a deterrent and a negotiating position \u2014 not a force field.",
        pauseAfter: 600,
        scene: P("trioColumns", "te-tools", { col: 2, price: true })
      },
      {
        vo: "And transfers made after a claim arises can be attacked as fraudulent conveyances. If someone sells you a DAPT as bulletproof, they\u2019re selling, not advising.",
        pauseAfter: 550,
        scene: P("host", "te-daptprice", {
          gesture: "shrug",
          kicker: "THE HONEST READ",
          headline: "Not a force field \u2014",
          sub: "a deterrent and a negotiating position"
        })
      },
      {
        vo: "Notice the pattern across all three tools: every structure buys protection with a trade-off \u2014 basis, access, mortality, or jurisdictional risk.",
        pauseAfter: 550,
        scene: P("trioColumns", "te-tools", { summary: true })
      },
      {
        vo: "The unfinished plan collects structures. The finished plan prices them. And none of this is do-it-yourself \u2014 this is precisely the territory where a qualified estate attorney earns their fee, several times over.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "te-price", {
          lines: ["The unfinished plan collects structures.", "The finished plan prices them."]
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT V — THE REVIEW RHYTHM  [13:30 – 14:20]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "rhythm",
    title: "The review rhythm",
    beats: [
      {
        vo: "Quick, because the data answers it cleanly. How often should a plan be reviewed?",
        pauseAfter: 500,
        scene: P("host", "re-lead", {
          stage: "shelf",
          entrance: "walk",
          gesture: "present",
          kicker: "ACT V \xB7 MAINTENANCE",
          headline: "How often is \u201Cdone\u201D?"
        })
      },
      {
        vo: "BNY: more than half of respondents had not reviewed their plan with an advisor in the past year; about a quarter hadn\u2019t updated it in three years or more.",
        pauseAfter: 550,
        scene: P("barsCompare", "re-bny", {
          title: "The review gap \xB7 BNY 2026",
          bars: [
            { label: "had NOT reviewed with an advisor in the past year", value: 52, big: ">50%", tone: "down" },
            { label: "hadn\u2019t updated the plan in 3+ years", value: 24, big: "~25%", tone: "down" }
          ],
          yMax: 100,
          source: "BNY Wealth \u2014 Wealth in Motion (2026)"
        })
      },
      {
        vo: "Bernstein\u2019s more confident cohort: fifty-three percent reviewed within the past year, nearly ninety percent within five. And the most common trigger for review wasn\u2019t death, divorce, or a tax change \u2014 it was simply the routine planning cycle. Forty-one percent. A calendar entry.",
        pauseAfter: 600,
        scene: P("barsCompare", "re-bernstein", {
          title: "The confident cohort\u2019s rhythm \xB7 Bernstein",
          bars: [
            { label: "reviewed within the past year", value: 53, tone: "gold" },
            { label: "reviewed within five years", value: 90, tone: "gold" },
            { label: "the #1 review trigger: the routine planning cycle", value: 41, tag: "A CALENDAR ENTRY", tone: "neutral" }
          ],
          yMax: 100,
          source: "Bernstein (Jul 2026)"
        })
      },
      {
        vo: "The professional standard that emerges: review annually with your advisory team, and immediately on any trigger event \u2014 a birth, death, marriage, divorce, sale of a business, a move between states, or a change in tax law.",
        pauseAfter: 550,
        scene: P("host", "re-standard", {
          kicker: "THE PROFESSIONAL STANDARD",
          headline: "Annually \u2014 and on every trigger event",
          sub: "birth \xB7 death \xB7 marriage \xB7 divorce \xB7 a sale \xB7 a move \xB7 a law change"
        })
      },
      {
        vo: "A plan is not a monument. It\u2019s software. It ships updates.",
        pauseAfter: 700,
        voStyle: "reveal",
        dropOut: true,
        scene: P("stampCard", "re-software", {
          stamp: "IT SHIPS UPDATES",
          tone: "gold",
          sub: "a plan is not a monument \u2014 it is software"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // ACT VI — THE SCORECARD (SAVE THIS SEGMENT)  [14:20 – 16:10]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "score",
    title: "The five-layer scorecard",
    beats: [
      {
        vo: "So here is the five-layer test. This is the save-worthy part of the video \u2014 run your own plan against it, or better, run it with your attorney. A plan is finished when all five layers are true:",
        pauseAfter: 600,
        scene: P("scorecard", "sc-five", { focus: -1 })
      },
      {
        vo: "Layer one \u2014 Documents. Will, powers of attorney, healthcare directives, and the right trusts \u2014 current, signed, and funded. Remember: forty-four percent titling completion in the BNY data. An unfunded trust is an empty container.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 0 })
      },
      {
        vo: "Layer two \u2014 People. Every heir who will receive significant assets has had real, staged exposure to financial decisions before the transfer. Not a surprise. An apprenticeship.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 1 })
      },
      {
        vo: "Layer three \u2014 Governance. Someone can name who decides what after you\u2019re gone: trustees, successors, the family council if you have one, and a dispute mechanism that isn\u2019t \u201Clitigate.\u201D",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 2 })
      },
      {
        vo: "Layer four \u2014 Tax architecture. Every structure is priced against its trade-off: basis step-up versus estate inclusion, your state\u2019s estate tax, flexibility provisions \u2014 powers of appointment, decanting authority \u2014 so the plan can adapt when the law changes. Because it will.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 3 })
      },
      {
        vo: "Layer five \u2014 Rhythm. A review happened in the last twelve months, and the next one is already on the calendar.",
        pauseAfter: 550,
        scene: P("scorecard", "sc-five", { focus: 4 })
      },
      {
        vo: "If you scored five for five, you are statistically rare \u2014 and you should verify that with counsel rather than take a YouTube video\u2019s word for it, including this one.",
        pauseAfter: 550,
        scene: P("host", "sc-fivefive", {
          kicker: "AFTER THE SCORECARD",
          headline: "Five for five? Verify it \u2014",
          sub: "with counsel, not with a YouTube video. Including this one."
        })
      },
      {
        vo: "If you scored three or four, you now know the name of your gap, which means it\u2019s a solvable problem. And if the honest score is lower \u2014 you\u2019re not behind. You\u2019re in the majority of BNY\u2019s five hundred and one. The difference between you and them, as of the next ten minutes, is that you know.",
        pauseAfter: 700,
        scene: P("host", "sc-know", {
          gesture: "warm",
          kicker: "THE POINT",
          headline: "Now you know the name of your gap.",
          sub: "a named gap is a solvable problem"
        })
      }
    ]
  },
  // ────────────────────────────────────────────────────────────────────────────
  // CLOSE + CTA  [16:10 – 17:00]
  // ────────────────────────────────────────────────────────────────────────────
  {
    id: "close",
    title: "Kept by removing ambiguity",
    beats: [
      {
        vo: "Let\u2019s return to where we started. Sixty-seven percent confident; fifty-three percent unfinished.",
        pauseAfter: 550,
        scene: P("twinNumbers", "cl-reprise", { phase: "reprise" })
      },
      {
        vo: "The gap between those numbers is not closed by another document. It\u2019s closed by preparing people, installing governance, pricing your structures honestly, and reviewing on a rhythm.",
        pauseAfter: 550,
        scene: P("host", "cl-bridge", {
          gesture: "present",
          kicker: "THE CLOSING ARGUMENT",
          headline: "Not closed by another document \u2014",
          sub: "people \xB7 governance \xB7 priced structures \xB7 rhythm"
        })
      },
      {
        vo: "Wealth is created by taking risk. It is kept by removing ambiguity.",
        pauseAfter: 800,
        voStyle: "reveal",
        dropOut: true,
        scene: P("bigText", "cl-kept", {
          lines: ["Wealth is created by taking risk.", "It is kept by removing ambiguity."]
        })
      },
      {
        vo: "Three things before you go.",
        pauseAfter: 500,
        scene: P("takeaways", "cl-three", { focus: -1 })
      },
      {
        vo: "One \u2014 save this video and run the five-layer scorecard with your estate attorney. Everything discussed here is educational; your facts, your state, and your family are unique, and the execution requires qualified legal counsel.",
        pauseAfter: 550,
        scene: P("takeaways", "cl-three", {
          focus: 0,
          title: "Run the scorecard with your attorney",
          points: ["save this video", "your facts, your state, your family are unique", "the execution requires qualified legal counsel"]
        })
      },
      {
        vo: "Two \u2014 in the comments, tell me which layer your family is weakest on: documents, people, governance, tax architecture, or rhythm. I read them, and the patterns in your answers shape what I research next.",
        pauseAfter: 550,
        scene: P("commentPrompt", "cl-ask", {
          question: "Which layer is your family weakest on?",
          sub: "documents \xB7 people \xB7 governance \xB7 tax architecture \xB7 rhythm"
        })
      },
      {
        vo: "Three \u2014 if you know a family with a beautiful binder and no operating system, send them this video. It\u2019s a more useful gift than most things money buys.",
        pauseAfter: 550,
        scene: P("takeaways", "cl-three", {
          focus: 2,
          title: "Send it to the family with the binder",
          points: ["a beautiful binder and no operating system", "a more useful gift than most things money buys"]
        })
      },
      {
        vo: "And if this is the level of research you want applied to the money questions that actually matter at the top of the market \u2014 sourced, both sides, no hype \u2014 subscribe. That\u2019s the standard every video on this channel is held to.",
        pauseAfter: 500,
        scene: P("host", "cl-sub", {
          stage: "desk",
          gesture: "close",
          expression: "warm",
          kicker: "THE STANDARD",
          headline: "Sourced. Both sides. No hype.",
          sub: "that is the standard every video on this channel is held to"
        })
      },
      {
        vo: "Every source is linked in the description \u2014 including the full BNY and Bernstein reports, the CFA Institute analysis, and every case cited.",
        pauseAfter: 400,
        scene: P("endScreen", "cl-end", {})
      }
    ]
  }
];
var VIDEO_TITLE = "Why Half of Ultra-Wealthy Families Have an Unfinished Estate Plan (BNY Data)";
var TITLE_OPTIONS = [
  VIDEO_TITLE,
  "The $200M Question: Why Wealthy Estate Plans Are Never \u201CDone\u201D",
  "Your Estate Plan Is Probably Unfinished. The Data Says So."
];
var DESCRIPTION_HEAD = "67% of ultra-wealthy families are confident in their estate plans. 53% admit the plan is not complete. Both numbers come from the same 2026 BNY survey of 501 households with $10M+ \u2014 and the gap between them is the whole story of how eight-figure wealth transfers (or stalls) at the top of the market.";
var DESCRIPTION_BODY = `00:00 \u2014 The confidence paradox (67% vs 53%)
The three gaps, layer by layer:
\u2014 Gap 1 \xB7 The people problem (behavioral): why 60% of transfer failures are communication and trust, and why the famous "70% by generation two" rule has no evidence
\u2014 Gap 2 \xB7 No operating system (governance): 96% of families talk, 35% govern \u2014 the family constitution, the governance charter, and the family bank
\u2014 Gap 3 \xB7 The technical architecture: the SLAT, the GRAT and the DAPT \u2014 what each one does and what each one costs you (basis, access, mortality, jurisdiction)
The review rhythm: why a plan is software, not a monument
The five-layer scorecard \u2014 run your own plan against it in ten minutes

Every statistic is attributed on screen. Both sides of every contested claim are shown, including the debunked ones.`;
var DESCRIPTION_TAIL = `This video is for educational purposes only and is not legal, tax, or investment advice. Consult a qualified estate planning attorney and tax advisor regarding your specific circumstances. Figures reflect law and data as of November 2026.

#estateplanning #wealthmanagement #familyoffice #trusts #uhnw`;
var KEY_SOURCES_LINE = "BNY Wealth \xB7 Wealth in Motion (2026) \xB7 Bernstein \xB7 Wealth Beyond Measure (2026) \xB7 CFA Institute (2025) \xB7 Williams & Preisser \xB7 Preparing Heirs (2003) \xB7 Tax Foundation (2026) \xB7 IRS \xA77520 \xB7 United States v. Estate of Grace (1969) \xB7 In re Huber (2013)";
var TAGS = [
  "estate planning",
  "wealth transfer",
  "family office",
  "trusts explained",
  "SLAT",
  "GRAT",
  "DAPT",
  "BNY wealth in motion",
  "bernstein wealth beyond measure",
  "ultra high net worth",
  "estate tax 2026",
  "step up in basis",
  "family governance",
  "wealth preservation",
  "beyond the document"
];
var PINNED_COMMENT = "The full 5-layer \u201Cfinished plan\u201D scorecard is at {SCORECARD_TS}. Which layer is your family weakest on \u2014 documents, people, governance, tax architecture, or the review rhythm? Curious where this audience lands. (Sources for every statistic are in the description.)";
var NEXT_VIDEO_DEFAULT = "The Family Constitution: The Document That Outlives the Will";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DESCRIPTION_BODY,
  DESCRIPTION_HEAD,
  DESCRIPTION_TAIL,
  KEY_SOURCES_LINE,
  NEXT_VIDEO_DEFAULT,
  PINNED_COMMENT,
  SCRIPT,
  TAGS,
  TITLE_OPTIONS,
  VIDEO_TITLE
});

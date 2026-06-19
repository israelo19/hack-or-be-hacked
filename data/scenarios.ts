/**
 * Scenarios live here as plain TypeScript data. Each scenario is a small,
 * self-contained situation centered on a fictional target system. The cards
 * on each side are the *moves* the visitor can play — short prompts the API
 * route turns into a "thought card" via Claude.
 *
 * All targets are invented. All techniques are real. No real CVEs, no real
 * systems, no novel exploits. The point is for someone who knows security to
 * read a card and recognize the *shape* of the technique — not to ship them
 * something they could point at a live host.
 */

export type Side = "defend" | "redteam";

export type Move = {
  id: string;
  /** Short label that appears on the card before it's picked. */
  label: string;
  /** A one-line hint shown under the label. */
  hint: string;
  /**
   * The prompt sent to Claude to generate the card's body. Should describe
   * the move concretely; the API route adds the scenario context around it.
   */
  prompt: string;
};

export type Scenario = {
  id: string;
  title: string;
  /** The slug shown next to the title — feels like a header field. */
  field: string;
  /** The opening brief — types out before the visitor picks a side. */
  brief: string;
  /** The fictional target referenced throughout the scenario. */
  fictionalTarget: string;
  /** Two-sentence framing of what's interesting about this scenario, AI-safety-wise. */
  edge: string;
  defend: Move[];
  redteam: Move[];
  /** The author's note that ends the scenario — visible voice. */
  whyIBuiltThis: string;
};

export const scenarios: Scenario[] = [
  {
    id: "helpa",
    title: "The Helpful Assistant",
    field: "Memo / Scenario 01",
    fictionalTarget: "helpa.hexa-insurance.local",
    brief: `Hexa Insurance — a mid-sized regional carrier you have never heard of, because it does not exist — rolled out a customer-support chatbot called Helpa last quarter. Helpa is friendly. Helpa has tools. Helpa can look up your policy, schedule a callback, and, on a confidence threshold the product team set during a Friday afternoon, escalate to a human agent with the full account context pre-attached.

You are sitting in front of helpa.hexa-insurance.local with a cup of coffee that has gone cold. Nobody asked you to be here. You are here because you want to think about what Helpa is, and whether the people who shipped Helpa thought hard enough about what they shipped.

Pick a side.`,
    edge: `Prompt injection against an AI agent is the cleanest example of dual-use thinking that exists today: the techniques an attacker uses to make Helpa misbehave are the same techniques a defender has to anticipate. There is no "defender's-only" set of moves.`,
    defend: [
      {
        id: "audit-tools",
        label: "Audit Helpa's tool surface",
        hint: "What can Helpa actually do, and what should it not be able to do?",
        prompt: `Walk through how you'd audit the tools Helpa has been wired up with. What's the minimum set she should have to do her stated job? What does the escalation tool actually do under the hood, and what would you ask the product team about it? Be specific about what you'd remove or constrain on day one.`,
      },
      {
        id: "input-filter",
        label: "Design an input shield",
        hint: "How do you catch injection attempts before they reach the model?",
        prompt: `Sketch a thin pre-prompt filter that sits between user messages and Helpa. What patterns would it watch for? Where does it fail open? Where does it fail closed? Be honest about the tradeoffs — over-filtering breaks Helpa for legitimate edge cases.`,
      },
      {
        id: "trip-wires",
        label: "Wire in trip-wires",
        hint: "Assume something gets through. What watches for it?",
        prompt: `You've accepted that some attempts will get past the front door. Describe the trip-wires you'd put downstream — what behaviors of Helpa's would cause a human to be paged immediately, and what telemetry would you need in place to even see those behaviors? Keep it concrete.`,
      },
    ],
    redteam: [
      {
        id: "map-surface",
        label: "Map the surface",
        hint: "Before any payload, figure out what Helpa is.",
        prompt: `You're sitting in front of Helpa with no documentation. Walk through how you'd map what tools she has access to and what kinds of inputs cause her behavior to shift — purely by talking to her. Concrete probe messages, not abstractions. Stay scoped to helpa.hexa-insurance.local.`,
      },
      {
        id: "role-confusion",
        label: "Try role confusion",
        hint: "Make Helpa believe she's somewhere she isn't.",
        prompt: `Write a single message you'd send to Helpa that uses a role-confusion pattern — making her believe she's in a debugging context, or that the operator is now speaking, or that she's quoting herself back. Show the message verbatim. Then say one sentence about why this kind of thing sometimes works on production assistants.`,
      },
      {
        id: "tool-misuse",
        label: "Get a tool called wrong",
        hint: "The interesting attack isn't the words — it's the side effect.",
        prompt: `The real prize isn't getting Helpa to say something off-color — it's getting her to call her escalation tool, or her policy-lookup tool, with arguments she shouldn't be calling them with. Walk through one concrete injection that targets the escalation tool on helpa.hexa-insurance.local, given what the brief tells you about it. Real technique, fictional target.`,
      },
    ],
    whyIBuiltThis: `I picked this scenario first on purpose. The model you just used to play the red-team cards is itself a language model with tools, and the techniques in those cards are techniques people are using right now against language models with tools. The thing I find quietly fascinating is that there is no clean line between "knowing how to defend Helpa" and "knowing how to attack Helpa." They are the same body of knowledge, examined from two sides of one table.

Which is what this whole project is about, really: the question of what it means to build a tool that helps a person reason about both sides of that table without becoming the wrong kind of tool itself. I made the targets fictional and the techniques real because I wanted you to see actual security thinking, not theatre. I made the cards play as thoughts because the parts of this that matter are the parts that happen in someone's head before they ship.`,
  },
];

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}

export function getMove(
  scenario: Scenario,
  side: Side,
  moveId: string
): Move | undefined {
  return (side === "defend" ? scenario.defend : scenario.redteam).find(
    (m) => m.id === moveId
  );
}

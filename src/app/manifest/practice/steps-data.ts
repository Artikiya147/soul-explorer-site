export type Step = {
  title: string;
  doText: string;
  lists?: [string, string[]][];
  emotions?: string[];
  note?: string;
  dur: string;
  secs: number;
  hold?: boolean;
  examples?: string[];
  why?: string;
  commit?: string;
};

// Real copy, ported verbatim from the Manifestation Protocol guidebook.
export const STEPS: Step[] = [
  {
    title: "Create Your Blueprint Hologram",
    doText: "Close your eyes. Imagine the scene you desire in full detail.",
    lists: [
      [
        "Key elements",
        [
          "Where are you?",
          "What do you see around you?",
          "Who is with you?",
          "What are you wearing?",
          "What time of day is it?",
        ],
      ],
    ],
    note: "Build the hologram like an architect. Every detail matters.",
    dur: "2–3 minutes",
    secs: 180,
  },
  {
    title: "Add Emotion to Your Hologram",
    doText:
      "Now that the scene is clear, feel into it. What emotion arises when this is your reality?",
    emotions: ["Relief", "Joy", "Peace", "Gratitude", "Excitement", "Safety"],
    note: "Let the feeling build naturally. Don't force it.",
    dur: "1–2 minutes",
    secs: 120,
  },
  {
    title: "Increase the Emotion with Joy and Love",
    doText: "Amplify the feeling. Add layers of complexity:",
    lists: [
      [
        "Key elements",
        [
          "Feel the joy of having this",
          "Feel the love you have for yourself in this timeline",
          "Feel the gratitude for the journey that led you here",
          "Feel the excitement of what comes next",
        ],
      ],
      ["Physical activation", ["Smile", "Place your hand on your heart", "Breathe deeply"]],
    ],
    note: 'Speak aloud if moved: "Thank you. I am so grateful. This is real."',
    dur: "2–3 minutes",
    secs: 180,
  },
  {
    title: "Reach the Summit and Hold",
    doText:
      "This is the peak. You are at maximum emotional potency. The hologram is fully charged.",
    lists: [
      [
        "How to know you're there",
        [
          "Tears may come",
          "You may laugh",
          "Your body may shake slightly",
          "You feel an overwhelming sense of YES",
        ],
      ],
      [
        "Advanced practice",
        [
          "Act out conversations that will happen in this timeline",
          "Speak aloud the words you'll say",
          "Move your body as if you're already there",
        ],
      ],
    ],
    note: "Hold this state for at least 1 minute. Do not let your mind wander. Stay in the feeling.",
    dur: "Minimum 1 minute (longer if you can sustain it)",
    secs: 60,
    hold: true,
  },
  {
    title: "Drop the Frequency — Release",
    doText:
      "Let go. Completely. Like releasing a balloon into the sky, you are sending the hologram into the ether to form on its own.",
    lists: [
      [
        "The metaphor",
        [
          "You've blown the balloon full of air (emotion). Now it can float independently. You don't need to hold onto it anymore.",
        ],
      ],
      [
        "Physical action",
        [
          "Exhale fully",
          "Open your hands as if releasing",
          'Say aloud: "It is done. I release this to the field."',
        ],
      ],
    ],
    note: "Trust that the hologram is now activated in the quantum realm, organizing matter to match its frequency.",
    dur: "30 seconds",
    secs: 30,
  },
  {
    title: "Action — Crystallize into Matter",
    doText:
      "This is the bridge. Every day, take at least one physical action that aligns with the hologram.",
    examples: [
      "Research flights to the place you visualized",
      "Update your resume or website",
      "Send one email to a potential client or collaborator",
      "Declutter your space to make room for the new",
      "Dress as the version of you who already has this",
    ],
    why: "Action tells the universe you are serious. It creates neurological pathways. It builds evidence for your subconscious that the vision is real.",
    commit: "One action. Every day. No matter how small.",
    dur: "One action, every day",
    secs: 0,
  },
];

export const INTENSITY_LABELS = ["Gentle", "Warm", "Strong", "Radiant", "Overwhelming YES"];

export const INVOCATION =
  "I am the architect of my reality.\nI create the hologram with clarity.\nI charge it with love.\nI release it to the field.\nI act as if it is already mine.\nAnd so it is.";

export const FAQ: [string, string[]][] = [
  [
    "How long does this take?",
    [
      "The protocol itself: 10–15 minutes daily.",
      "The manifestation timeline varies. Some things appear in days. Others take months. Trust the process.",
    ],
  ],
  [
    "What if I can't feel the emotion?",
    [
      "Start smaller. Choose a vision that feels more accessible. Build your capacity over time.",
      "Or use memory: recall a time you felt deep joy or love, then transfer that feeling to your new hologram.",
    ],
  ],
  [
    "What if I miss a day?",
    ["No guilt. No shame.", "Simply return the next day.", "Consistency matters more than perfection."],
  ],
  [
    "Can I do this for multiple goals?",
    [
      "Yes, but focus on one primary hologram per session.",
      "If you have multiple goals, do separate sessions or alternate days.",
    ],
  ],
];

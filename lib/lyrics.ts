export type LyricsResult = {
  title: string;
  lines: string;
  rhyme: string;
  style: string;
  speechText: string;
  source: "composer" | "ai";
};

const RHYMES: [string, string][] = [
  ["mind", "find"],
  ["know", "show"],
  ["clear", "here"],
  ["start", "smart"],
  ["day", "way"],
  ["test", "best"],
  ["light", "right"],
  ["true", "through"],
];

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** Turn symbols into speakable words so browser text-to-speech reads formulas usefully. */
export function speakable(input: string): string {
  return input
    .replace(/√/g, " square root of ")
    .replace(/±/g, " plus or minus ")
    .replace(/²/g, " squared ")
    .replace(/³/g, " cubed ")
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/=/g, " equals ")
    .replace(/\+/g, " plus ")
    .replace(/−/g, " minus ")
    .replace(/\//g, " over ")
    .replace(/π/g, " pi ")
    .replace(/θ/g, " theta ")
    .replace(/\s+/g, " ")
    .trim();
}

function fragments(content: string): string[] {
  return content
    .split(/[.;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);
}

export function composeLyrics(topic: string, content: string, style: string): LyricsResult {
  const seed = hash(topic + style + content);
  const [a, b] = pick(RHYMES, seed);
  const [c, d] = pick(RHYMES, seed >> 3);
  const frags = fragments(content);
  const f1 = frags[0] || `${topic} is the idea we are locking in today`;
  const f2 = frags[1] || `Break ${topic} into steps and take them one by one`;
  const f3 = frags[2] || `${topic} connects to what you already know`;
  const spoken = speakable(f1);
  const cap = topic.charAt(0).toUpperCase() + topic.slice(1);
  let lines = "";
  let rhyme = "";

  switch (style) {
    case "rap":
      lines = `[Intro]
Yeah — ${topic} on the beat. Let's lock it in.

[Verse 1]
${cap} on my mind, gotta ${a}, gotta ${b},
${f1}.
Break it to pieces, then I put it back together,
${f2}.
No cap, when the concept clicks I'm feeling clever,
Write it once, say it twice, now it's mine forever.

[Chorus]
${cap}, ${cap} — say it loud and clear,
${spoken} — that's the thing to hear.
${cap}, ${cap} — put it in the ${a},
Say it in the morning, and you'll ${b} it every time.

[Verse 2]
${f3}.
From the first line to the last, I'm building up the chain,
Test myself, check myself, then I run it back again.
${cap} in the notebook, ${cap} in the brain,
When the question comes around, I'll be ready in the rain.

[Outro]
One more time for the people in the back:
${spoken}.
Yeah. Locked.`;
      break;
    case "pop":
      lines = `[Verse 1]
I was lost in the chapter, pages everywhere,
Then ${topic} came along and cleared the air.
${f1}.
Every little detail started making sense to me,
${f2}.

[Pre-Chorus]
And I feel it clicking, like a lock and key,
${cap} is the melody that's sticking with me.

[Chorus]
Oh, ${cap}, you're the ${a} that I ${b},
The ${c} in my notes that I finally ${d}.
${spoken} — sing it back to me,
${cap}, ${cap}, you're the memory.

[Verse 2]
${f3}.
I don't need to cram it, I just need to see,
How the pieces fit together like a symphony.

[Bridge]
Slow it down… read it once more…
There it is — that's the core.`;
      break;
    case "motivational":
      lines = `[Verse 1]
When the chapter feels heavy and the clock moves fast,
${cap} is the mountain — but you're built to last.
${f1}.
Every small repetition is a brick in the wall,
${f2}.
You don't need perfect, you just need to start,
The ${a} is a muscle, and it lives in your heart.

[Chorus]
Rise up — ${topic} in your hands,
Write it, speak it, make it stand.
${spoken}.
One more round, one more rep,
${cap} is a step you won't forget.

[Bridge]
Look how far you've come — not how far is left,
Confidence is built from the promises you kept.`;
      break;
    case "slow":
      lines = `[Verse 1]
Breathe in slow, let the pages settle down,
${topic} is a friend that won't let you drown.
${f1}.
Read it gently, let the meaning appear,
${f2}.
Nothing here to rush, no need to fear,
You can come back to this whenever you're here.

[Chorus]
${cap}… ${cap}…
Say it softly, let it ${b}.
${spoken}.
Rest, then return — that's how it stays with you.

[Outro]
One calm line at a time.`;
      break;
    case "jingle":
      lines = `[Jingle]
${cap}, ${cap} — what does it ${b}?
${spoken}.
${cap}, ${cap} — keep it in your ${a},
${spoken}.
Here's the trick, here's the ${d}:
${f2}.
${f3}.
${cap}, ${cap} — that's the key!`;
      break;
    default:
      lines = `[Verse 1]
${cap} is the idea for today,
Let me show you a simple way.
${f1}.
${f2}.

[Chorus]
${spoken}.
Remember the ${a}, remember the ${d},
${cap} is closer than you think.

[Verse 2]
${f3}.
Say it out loud, then say it again,
${cap} is a memory you can train.`;
  }

  rhyme = `${topic}, ${topic}, don't let it slip —
${spoken} — got it on your tip.
${cap} is the ${a}, ${cap} is the ${d},
Say it twice and it stays with thee.`;

  return {
    title: style === "jingle" ? `${topic} — Memory Jingle` : `${topic} — ${style === "rap" ? "Rap" : style === "pop" ? "Pop Track" : style === "slow" ? "Slow Study Song" : style === "motivational" ? "Anthem" : "Rhyme"}`,
    lines,
    rhyme,
    style,
    speechText: lines.replace(/\[[^\]]+\]/g, "").replace(/\n+/g, ". ").trim(),
    source: "composer",
  };
}

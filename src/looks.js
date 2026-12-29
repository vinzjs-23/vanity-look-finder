// Each slot is a list of acceptable products (first = ideal, rest = substitutes).
// Required slots drive the score; optional slots add polish.
const LOOKS = [
  { id: "fullglam", photo: "1611826585949-b0ccabd2c1a4", name: "Full Glam", vibe: "Flawless, sculpted, lashes for days.", tags: ["Evening", "Events"],
    time: "60–75 min", color: "linear-gradient(135deg,#7b2d3b,#d4a373)",
    required: [
      ["Prime", ["primer"]], ["Full-coverage base", ["foundation"]], ["Conceal & brighten", ["concealer"]],
      ["Bake & set", ["powder"]], ["Sculpt", ["contour", "bronzer"]], ["Flush", ["powderblush", "creamblush"]],
      ["Glow", ["highlighter", "shimmer"]], ["Define brows", ["brow"]], ["Crease & depth", ["neutralshadow", "darkshadow"]],
      ["Sharp wing", ["liquidliner", "pencilliner"]], ["Lashes", ["lashes", "mascara"]], ["Line lips", ["lipliner"]],
      ["Statement lip", ["nudelip", "boldlip", "darklip"]], ["Lock it in", ["settingspray"]]
    ],
    optional: [["Lid shimmer", ["shimmer"]], ["Color correct", ["colorcorrector"]], ["Lip shine", ["gloss"]]],
    tip: "Bake under the eyes with powder for 5 minutes while you do your eyeshadow, then dust off." },

  { id: "softglam", photo: "1630084775816-7abb7383ded5", name: "Soft Glam", vibe: "Polished and pretty, but still you.", tags: ["Date night", "Events"],
    time: "35–45 min", color: "linear-gradient(135deg,#c9637a,#f2c9b8)",
    required: [
      ["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Warmth", ["bronzer", "contour"]],
      ["Rosy cheeks", ["powderblush", "creamblush"]], ["Soft glow", ["highlighter"]], ["Brows", ["brow", "browgel"]],
      ["Blended neutrals", ["neutralshadow"]], ["Lashes", ["mascara"]], ["Your-lips-but-better", ["nudelip", "gloss"]]
    ],
    optional: [["Prime", ["primer"]], ["Set", ["powder"]], ["Smudged liner", ["pencilliner"]], ["Wispy lashes", ["lashes"]],
      ["Lip liner", ["lipliner"]], ["Setting spray", ["settingspray"]]],
    tip: "Keep everything diffused — no harsh edges. Smudge liner into the lash line with a small brush." },

  { id: "muted", photo: "1544005313-94ddf0286df2", name: "Muted / Clean Girl", vibe: "Fresh skin, brushed brows, glossy lip.", tags: ["Everyday", "Work"],
    time: "10–15 min", color: "linear-gradient(135deg,#d9b8a3,#f5ece4)",
    required: [
      ["Sheer base", ["skintint", "foundation"]], ["Spot conceal", ["concealer"]], ["Cream flush", ["creamblush", "powderblush"]],
      ["Laminated brows", ["browgel", "brow"]], ["Mascara", ["mascara"]], ["Glossy lip", ["gloss", "balm"]]
    ],
    optional: [["Subtle bronze", ["bronzer"]], ["Dewy highlight", ["highlighter"]], ["Lip liner", ["lipliner"]], ["Setting spray", ["settingspray"]]],
    tip: "Tap cream blush with fingers high on the cheeks and over the nose for a just-came-in-from-the-cold look." },

  { id: "nomakeup", photo: "1521146764736-56c929d59c83", name: "No-Makeup Makeup", vibe: "Like you, on your best skin day.", tags: ["Everyday", "Quick"],
    time: "5–10 min", color: "linear-gradient(135deg,#e8cfc0,#fff6ef)",
    required: [["Even skin", ["skintint", "concealer", "foundation"]], ["Brows", ["browgel", "brow"]], ["Lashes", ["mascara"]], ["Lips", ["balm", "gloss"]]],
    optional: [["Hint of color", ["creamblush", "powderblush"]], ["Spot conceal", ["concealer"]]],
    tip: "Only conceal where you need it — redness around the nose and under the eyes." },

  { id: "smokey", photo: "1616142799329-39d432cf1d72", name: "Smokey Eye", vibe: "Sultry, smoldering, nude lip.", tags: ["Evening", "Night out"],
    time: "40–50 min", color: "linear-gradient(135deg,#2b2b2e,#8c7a73)",
    required: [
      ["Base", ["foundation", "skintint"]], ["Conceal (clean up fallout)", ["concealer"]], ["Transition shade", ["neutralshadow"]],
      ["Smoke it out", ["darkshadow"]], ["Smudged liner", ["pencilliner", "liquidliner"]], ["Lashes", ["mascara", "lashes"]],
      ["Brows", ["brow"]], ["Nude lip", ["nudelip", "balm", "gloss"]]
    ],
    optional: [["Prime", ["primer"]], ["Inner corner pop", ["shimmer"]], ["Sculpt", ["contour", "bronzer"]], ["Set", ["powder"]], ["Setting spray", ["settingspray"]]],
    tip: "Do your eyes first, then clean up fallout and apply foundation afterwards." },

  { id: "redlip", photo: "1611451444023-7fe9d86fe1d0", name: "Classic Red Lip", vibe: "Timeless: flick of liner, bold lip.", tags: ["Events", "Statement"],
    time: "20–25 min", color: "linear-gradient(135deg,#a4161a,#f1d1c5)",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Winged liner", ["liquidliner", "pencilliner"]],
      ["Lashes", ["mascara"]], ["Brows", ["brow", "browgel"]], ["Crisp edge", ["lipliner"]], ["Red lip", ["boldlip"]]],
    optional: [["Set", ["powder"]], ["Soft flush", ["powderblush"]], ["Neutral lid", ["neutralshadow"]], ["Lashes", ["lashes"]]],
    tip: "Keep eyes minimal so the lip is the star. Clean the lip edges with a bit of concealer on a flat brush." },

  { id: "dewy", photo: "1695990190064-e8ca2ca16af6", name: "Dewy Glow", vibe: "Glass skin, sun-kissed, luminous.", tags: ["Summer", "Daytime"],
    time: "15–20 min", color: "linear-gradient(135deg,#e6a57e,#fbe7c6)",
    required: [["Glow base", ["skintint", "foundation"]], ["Conceal", ["concealer"]], ["Sun-kiss", ["bronzer"]],
      ["Cream flush", ["creamblush"]], ["Highlight", ["highlighter"]], ["Lashes", ["mascara"]], ["Glossy lip", ["gloss", "balm"]]],
    optional: [["Prime", ["primer"]], ["Brows", ["browgel", "brow"]], ["Shimmer lid", ["shimmer"]], ["Setting spray", ["settingspray"]]],
    tip: "Skip powder except on the T-zone, and stick to cream products for a skin-like finish." },

  { id: "editorial", photo: "1765334666990-1bf2ce733864", name: "Colorful / Editorial", vibe: "Playful color, graphic and fun.", tags: ["Party", "Creative"],
    time: "30–45 min", color: "linear-gradient(135deg,#6a4c93,#1982c4,#ffca3a)",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Bold color", ["colorshadow"]],
      ["Graphic line", ["liquidliner", "pencilliner"]], ["Lashes", ["mascara"]], ["Brows", ["brow", "browgel"]], ["Lips", ["nudelip", "gloss", "balm"]]],
    optional: [["Prime", ["primer"]], ["Sparkle", ["shimmer"]], ["Flush", ["powderblush", "creamblush"]], ["Setting spray", ["settingspray"]]],
    tip: "Pick one zone to go bold. With colorful eyes, keep the lips soft." },

  { id: "berry", photo: "1760551733861-4bca371a263d", name: "Moody Berry", vibe: "Vampy lip, soft-focus skin.", tags: ["Autumn", "Evening"],
    time: "20–25 min", color: "linear-gradient(135deg,#5c1a33,#c98a99)",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Set matte", ["powder"]], ["Brows", ["brow", "browgel"]],
      ["Lashes", ["mascara"]], ["Lip liner", ["lipliner"]], ["Berry lip", ["darklip", "boldlip"]]],
    optional: [["Soft contour", ["contour", "bronzer"]], ["Smudgy lid", ["neutralshadow", "darkshadow"]], ["Blush", ["powderblush"]]],
    tip: "Blot, re-apply, then press a tissue over the lips for a long-lasting stain." },

  { id: "everyday", photo: "1674932668403-33398b81c92f", name: "Everyday Office", vibe: "Put-together in 15 minutes.", tags: ["Work", "Everyday"],
    time: "15 min", color: "linear-gradient(135deg,#a47551,#ead7c3)",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Set", ["powder", "settingspray"]],
      ["Brows", ["brow", "browgel"]], ["Wash of color", ["neutralshadow"]], ["Lashes", ["mascara"]], ["Cheeks", ["powderblush", "creamblush", "bronzer"]],
      ["Lips", ["nudelip", "balm", "gloss"]]],
    optional: [["Tightline", ["pencilliner"]], ["Lip liner", ["lipliner"]]],
    tip: "One matte transition shade swept over the lid is all you need for a polished eye." },

  { id: "latte", name: "Latte Makeup", vibe: "Warm browns, bronzed and cozy.", tags: ["Everyday", "Autumn"],
    time: "20–25 min",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Bronze everything", ["bronzer", "contour"]],
      ["Brown wash on the lid", ["neutralshadow"]], ["Smudged brown liner", ["pencilliner", "darkshadow"]], ["Lashes", ["mascara"]],
      ["Brows", ["brow", "browgel"]], ["Brown-nude lip", ["lipliner", "nudelip"]]],
    optional: [["Glowy cheek", ["highlighter"]], ["Gloss on top", ["gloss"]], ["Warm flush", ["powderblush", "creamblush"]], ["Setting spray", ["settingspray"]]],
    tip: "Use your bronzer as eyeshadow too. One product across lids and cheeks ties the look together." },

  { id: "glassskin", name: "Glass Skin", vibe: "Bare, bouncy, lit-from-within.", tags: ["Everyday", "Quick", "Daytime"],
    time: "10 min",
    required: [["Grip & glow", ["primer"]], ["Sheer base", ["skintint"]], ["Spot conceal", ["concealer"]],
      ["Wet highlight", ["highlighter"]], ["Glossy lip", ["gloss", "balm"]]],
    optional: [["Cream flush", ["creamblush"]], ["Brushed brows", ["browgel"]], ["Mascara", ["mascara"]], ["Dewy mist", ["settingspray"]]],
    tip: "Skip powder entirely. Pat highlighter on the cheekbones, nose bridge and cupid's bow with a fingertip." },

  { id: "egirl", name: "E-girl Graphic", vibe: "Floating liner, pink flush, playful.", tags: ["Party", "Creative"],
    time: "30–35 min",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Graphic liner", ["liquidliner"]],
      ["Pop of color", ["colorshadow"]], ["Pink flush on cheeks & nose", ["creamblush", "powderblush"]], ["Lashes", ["mascara", "lashes"]],
      ["Glossy lip", ["gloss", "balm"]]],
    optional: [["Sparkle", ["shimmer"]], ["Brows", ["browgel", "brow"]], ["Lip liner", ["lipliner"]], ["Setting spray", ["settingspray"]]],
    tip: "Draw the liner with your eyes open, so the floating line sits right on the crease." },

  { id: "nineties", name: "90s Supermodel", vibe: "Matte skin, brown-lined lip, bold brow.", tags: ["Night out", "Statement"],
    time: "25–30 min",
    required: [["Matte base", ["foundation"]], ["Conceal", ["concealer"]], ["Set it matte", ["powder"]], ["Sculpt", ["contour", "bronzer"]],
      ["Strong brows", ["brow"]], ["Brown crease", ["neutralshadow", "darkshadow"]], ["Lashes", ["mascara"]],
      ["Dark lip liner", ["lipliner"]], ["Nude lip", ["nudelip", "gloss"]]],
    optional: [["Prime", ["primer"]], ["Smudged liner", ["pencilliner"]], ["Setting spray", ["settingspray"]]],
    tip: "Line lips a shade darker than your lipstick and blend the liner in. That contrast is the whole look." },

  { id: "bridal", name: "Bridal Glow", vibe: "Long-wear, soft focus, camera-ready.", tags: ["Events", "Statement"],
    time: "60–75 min",
    required: [["Prime", ["primer"]], ["Long-wear base", ["foundation"]], ["Conceal & correct", ["concealer"]], ["Set", ["powder"]],
      ["Soft warmth", ["bronzer", "contour"]], ["Romantic flush", ["powderblush", "creamblush"]], ["Glow", ["highlighter"]],
      ["Soft neutral eye", ["neutralshadow"]], ["Lashes", ["lashes", "mascara"]], ["Brows", ["brow", "browgel"]],
      ["Lined lip", ["lipliner"]], ["Lip color", ["nudelip", "boldlip"]], ["Lock it in", ["settingspray"]]],
    optional: [["Color correct", ["colorcorrector"]], ["Lid shimmer", ["shimmer"]], ["Tightline", ["pencilliner"]]],
    tip: "Avoid heavy SPF and very shimmery powder under a camera flash. Test with a phone photo first." },

  { id: "festival", name: "Festival Sparkle", vibe: "Glitter, color, maximum fun.", tags: ["Party", "Summer", "Creative"],
    time: "25–35 min",
    required: [["Sweat-proof base", ["skintint", "foundation"]], ["Glitter everywhere", ["shimmer"]], ["Bright lid", ["colorshadow"]],
      ["Lashes", ["mascara", "lashes"]], ["Glow", ["highlighter"]], ["Lock it in", ["settingspray"]]],
    optional: [["Liner", ["liquidliner"]], ["Flush", ["creamblush"]], ["Lip", ["gloss", "balm"]], ["Prime", ["primer"]]],
    tip: "Press glitter on over a thin layer of balm or gloss. It sticks far better than on dry skin." },

  { id: "siren", name: "Siren Eyes", vibe: "Lifted, almond, magnetic.", tags: ["Evening", "Date night", "Night out"],
    time: "25–30 min",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Outer-V shadow", ["neutralshadow", "darkshadow"]],
      ["Lifted liner", ["liquidliner", "pencilliner"]], ["Lower lash smudge", ["pencilliner", "darkshadow"]], ["Lashes", ["mascara", "lashes"]],
      ["Snatched brows", ["brow", "browgel"]], ["Nude lip", ["nudelip", "gloss"]]],
    optional: [["Sculpt", ["contour"]], ["Set", ["powder"]], ["Lip liner", ["lipliner"]], ["Setting spray", ["settingspray"]]],
    tip: "Angle the liner from the inner corner straight toward the end of your brow, and connect the lower line to it." },

  { id: "coldgirl", name: "Cold Girl", vibe: "Flushed cheeks and nose, just in from the snow.", tags: ["Autumn", "Everyday"],
    time: "10–15 min",
    required: [["Sheer base", ["skintint", "foundation"]], ["Conceal", ["concealer"]], ["Flush cheeks & nose", ["creamblush", "powderblush"]],
      ["Glossy lip", ["gloss", "balm"]], ["Lashes", ["mascara"]]],
    optional: [["Shine on the nose tip", ["highlighter"]], ["Brushed brows", ["browgel"]], ["Setting spray", ["settingspray"]]],
    tip: "Blush goes high on the cheeks and across the nose tip. A little on the eyelids makes it believable." },

  { id: "oldhollywood", name: "Old Hollywood", vibe: "Satin skin, winged liner, red lip.", tags: ["Events", "Statement", "Evening"],
    time: "35–45 min",
    required: [["Prime", ["primer"]], ["Satin base", ["foundation"]], ["Conceal", ["concealer"]], ["Set", ["powder"]],
      ["Soft sculpt", ["contour", "bronzer"]], ["Defined brows", ["brow"]], ["Classic wing", ["liquidliner"]], ["Lashes", ["lashes", "mascara"]],
      ["Crisp edge", ["lipliner"]], ["Red lip", ["boldlip"]]],
    optional: [["Soft flush", ["powderblush"]], ["Neutral lid", ["neutralshadow"]], ["Setting spray", ["settingspray"]]],
    tip: "Overline the cupid's bow slightly and round it off. That rounded shape reads instantly vintage." },

  { id: "bronzed", name: "Bronzed Goddess", vibe: "Sun-warmed, golden, glowing.", tags: ["Summer", "Night out"],
    time: "25–30 min",
    required: [["Glow base", ["skintint", "foundation"]], ["Conceal", ["concealer"]], ["Bronze high & wide", ["bronzer"]],
      ["Golden glow", ["highlighter"]], ["Bronze lid", ["neutralshadow", "shimmer"]], ["Lashes", ["mascara"]], ["Nude gloss", ["gloss", "nudelip"]]],
    optional: [["Sculpt", ["contour"]], ["Warm flush", ["creamblush", "powderblush"]], ["Brows", ["brow", "browgel"]], ["Setting spray", ["settingspray"]]],
    tip: "Sweep bronzer in a 3 shape: forehead, cheekbones, jaw. Then put highlighter right on top of it." },

  { id: "grunge", name: "Soft Grunge", vibe: "Lived-in liner, undone and moody.", tags: ["Night out", "Creative"],
    time: "15–20 min",
    required: [["Light base", ["skintint", "foundation"]], ["Conceal", ["concealer"]], ["Smudged dark shadow", ["darkshadow"]],
      ["Smoky liner, top & bottom", ["pencilliner"]], ["Lashes", ["mascara"]], ["Stained lip", ["darklip", "balm"]]],
    optional: [["Set", ["powder"]], ["Brows", ["browgel", "brow"]], ["Contour", ["contour"]]],
    tip: "Don't aim for neat. Smudge the liner with a fingertip, then go over it once more for depth." },

  { id: "monochrome", name: "Monochrome Rose", vibe: "One shade on eyes, cheeks and lips.", tags: ["Everyday", "Date night"],
    time: "15 min",
    required: [["Base", ["skintint", "foundation"]], ["Conceal", ["concealer"]], ["Rose cheeks", ["creamblush", "powderblush"]],
      ["Rose lids", ["creamblush", "colorshadow", "neutralshadow"]], ["Lashes", ["mascara"]], ["Rose lip", ["balm", "gloss", "nudelip"]]],
    optional: [["Glow", ["highlighter"]], ["Brows", ["browgel", "brow"]], ["Setting spray", ["settingspray"]]],
    tip: "Use one cream blush for all three: tap it on the lids, cheeks and lips for a perfectly matched look." },

  { id: "coquette", name: "Coquette", vibe: "Sweet pink, doll lashes, soft and girly.", tags: ["Date night", "Creative"],
    time: "20–25 min",
    required: [["Base", ["skintint", "foundation"]], ["Conceal", ["concealer"]], ["Pink cheeks", ["powderblush", "creamblush"]],
      ["Shimmery lid", ["shimmer", "neutralshadow"]], ["Fluttery lashes", ["lashes", "mascara"]], ["Glossy pink lip", ["gloss", "balm"]]],
    optional: [["Inner-corner highlight", ["highlighter"]], ["Thin liner", ["liquidliner", "pencilliner"]], ["Brows", ["browgel"]], ["Lip liner", ["lipliner"]]],
    tip: "Place blush on the apples of the cheeks and blend it up and out. Lots of pink makes it look doll-like." },

  { id: "quick", name: "Five-Minute Face", vibe: "Fresh, awake, out the door.", tags: ["Quick", "Everyday", "Work"],
    time: "5 min",
    required: [["Conceal where needed", ["concealer", "skintint"]], ["Color on cheeks", ["creamblush", "powderblush", "bronzer"]],
      ["Mascara", ["mascara"]], ["Lip", ["balm", "gloss", "nudelip"]]],
    optional: [["Brushed brows", ["browgel", "brow"]], ["Glow", ["highlighter"]]],
    tip: "Cream blush doubles as lip color: one product, two jobs, no brushes." },

  { id: "sunset", name: "Sunset Eyes", vibe: "Orange-to-pink fade, glowing skin.", tags: ["Summer", "Party", "Creative"],
    time: "30–40 min",
    required: [["Base", ["foundation", "skintint"]], ["Conceal", ["concealer"]], ["Orange & pink lid", ["colorshadow"]],
      ["Blend the edges", ["neutralshadow"]], ["Lashes", ["mascara", "lashes"]], ["Brows", ["brow", "browgel"]],
      ["Warm flush", ["powderblush", "creamblush"]], ["Lips", ["nudelip", "gloss"]]],
    optional: [["Gold center", ["shimmer"]], ["Glow", ["highlighter"]], ["Liner", ["liquidliner"]], ["Setting spray", ["settingspray"]]],
    tip: "Put orange on the inner lid and pink on the outer lid, then blend where they meet for a sunset fade." },
];

// ---------- Skin tones & shades ----------
const TONES = [
  { id: "fair",   name: "Fair",   color: "#f6dcc8" },
  { id: "light",  name: "Light",  color: "#eac4a4" },
  { id: "medium", name: "Medium", color: "#d29f78" },
  { id: "tan",    name: "Tan",    color: "#b07a52" },
  { id: "deep",   name: "Deep",   color: "#7d4e32" },
  { id: "rich",   name: "Rich",   color: "#4f2e1f" },
];
const UNDERTONES = [["cool", "Cool"], ["neutral", "Neutral"], ["warm", "Warm"]];

// Shades by skin depth. Undertone-sensitive ones have cool / neutral / warm variants.
const SHADES = {
  fair: {
    blush: { cool: ["Baby pink", "#f4a7b9"], neutral: ["Soft rose", "#eea1a6"], warm: ["Light peach", "#f7b59a"] },
    boldblush: { cool: ["Bright pink", "#ee6f9b"], neutral: ["Rose", "#e07a8a"], warm: ["Coral", "#f28a72"] },
    bronzer: ["Light taupe bronzer", "#c9a083"], contour: ["Cool light taupe", "#b39886"],
    highlight: { cool: ["Pearl", "#f3ecf2"], neutral: ["Champagne", "#f1dfc6"], warm: ["Soft gold", "#efd59a"] },
    eyes: ["Taupe & soft brown", "#a88b7a"], smoke: ["Charcoal & cool brown", "#4a4146"],
    nude: ["Pinky beige", "#d9a5a0"], red: { cool: ["Blue-red", "#b3122e"], neutral: ["True red", "#c4162a"], warm: ["Coral red", "#e0402c"] },
    berry: ["Raspberry", "#9e2a55"], pop: ["Lilac & mint", "#b9a2e8"],
    brownlip: ["Soft cinnamon", "#a8705f"], sunset: ["Peach & pink", "#f2906e"],
    rose: { cool: ["Pink rose", "#e48ba0"], neutral: ["Dusty rose", "#d9888f"], warm: ["Peachy rose", "#e9947f"] },
    note: "Fair skin shows color fast: build blush and bronzer in thin layers and blend well."
  },
  light: {
    blush: { cool: ["Rosy pink", "#ec98ad"], neutral: ["Dusty rose", "#d98b93"], warm: ["Peach", "#f2a083"] },
    boldblush: { cool: ["Pink punch", "#e0628e"], neutral: ["Warm rose", "#d46a78"], warm: ["Apricot coral", "#ec7a5c"] },
    bronzer: ["Soft tan bronzer", "#bd8d6a"], contour: ["Light-medium taupe", "#a38470"],
    highlight: { cool: ["Champagne pearl", "#f0e2e2"], neutral: ["Champagne", "#eed6b4"], warm: ["Light gold", "#ebc97f"] },
    eyes: ["Warm brown & bronze", "#9a7259"], smoke: ["Espresso & charcoal", "#3d3233"],
    nude: ["Rosy nude", "#c98d85"], red: { cool: ["Cherry red", "#a8102c"], neutral: ["Classic red", "#bc1a2b"], warm: ["Tomato red", "#d63a26"] },
    berry: ["Berry", "#8c2348"], pop: ["Teal & violet", "#5aa7a6"],
    brownlip: ["Cinnamon brown", "#965c4a"], sunset: ["Apricot & coral", "#ec7f58"],
    rose: { cool: ["Raspberry rose", "#d5778f"], neutral: ["Rose", "#c97a7c"], warm: ["Coral rose", "#dc8167"] },
    note: "Almost any shade works on you. Pick blush by undertone: pink for cool, peach for warm."
  },
  medium: {
    blush: { cool: ["Mauve pink", "#d47d97"], neutral: ["Rose terracotta", "#c87569"], warm: ["Warm peach", "#e58a62"] },
    boldblush: { cool: ["Berry pink", "#c24f79"], neutral: ["Brick rose", "#b85a55"], warm: ["Orange coral", "#e0663f"] },
    bronzer: ["Warm caramel bronzer", "#a8714b"], contour: ["Medium taupe", "#8b6650"],
    highlight: { cool: ["Rose gold", "#e7b9a5"], neutral: ["Golden champagne", "#e3bf8c"], warm: ["Gold", "#e0b25c"] },
    eyes: ["Bronze & copper", "#9c6436"], smoke: ["Deep brown & black", "#2f2422"],
    nude: ["Caramel nude", "#b07563"], red: { cool: ["Wine red", "#94142c"], neutral: ["Brick red", "#a8241f"], warm: ["Orange red", "#cc3a1d"] },
    berry: ["Plum", "#7a2343"], pop: ["Emerald & gold", "#1f9a6e"],
    brownlip: ["Chestnut", "#7e4636"], sunset: ["Tangerine & rose", "#e06a3c"],
    rose: { cool: ["Mauve rose", "#bb5f7d"], neutral: ["Terracotta rose", "#b4655f"], warm: ["Spiced coral", "#cf6c4c"] },
    note: "Warm metallics (bronze, copper, gold) light up medium skin, and terracotta blush looks great."
  },
  tan: {
    blush: { cool: ["Berry mauve", "#b8607f"], neutral: ["Terracotta", "#b8614b"], warm: ["Burnt orange", "#d0703f"] },
    boldblush: { cool: ["Fuchsia", "#b33a73"], neutral: ["Brick", "#a5483b"], warm: ["Tangerine", "#de5a2a"] },
    bronzer: ["Rich bronze", "#8f5a36"], contour: ["Deep taupe", "#73523f"],
    highlight: { cool: ["Rose gold", "#dca58e"], neutral: ["Bronze gold", "#d6a56a"], warm: ["Deep gold", "#d39a3e"] },
    eyes: ["Copper & chocolate", "#87512c"], smoke: ["Black & deep plum", "#2b1e24"],
    nude: ["Toffee nude", "#9a5f4d"], red: { cool: ["Deep blue-red", "#85112a"], neutral: ["Brick red", "#9a2119"], warm: ["Red-orange", "#bf3315"] },
    berry: ["Deep berry", "#6b1d3b"], pop: ["Cobalt & orange", "#2f5fd0"],
    brownlip: ["Mocha", "#6b3a2c"], sunset: ["Burnt orange & fuchsia", "#d65a2a"],
    rose: { cool: ["Berry rose", "#a24a6c"], neutral: ["Brick rose", "#9e4f49"], warm: ["Burnt rose", "#bb5636"] },
    note: "Richer blushes (terracotta, berry) show up best. Skip pale shades, which can look ashy."
  },
  deep: {
    blush: { cool: ["Deep berry", "#9c3f68"], neutral: ["Raisin rose", "#93463f"], warm: ["Rich orange", "#c35a2c"] },
    boldblush: { cool: ["Magenta", "#a12a67"], neutral: ["Red brick", "#8f3428"], warm: ["Bright orange", "#d44f1e"] },
    bronzer: ["Deep bronze", "#6e4128"], contour: ["Espresso", "#553828"],
    highlight: { cool: ["Rose bronze", "#c98a73"], neutral: ["Bronze", "#c08a4f"], warm: ["Deep gold", "#c98a2c"] },
    eyes: ["Gold & chocolate", "#7a4825"], smoke: ["Black & navy", "#1d1b26"],
    nude: ["Cocoa nude", "#7f4a3c"], red: { cool: ["Deep wine", "#6f0f25"], neutral: ["Rich red", "#8f1a1c"], warm: ["Orange red", "#b02a12"] },
    berry: ["Black cherry", "#521628"], pop: ["Fuchsia & electric blue", "#d42a8c"],
    brownlip: ["Deep cocoa", "#552c21"], sunset: ["Bright orange & magenta", "#d84d1c"],
    rose: { cool: ["Deep berry rose", "#8e3460"], neutral: ["Raisin", "#86393a"], warm: ["Rich terracotta", "#a9472a"] },
    note: "Bold, saturated colors pop on deep skin. Use an orange or red corrector under concealer for dark circles."
  },
  rich: {
    blush: { cool: ["Plum", "#843560"], neutral: ["Mahogany rose", "#7d3b35"], warm: ["Burnt sienna", "#a84b25"] },
    boldblush: { cool: ["Deep fuchsia", "#902261"], neutral: ["Cranberry", "#7d2a2a"], warm: ["Red orange", "#c0431b"] },
    bronzer: ["Mahogany bronze", "#583220"], contour: ["Deep espresso", "#3f2a1f"],
    highlight: { cool: ["Rose copper", "#b87862"], neutral: ["Rich bronze", "#a8763f"], warm: ["Antique gold", "#b97c24"] },
    eyes: ["Gold & deep copper", "#6a3c1d"], smoke: ["Jet black", "#141218"],
    nude: ["Espresso nude", "#5f3529"], red: { cool: ["Burgundy", "#5e0c20"], neutral: ["Deep red", "#7b1418"], warm: ["Brick orange", "#9f2810"] },
    berry: ["Deep plum", "#45122a"], pop: ["Gold & purple", "#7b2ff7"],
    brownlip: ["Espresso", "#41221a"], sunset: ["Copper & hot pink", "#c8461b"],
    rose: { cool: ["Plum rose", "#7a2b55"], neutral: ["Mahogany", "#712f2d"], warm: ["Copper rose", "#9a4022"] },
    note: "Go bold: jewel tones, rich golds and deep berries look stunning. Pick a highlighter with warm gold or bronze in it."
  },
};

// Which shades each look needs, with a label.
const LOOK_SHADES = {
  fullglam:  [["Bronzer", "bronzer"], ["Contour", "contour"], ["Blush", "blush"], ["Highlight", "highlight"], ["Eyeshadow", "eyes"], ["Lips", "nude"]],
  softglam:  [["Bronzer", "bronzer"], ["Blush", "blush"], ["Highlight", "highlight"], ["Eyeshadow", "eyes"], ["Lips", "nude"]],
  muted:     [["Blush", "blush"], ["Bronzer", "bronzer"], ["Lips", "nude"]],
  nomakeup:  [["Hint of blush", "blush"], ["Lips", "nude"]],
  smokey:    [["Smoke", "smoke"], ["Transition", "eyes"], ["Contour", "contour"], ["Lips", "nude"]],
  redlip:    [["Red lip", "red"], ["Blush", "blush"], ["Eyes", "eyes"]],
  dewy:      [["Bronzer", "bronzer"], ["Cream blush", "blush"], ["Highlight", "highlight"]],
  editorial: [["Color pop", "pop"], ["Blush", "boldblush"], ["Lips", "nude"]],
  berry:     [["Berry lip", "berry"], ["Blush", "blush"], ["Contour", "contour"]],
  everyday:  [["Blush", "blush"], ["Eyeshadow", "eyes"], ["Lips", "nude"]],
  latte:     [["Bronzer", "bronzer"], ["Eyeshadow", "eyes"], ["Lips", "brownlip"]],
  glassskin: [["Highlight", "highlight"], ["Cream blush", "blush"], ["Lips", "nude"]],
  egirl:     [["Color pop", "pop"], ["Blush", "boldblush"], ["Lips", "rose"]],
  nineties:  [["Contour", "contour"], ["Eyeshadow", "eyes"], ["Lip liner", "brownlip"], ["Lips", "nude"]],
  bridal:    [["Blush", "blush"], ["Highlight", "highlight"], ["Eyeshadow", "eyes"], ["Lips", "rose"]],
  festival:  [["Color pop", "pop"], ["Highlight", "highlight"], ["Lips", "nude"]],
  siren:     [["Smoke", "smoke"], ["Contour", "contour"], ["Lips", "nude"]],
  coldgirl:  [["Flush", "boldblush"], ["Lips", "rose"]],
  oldhollywood: [["Red lip", "red"], ["Blush", "blush"], ["Contour", "contour"]],
  bronzed:   [["Bronzer", "bronzer"], ["Highlight", "highlight"], ["Eyeshadow", "eyes"], ["Lips", "nude"]],
  grunge:    [["Smoke", "smoke"], ["Lips", "berry"]],
  monochrome:[["Rose (eyes, cheeks, lips)", "rose"], ["Highlight", "highlight"]],
  coquette:  [["Blush", "boldblush"], ["Highlight", "highlight"], ["Lips", "rose"]],
  quick:     [["Blush", "blush"], ["Lips", "nude"]],
  sunset:    [["Sunset shadow", "sunset"], ["Blush", "blush"], ["Lips", "nude"]],
};

// Color choices offered in the try-on for each area (keys into SHADES), in addition to a custom color
const TRYON_OPTIONS = {
  eyes:  ["eyes", "smoke", "bronzer", "rose", "sunset", "berry", "pop"],
  blush: ["blush", "boldblush", "rose", "bronzer", "sunset"],
  lips:  ["nude", "rose", "brownlip", "red", "berry", "boldblush"],
};

// Which shade the try-on paints on each area (keys into SHADES). null = leave bare.
const TRYON_SHADES = {
  fullglam:  { eyes: "eyes", blush: "blush", lips: "nude" },
  softglam:  { eyes: "eyes", blush: "blush", lips: "nude" },
  muted:     { eyes: null, blush: "blush", lips: "nude" },
  nomakeup:  { eyes: null, blush: "blush", lips: "nude" },
  smokey:    { eyes: "smoke", blush: null, lips: "nude" },
  redlip:    { eyes: null, blush: "blush", lips: "red" },
  dewy:      { eyes: null, blush: "blush", lips: "nude" },
  editorial: { eyes: "pop", blush: "boldblush", lips: "nude" },
  berry:     { eyes: null, blush: "blush", lips: "berry" },
  everyday:  { eyes: "eyes", blush: "blush", lips: "nude" },
  latte:     { eyes: "eyes", blush: "bronzer", lips: "brownlip" },
  glassskin: { eyes: null, blush: "blush", lips: "nude" },
  egirl:     { eyes: "pop", blush: "boldblush", lips: "rose" },
  nineties:  { eyes: "eyes", blush: null, lips: "brownlip" },
  bridal:    { eyes: "eyes", blush: "blush", lips: "rose" },
  festival:  { eyes: "pop", blush: "blush", lips: "nude" },
  siren:     { eyes: "smoke", blush: null, lips: "nude" },
  coldgirl:  { eyes: null, blush: "boldblush", lips: "rose" },
  oldhollywood: { eyes: null, blush: "blush", lips: "red" },
  bronzed:   { eyes: "eyes", blush: "bronzer", lips: "nude" },
  grunge:    { eyes: "smoke", blush: null, lips: "berry" },
  monochrome:{ eyes: "rose", blush: "rose", lips: "rose" },
  coquette:  { eyes: null, blush: "boldblush", lips: "rose" },
  quick:     { eyes: null, blush: "blush", lips: "nude" },
  sunset:    { eyes: "sunset", blush: "blush", lips: "nude" },
};

function shadeFor(key, t) {
  const v = SHADES[t || tone || "medium"][key];
  return Array.isArray(v) ? v : v[undertone || "neutral"];
}

<div align="center">

# ✦ Vanity: makeup look finder

**Tick the makeup you own. Get the looks you can create today, with shades matched to your skin tone.**

[**▶ Try it live**](https://vinzjs-23.github.io/vanity-look-finder/) · No sign-up · No install · Works offline

![Vanity home screen](docs/screenshot-home.jpg)

</div>

## Why

Most of us own a drawer full of makeup and still wonder *"what can I actually do with this?"* Vanity turns your makeup bag into ready-to-follow looks. It tells you what you can do right now and exactly what's missing for the rest.

## Features

- 💄 **28 products** across skin, sculpt & glow, eyes and lips: tap the ones you own
- ✨ **10 looks**: Full Glam, Soft Glam, Muted / Clean Girl, No-Makeup Makeup, Smokey Eye, Classic Red Lip, Dewy Glow, Colorful / Editorial, Moody Berry and Everyday Office
- 🏆 **Your top 3 matches**, each with a match score, a sample photo and step-by-step instructions using *your* products
- 🔁 **Smart stand-ins**: no foundation? It uses your skin tint and tells you so
- 🎨 **Skin tone + undertone picker**: shade suggestions for bronzer, blush, highlight, eyeshadow and lips that suit you
- 🛍️ **Shopping list** for what each look is still missing
- 🏷️ **Filters** by occasion: Everyday, Work, Date night, Evening, Party and more
- 💾 Remembers your bag between visits (stored only in your browser)
- 🌙 **Light and dark mode**: follows your device setting, or switch with one tap
- 📱 Works on iPhone, Android and desktop. Add it to your home screen like an app
- 📦 **One single HTML file** to use, with no frameworks, no tracking and no internet needed

| Pick your products | Get your look | Shades for your skin | On your phone |
|---|---|---|---|
| ![Home](docs/screenshot-home.jpg) | ![Look card](docs/screenshot-look.jpg) | ![Shade guide](docs/screenshot-shades.jpg) | ![Mobile](docs/screenshot-mobile.jpg) |

## Run it yourself

Download [`index.html`](index.html) and open it in any browser. That's it. The sample photos are embedded in the file, so it works without internet.

```bash
git clone https://github.com/vinzjs-23/vanity-look-finder.git
cd vanity-look-finder
# then open index.html in your browser
```

## How matching works

Every look has **required steps** (e.g. *Base, Brows, Lashes*) and **optional extras**. Each step accepts an ideal product plus substitutes. The score is 85% required steps + 15% extras, with a small penalty for each stand-in. Looks are ranked and the top 3 are shown.

Skin tone doesn't change the ranking: it tailors the **shades** suggested for each look.

## Roadmap

- [ ] [Monk Skin Tone Scale](https://skintone.google/) (10 tones) instead of 6
- [ ] Real foundation shade matching using [The Pudding's makeup shades data](https://github.com/the-pudding/data/tree/master/makeup-shades)
- [ ] "Try it on me": preview a look on your selfie, in the browser
- [ ] Search real products to add to your bag
- [ ] More looks: e-girl, 90s, bridal, festival

Ideas and pull requests are welcome! Open an issue to suggest a look.

## Project structure

| Path | What it is |
|---|---|
| `src/app.html` | The page: layout, styles and app logic |
| `src/looks.js` | The looks, skin tones and shade data |
| `images/` | Sample photos for each look |
| `vendor/` | Open-source fonts and design tokens, with their licenses |
| `build.ps1` | Bundles everything into one offline `index.html` |
| `index.html` | **Generated.** Don't edit it by hand |

After changing anything in `src/`, rebuild:

```powershell
powershell -ExecutionPolicy Bypass -File build.ps1
```

## Contributing

Adding a look is just one object in the `LOOKS` array in `src/looks.js`: its name, steps, extras and a tip. Add its photo as `images/<id>.jpg`, add shades for it in `LOOK_SHADES`, rebuild, and you're done.

## Credits

- Design tokens: [Open Props](https://github.com/argyleink/open-props) (MIT)
- Fonts: [Inter](https://github.com/rsms/inter) and [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) (SIL Open Font License 1.1)
- Icons: paths from [Lucide](https://github.com/lucide-icons/lucide) (ISC)
- Sample photos from [Unsplash](https://unsplash.com), used under the [Unsplash License](https://unsplash.com/license)
- Code: [MIT License](LICENSE)

⭐ **If Vanity helped you find a look, give it a star!** It helps others find it too.

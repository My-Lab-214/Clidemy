# CliDemy homepage redesign

A responsive, child-friendly homepage concept for [CliDemy](https://clidemy.com/), created for an EAI Full Stack Intern design assignment.

## Run locally

Open `index.html` in a browser. No installation or build step is required. For a local server, run:

```sh
npx serve .
```

## What's included

- Full-screen video hero, a separate animated welcome from Riya, colourful adventure worlds, direct links to all 15 episodes, music corner, quiz, parent information, and a 3D-style planet playground.
- On desktop, the hero prefers CliDemy's official YouTube episode as a background. If the embed cannot play, and on mobile where lesson captions would crowd the headline, CliDemy's own forest video plays instead. Both sources require internet access; a local illustration is the poster fallback. The page tries to start with sound. When a browser blocks autoplay with sound, the video keeps moving silently and sound starts after a tap. The sound and pause buttons remain available.
- Reloading starts at the top of the page. The pink marquee uses two matching copies for a continuous loop. Extra floating 3D-style toys fill open areas and play short notes when tapped.
- The user-provided `hero.mp4` is used in a separate welcome section. The clip starts only when the visitor taps “Hi Riya!” Its audio track is extracted to `riya-welcome.m4a` and controls a transparent frame animation derived from the same clip, so the baked-in checkerboard never appears. The poster and animation occupy one position. Pausing the welcome pauses its audio and animation. The background video pauses during the welcome and resumes when it pauses or ends, unless the visitor had paused the background.
- The adventure and story cards show each full 16:9 illustration without cropping Riya, with rounded artwork and balanced card dimensions. The artwork and its button both open the matching series. The pink story strip runs straight across the page.
- The planet, sun, and microbe tilt with pointer movement and reveal a fact when clicked or tapped. Riya floats with a gentle 3D perspective and swaps to a new jumping pose when hovered, focused, or tapped. Motion is disabled for visitors who request reduced motion.
- Links to CliDemy's existing YouTube channel, all 15 individual lesson videos, lesson playlists, and story page.
- Five original generated illustrations based on the supplied pink-shirt girl reference: two transparent instructor poses and scenes for Microbes Forest, Solar City, and EV Street. These are concept artwork for the redesign.
- Gentle musical notes play when visitors tap floating objects, make Riya jump, explore the learning cards, or answer the quiz. A visible switch turns these sounds off.
- An original Earth song is made with Web Audio and highlighted sing-along lyrics. The song has a play/stop control. Audio begins only after interaction.
- Accessible labels, keyboard focus styles, a skip link, and reduced-motion support.

## Files

`index.html`, `styles.css`, `script.js`, and `assets/` are the complete source. Hosting can use any static site provider, with the project root as the publish directory.

## Illustration prompt

Built-in image generation used the supplied girl image as a character reference. The prompts preserved her pink bow, lightbulb shirt, backpack, jeans, and sneakers. They placed her in a transparent waving instructor cutout; a second transparent jumping pose; a forest with a friendly microbe and earthworm; a solar-powered town; and a street with an electric car and charger. The jumping-pose prompt kept the same face, clothes and polished 3D style, with both feet lifted, one hand waving and the other holding a leaf. All assets requested no text or logos.

# Illustrated journey

The home screen opens on The High Pass. The Great River plays a quiet loop on demand. The Necromancer’s Hill uses the original Dol Guldur landscape. The scene timer advances every 24 seconds and pauses when the page is hidden, the scene moves out of view or the player presses Pause. Reduced motion keeps the landscape still and leaves the scene buttons available.

The three illustrated links take keyboard focus directly to fellowship setup, quest selection and the final review. Their captions reflect the active party, quest and mode. A saved game adds a direct route back to the table. The playmat gallery in Table preferences includes seven distinct scenes. Players can choose a fixed background, select a quest preset or let the mat follow the adventure.

## Artwork

All runtime images live under [public/art](../public/art). Titles, captions and action labels are HTML. The [tree and stars](../public/art/wayfarer.svg) and the divider in [landing.tsx](../src/ui/landing.tsx) are original SVG drawings. The printed card images and their existing credits are unchanged.

### The High Pass

OpenAI Image Generation. The game selects the [full panorama](../public/art/high-pass.webp) or [smaller panorama](../public/art/high-pass-1100.webp) according to display size.

> Create a wide cinematic 2.5:1 landscape illustration, edge to edge, NO typography, no interface, no frames. A breathtaking high fantasy hand-painted realistic environment key art for a lavish tabletop adventure game. A vivid original image with a stunningly clear silhouette and sense of scale. Viewed from behind, a single dark hooded adult wayfarer in a weatherworn billowing forest-green cloak, strapped travel pack, wooden walking staff, boots, stands on a steep rocky fern-covered promontory AT 71 PERCENT ACROSS the composition (center right) looking out over a huge alpine valley, gilded rimlight on the edges of the cloak. This figure must be prominent, about 38 percent of image height, fully visible from feet to head with head at 38 percent from top. Hair and face hidden. An ivory citadel of fantastically tall delicate stone towers clinging to cliffs with many ribbon waterfalls rises in the middle distance beyond the traveller at around 53 percent across. A winding gleaming river, layered mist and dark ranks of conifers lead the eye into the distance. Bright atmospheric golden late afternoon sunlight breaks through clouds behind the figure, glowing amber and cream sunset towards middle-right, dramatic shafts, layers of jagged snowy mountain peaks rising high in warm grey and cool misty blue green. A few tiny birds. Distant richness and stunning tactile brushwork of traditional fantasy book cover oil painting with amazing natural color variation. A twisting ancient oak with detailed dark leaves frames the far right and overhangs the upper right corner. IMPORTANT lighting composition: leftmost 38% is very dark, atmospheric, low-contrast, deep pine green shaded foreground cliff and trees in shadow from top to bottom, natural quiet negative space. Sunlight and focal points are all in right two thirds. Dark forest green shadows along the lower edge. One continuous cohesive painting. No text, no symbols, no logos, no UI, no watermark.

### Setup illustrations

OpenArt generated these three 21:9 images in the project **There & Back Again** using Nano Banana 3 at 1K. The same WebP files also appear in the playmat gallery.

#### Your fellowship

[company.webp](../public/art/company.webp)

> A panoramic 21:9 edge to edge horizontal illustration for a high fantasy adventure. Traditional, highly detailed painterly realistic fantasy oil painting, dramatic chiaroscuro, sumptuous atmosphere and fine brush work, rich and natural, premium book cover artwork. Three brave medieval travellers in dramatic half-length group profile on the right, seen from waist up facing the left, gazing into the distance, their expressive faces touched by warm shafts of sunlight. An adult female forest archer with loose auburn hair, a taller dark-haired chainmail-clad male ranger with a short beard and green cloak, an older grey-bearded bearlike warrior. Three very distinct original faces in a heroic ensemble composition. Forest of mighty pines receding into mist, muted sage green and cool deep blue-green shadows with a luminous honey sunrise sky. No film or celebrity likenesses. Composition mandatory: focal group centered 74 percent of the way from the left, strongly defined immediately recognizable silhouettes on the RIGHT. Fit key details in the MIDDLE of the vertical space (within 22 to 77 percent of height), high contrast to remain legible when quite small. The left half is entirely deep shadow with close shaded trees, quiet and near black. Continuous single scene. No lettering, words, branding, borders, frame, panels or UI.

#### Choose a quest

[watchtower.webp](../public/art/watchtower.webp)

> A panoramic 21:9 edge to edge horizontal illustration for a high fantasy adventure. Traditional, highly detailed painterly realistic fantasy oil painting, dramatic chiaroscuro, sumptuous atmosphere and fine brush work, rich and natural, premium book cover artwork. A rugged old stone arched bridge and lonely, partially ruined watchtower perched on a crag in a breathtaking cold blue mountain pass, tiny ravens flying over the peaks, billowing misty pale blue clouds, cold blue-grey twilight, jagged alpine peaks in the distance, moonlight making a silver rim on the tower, tiny gold windows, pines in the foreground. Tower, full bridge and peaks grouped together on the right. Composition mandatory: focal group centered 74 percent of the way from the left, strongly defined immediately recognizable silhouettes on the RIGHT. Fit key details in the MIDDLE of the vertical space (within 22 to 77 percent of height), high contrast to remain legible when quite small. The left half is entirely deep shadow with close shaded trees, quiet and near black. Continuous single scene. No lettering, words, branding, borders, frame, panels or UI.

#### Review & begin

[fireside.webp](../public/art/fireside.webp)

> A panoramic 21:9 edge to edge horizontal illustration for a high fantasy adventure. Traditional, highly detailed painterly realistic fantasy oil painting, dramatic chiaroscuro, sumptuous atmosphere and fine brush work, rich and natural, premium book cover artwork. A beautiful isolated bright golden campfire, dramatic crisp flames and floating little sparks by a small canvas expedition tent under a massive ancient oak on a rocky ledge high above a vast forest valley of fir trees at dusk. An ornate sword planted in the ground angled slightly to one side beside the fire, bedroll and travel pack. Dark mountains in the distance and amber light in the stormy sky. Warm orange and gold against deep forest green and umber. No people. Composition mandatory: focal group centered 74 percent of the way from the left, strongly defined immediately recognizable silhouettes on the RIGHT. Fit key details in the MIDDLE of the vertical space (within 22 to 77 percent of height), high contrast to remain legible when quite small. The left half is entirely deep shadow with close shaded trees, quiet and near black. Continuous single scene. No lettering, words, branding, borders, frame, panels or UI.

### Ranger’s Table

The new default for fresh profiles is the [carved table](../public/art/ranger-table.webp), generated with OpenArt Nano Banana 3 in the same project at 2K. A saved preset takes priority. An original [action button](../public/art/gilded-action.svg) accompanies the in-game graphics.

> Create a pristine ultra detailed 16:9 top down orthographic high fantasy computer card game environment painting. A gorgeous empty ancient artisan's gaming table fills the entire frame from edge to edge. No horizon. Camera looks straight down from the ceiling. This is only the UNINTERRUPTED background texture, absolutely no cards, no text, no UI, no objects in the interior. Vast muted dark patinated deep green teal forest leather covered wooden playing surface, full bleed. Center 82 percent is EMPTY and DARK. Subtle mottled natural grain and softly lit deep pine-green leather. A ghostly embossed faint circular pattern of carved branches and a tree like a medieval antique compass rose rubbed out by years of play, very low contrast at center. Warm pools of light spill in from the outer edges, no white highlights in the interior. Only at the outermost thin extremities and four corners: gorgeous warm aged walnut wood rim, fluted worn brass slender vinework inlay, elegant hand carved intertwining roots and tiny deep green living leaf clusters at corners in the wood, one or two tiny glowing golden fireflies and small pinpoints of light, a small worn emerald gemstone nestled in engraved brass in the far upper left. Intricate rich detail relegated to the outermost 6 percent only. High-fidelity painterly PBR fantasy art, tactile surfaces, cinematic moody illumination, atmospheric warm gold and forest-green harmony, quiet magical ambience. Full bleed continuous natural artwork. No words, letters, numbers, logos, rectangular containers, card outlines, grids, game pieces, zones, lanes, cards, buttons or characters anywhere.

### The Great River

Higgsfield generated [the river landscape](../public/motion/river.mp4) with Muse Video 2.0 at 21:9. A short crossfade joins the ends of the silent loop. The [still frame](../public/art/river-dawn.webp) remains visible if playback is unavailable or the player prefers reduced motion. Streaming starts only on the active scene. Both files are included in the optional offline download.

> A seamless ambient loop, one continuous perfectly static locked-off ultra-wide landscape of a majestic winding river passing through a deep primeval high fantasy mountain valley. Painterly realism of a richly detailed oil-painted fantasy book cover brought to life. At 73% of the frame from the left: pale gold dawn reflected in a beautiful wide, gently flowing river, luminous mist drifting slowly over its surface, distant misty waterfall cascades from an ancient bridge, dramatic blue-green crags reaching to the sky behind it. Tall spruce and ancient oak boughs framing the corners, a few drifting tiny golden fireflies. The leftmost 40% is in deep dark forest shadow for negative space. Bright warm rays in the sky and on the water on the right only. Moving water ripples naturally, tiny leaf movement and subtle slow drifting fog. Absolutely locked camera, no zoom, no pan, no cuts, no narrative, no people, no text, no logos, no game interface, no borders. Beautiful quiet looping atmosphere with steady exposure, near-identical beginning and end.

## Browser verification

Start the production preview on the same address used for testing. Browser storage belongs to that origin, so switching hosts or ports creates a separate set of local saves.

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 5178
```

Run `npm run test:illustrated-journey` from a second terminal. It checks playback, reduced motion, the river video, setup navigation, playmat selection, persistence and eight viewport widths. Screenshots go to `output/illustrated-journey/`. Use `npm run test:motion` for in-game transitions and `npm run test:offline` for offline play and save recovery.

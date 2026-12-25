#!/usr/bin/env python3
"""Adds an 'About the painting' + 'Coloring ideas' block to each colouring page (idempotent).
Painting facts (size, description) are copied from the matching gallery page.  Usage: python3 scripts/add-colouring-text.py ."""
import re, os, sys, html
root = sys.argv[1] if len(sys.argv) > 1 else '.'
e = lambda s: html.escape(s, quote=False)
IDEAS = {
 'ice-melt': 'The painting is cobalt meltwater against textured white. Try cobalt, sky blue and teal for the water and leave the ice mostly white or very pale grey, with a little pale blue in the shadows. Coloring the bears in warm cream makes them stand out against the cold colors.',
 'ebb-and-flow': 'The painting has golden currents over a slate-grey ground with pale-blue pools. Try golds and ambers for the tide, slate and charcoal for the sea, and pale blue for the clouds and stars.',
 'waves': 'The painting is white forms bursting from a deep cobalt center. Try deep blue near the middle of the wave, lightening to turquoise and then white at the crest, and leave the foam and shells white or pale pink.',
 'koi': 'The painting has white and blush forms against rich crimson. Try white, blush and orange for the koi, deep reds or dark blue-greens for the water, and pinks and soft greens for the lotus and lily pads.',
 'snow-storm': 'The painting is about wind-whipped snow. Try cool whites, pale greys and icy blues, and keep a little dark grey in the owl\'s edges so it reads against the storm.',
 'sea-foam': 'The painting looks at algae-rich water from above. Try greens and blue-greens for the water and kelp, sandy browns and olive for the turtle, and white or pale aqua for the foam and bubbles.',
 'fight': 'The painting is dark force clashing with electric blue. Try one betta in electric blue and the other in a deep violet or red, against a very dark water background.',
 'milky-way': 'The painting uses dark and metallic tones in space-like swirls. Try deep navy and black for the sky, silver, gold or copper for the planets and stars, and a pale grey or blue for the whale.',
 'spring-bloom': 'The painting has swirling green and yellow textures. Try yellow-greens and leaf greens for the vines, bright yellows and pinks for the flowers, and iridescent greens and blues for the hummingbird.',
 'tidal-pool': 'The painting shows a calm pool of clear blue-green water among rugged rocks. Try blue-green water, grey and brown rocks, an orange or purple octopus, and a mix of coral colors for the starfish and anemones.',
 'fire-is-raging': 'The painting is blazing fire and wild energy. Try deep red at the edges of the flames, orange and yellow toward the center, and a gold or white-hot phoenix at the heart.',
 'spring-is-awakening': 'The painting has vibrant greens and soft pastels. Try fresh greens for the ferns, soft pinks for the cherry blossoms, and pastel blues, lilacs and yellows for the butterfly.',
 'winter-is-coming': 'The painting is chill blues and frosty whites. Try icy blues and silver for the antlers and snow, deep green for the pine, and a touch of red for the holly berries.',
}
TIPS = 'To print, use your browser\'s print option on this page, and choose A4 or US Letter. Heavy paper or card stock handles markers and watercolor pencils better than plain printer paper. Colored pencils work on any paper. A good way to start is with the largest areas in your lightest colors, then add darker colors and small details last. There is no right way to color it, and the colors suggested here are only ideas. These pages are free for personal use.'
n = 0
for slug, idea in IDEAS.items():
    g = open(os.path.join(root, 'gallery', slug + '.html'), encoding='utf-8').read()
    m = re.search(r'<main[\s\S]*?</main>', g); x = re.sub(r'<[^>]+>', ' ', m.group(0)); x = re.sub(r'\s+', ' ', html.unescape(x))
    sz = re.search(r'\d+[\d½¼¾ ]*\s*×\s*\d+[\d½¼¾ ]*\s*in', x).group(0).strip()
    d = re.search(re.escape(sz) + r'\s+(.+?)\s+Share Pinterest', x).group(1).strip()
    title = re.search(r'<h1[^>]*>([^<]*)', open(os.path.join(root, 'colouring', slug + '.html'), encoding='utf-8').read()).group(1).strip()
    blk = ('<!-- about-painting -->\n  <section><div class="wrap guide">\n'
           f'    <h2>About the painting</h2>\n'
           f'    <p>This coloring page is based on <em>{e(title)}</em>, an original painting by Kiwi that measures {e(sz)}. The gallery describes it this way: {e(d)}</p>\n'
           f'    <p><a href="/gallery/{slug}.html">See the original painting</a> to compare it with the line drawing.</p>\n'
           f'    <h2>Coloring ideas</h2>\n    <p>{e(idea)}</p>\n    <p>{e(TIPS)}</p>\n'
           '  </div></section>\n  <!-- /about-painting -->\n')
    p = os.path.join(root, 'colouring', slug + '.html'); t = open(p, encoding='utf-8').read()
    t = re.sub(r'<!-- about-painting -->[\s\S]*?<!-- /about-painting -->\n?', '', t)
    i = t.index('<section class="section-alt">'); t = t[:i] + blk + '\n  ' + t[i:]
    open(p, 'w', encoding='utf-8').write(t); n += 1
# hub
p = os.path.join(root, 'colouring', 'index.html'); t = open(p, encoding='utf-8').read()
hub = ('<!-- about-colouring -->\n  <section><div class="wrap guide">\n    <h2>About these coloring pages</h2>\n'
       '    <p>Each page here is a line drawing based on one of Kiwi\'s original paintings. They are free to print for personal use. Every page has a short note on the painting it comes from and some ideas for colors, and each links back to the original in the gallery.</p>\n'
       '    <p>The pages suit anyone who enjoys detailed coloring. They are intricate, so allow some time, and they work well with colored pencils, fine markers or watercolor pencils on heavy paper. Pick the sea, winter or spring pages if you want a theme: Sea Foam, Tidal Pool, Waves, Fight, Koi and Ebb and Flow are water pieces, Ice Melt, Snow Storm and Winter Is Coming are winter pieces, and Spring Bloom and Spring Is Awakening are spring pieces.</p>\n'
       '  </div></section>\n  <!-- /about-colouring -->\n')
t = re.sub(r'<!-- about-colouring -->[\s\S]*?<!-- /about-colouring -->\n?', '', t)
i = t.rindex('</main>'); t = t[:i] + hub + t[i:]
open(p, 'w', encoding='utf-8').write(t)
print('updated', n, 'pages + hub')

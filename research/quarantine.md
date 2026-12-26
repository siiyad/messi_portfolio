# Quarantined media

These files exist in the original project archive but are deliberately **not**
part of the canonical media manifest. They are not referenced by the build or
served by the site.

## Wrong chapter

| File | Why it was excluded |
| --- | --- |
| `public/media/bar-02.webp` | Trophy / Argentina celebration imagery, not an authentic Barcelona photograph. |
| `public/media/bar-03.webp` | Trophy / Argentina celebration imagery, not an authentic Barcelona photograph. |
| `public/media/bar-04.webp` | Trophy / Argentina celebration imagery, not an authentic Barcelona photograph. |
| `public/media/psg-05.webp` | Barcelona 6–1 PSG, 8 March 2017: Barcelona-era photograph, not PSG. |
| `public/media/psg-06.webp` | Barcelona 6–1 PSG, 8 March 2017: Barcelona-era photograph, not PSG. |
| `public/media/psg-07.webp` | Barcelona 6–1 PSG, 8 March 2017: Barcelona-era photograph, not PSG. |

## Replaced by verified media

| File | Why it was excluded |
| --- | --- |
| `public/images/goat_emblem*` | GOAT badge, outside the editorial direction and with no recorded licence. |
| `public/images/hero_portrait*` | Old Studioform hero art with no recorded licence. |
| `public/images/hero_silhouette*` | Old Studioform hero art with no recorded licence. |
| `public/images/messi_head_avatar*` | Old avatar asset with no recorded licence. |
| `public/media/crest-*` | Club marks are trademarks and add no documentary value to the V2 layouts. |
| `public/media/trophy-*.png` | Uncredited decorative renders; the verified photographs carry the story instead. |

## Rule for future additions

A file enters `src/data/media/images.ts` or `src/data/media/videos.ts` only when:

1. the subject and chapter can be identified;
2. the source and licence are recorded;
3. the file has been inspected at full size; and
4. `npm run verify:media` can verify its bytes, dimensions and hash.

When in doubt, leave the file out. An incomplete archive is better than a
mislabelled one.

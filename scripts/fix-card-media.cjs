const fs = require('fs');
const path = 'C:\\Users\\mhd siyad\\Downloads\\messi-main\\messi-main\\src\\components\\RopeCarousel\\CarouselCard.tsx';
let c = fs.readFileSync(path, 'utf8');

const startMarker = '{/* Card Media';
const endMarker = '{/* Paper texture/gloss sheen overlay */}';
const start = c.indexOf(startMarker);
const end = c.indexOf(endMarker);
if (start < 0 || end < 0) {
  console.error('markers not found', start, end);
  process.exit(1);
}

const newSection = `{/* Card Media
            Images use native lazy loading (no flash, browser-managed).
            Videos are gated behind an IntersectionObserver because a video
            element starts downloading and decoding as soon as it is mounted. */}
        {item.mediaType === 'video' ? (
          isVisible ? (
            <video
              src={item.mediaUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className={\`w-full h-full object-cover transition-transform duration-700 ease-out \${
                isHovered ? 'scale-105' : 'scale-100'
              }\`}
            />
          ) : (
            /* Placeholder so a not-yet-loaded card never shows as a black hole */
            <div className="w-full h-full bg-gradient-to-br from-neutral-800 via-neutral-900 to-black flex items-center justify-center">
              <span className="text-[10px] tracking-[0.3em] uppercase text-white/30 font-bold">
                {item.title}
              </span>
            </div>
          )
        ) : (
          <img
            src={item.mediaUrl}
            alt={item.title}
            draggable={false}
            loading="lazy"
            decoding="async"
            className={\`w-full h-full object-cover transition-transform duration-700 ease-out \${
              isHovered ? 'scale-105' : 'scale-100'
            }\`}
          />
        )}

        `;

c = c.substring(0, start) + newSection + c.substring(end);
fs.writeFileSync(path, c);
console.log('CarouselCard media section rewritten');

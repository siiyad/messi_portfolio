const fs = require('fs');
const path = 'C:\\Users\\mhd siyad\\Downloads\\messi-main\\messi-main\\src\\components\\RopeCarousel\\CarouselCard.tsx';
let c = fs.readFileSync(path, 'utf8');

// Find the section between "Card Media" and the closing )} after loading="eager"
const start = c.indexOf('{/* Card Media');
const end = c.indexOf('loading="eager"');
if (start >= 0 && end >= 0) {
  const sectionEnd = end + 15; // include loading="eager"
  const oldSection = c.substring(start, sectionEnd);
  console.log('Found section:', JSON.stringify(oldSection.substring(0, 120)));

  const newSection = `{/* Card Media \u2014 image or video (lazy loaded) */}
        {item.mediaType === 'video' ? (
          isVisible && (
            <video
              src={item.mediaUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className={\`w-full h-full object-cover transition-transform duration-700 ease-out \${isHovered ? 'scale-105' : 'scale-100'}\`}
/>
          )
        ) : (
          isVisible && (
            <img
              src={item.mediaUrl}
              alt={item.title}
              draggable={false}
              loading="lazy"
              className={\`w-full h-full object-cover transition-transform duration-700 ease-out \${isHovered ? 'scale-105' : 'scale-100'}\`}
            />
          )
        )}`;

  c = c.substring(0, start) + newSection + c.substring(sectionEnd);
  fs.writeFileSync(path, c);
  console.log('replaced!');
} else {
  console.log('not found');
}

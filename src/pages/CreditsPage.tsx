import { CHAPTER_LIST } from '../data/chapters';
import { IMAGES, getChapterImages } from '../data/media/images';
import { VIDEOS } from '../data/media/videos';
import { SITE } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';

export function CreditsPage() {
  usePageMeta({
    title: 'Credits & sources — Messi Legacy V2',
    description:
      'Provenance, licences, sources and editorial method for Messi Legacy V2, an independent documentary exhibition.',
    path: '/credits',
  });

  return (
    <div className="credits">
      <div className="container">
        <span className="eyebrow">Reference · Colophon</span>
        <h1>Credits &amp; sources.</h1>
        <p className="credits-intro">
          Messi Legacy V2 is an independent, front-end-only exhibition. It uses verified
          photographs, silent archive footage and a small set of published career records. Where
          provenance is incomplete, the limitation is stated rather than hidden.
        </p>

        <section className="credits-section" id="licences" aria-labelledby="licences-title">
          <h2 id="licences-title">Photography</h2>
          <p className="credits-prose">
            Every image below was inspected and matched to its chapter before use. Photographs of
            the wrong club or national team, duplicate files and images with no recorded source
            were excluded. Images credited as “Project archive” come from the original project’s
            media collection; their upstream rights are not fully documented, so they are not
            offered for commercial reuse.
          </p>

          {CHAPTER_LIST.map((chapter) => {
            const images = getChapterImages(chapter.id);
            return (
              <div key={chapter.id} className="credits-group">
                <h3>{chapter.name}</h3>
                <div className="credits-list">
                  {images.map((image) => (
                    <div className="credit-row" key={image.id}>
                      <span>
                        <strong>{image.caption}</strong>
                        <br />
                        {image.alt}
                      </span>
                      <span>
                        {image.credit.author}
                        <br />
                        {image.credit.license}
                      </span>
                      <a href={image.credit.sourceUrl} target="_blank" rel="noreferrer">
                        Source for {image.id}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        <section className="credits-section" aria-labelledby="video-credits-title">
          <h2 id="video-credits-title">Moving image</h2>
          <p className="credits-prose">
            All clips are silent. PSG and Inter Miami are presented photographically because no
            verified match footage was available for those chapters; no still image is presented
            as video.
          </p>
          <div className="credits-list">
            {VIDEOS.map((video) => (
              <div className="credit-row" key={video.id}>
                <span>
                  <strong>{video.title}</strong>
                  <br />
                  {video.description}
                </span>
                <span>
                  {video.credit.author}
                  <br />
                  {video.credit.license}
                </span>
                <a href={video.credit.sourceUrl} target="_blank" rel="noreferrer">
                  Source for {video.id}
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="credits-section" id="method" aria-labelledby="method-title">
          <h2 id="method-title">Editorial method</h2>
          <div className="credits-prose">
            <p>
              Career facts were checked against the published record and official competition
              sources in December 2026. The Argentina chapter closes with the 2026 World Cup final,
              the national retirement announced on 31 August 2026, and the farewell friendly
              against Benin in Buenos Aires on 6 October 2026.
            </p>
            <p>
              The archive deliberately does not invent imagery. Where the record has no verified
              footage, the chapter remains photographic. Captions identify the match, competition
              or object shown, and lightbox credits link back to the source.
            </p>
            <p>
              Last verified: 27 December 2026. This is a static, front-end 3D exhibition with no
              runtime database or server-side API.
            </p>
          </div>
        </section>

        <section className="credits-section" aria-labelledby="sources-title">
          <h2 id="sources-title">Sources</h2>
          <div className="credits-list">
            {CHAPTER_LIST.map((chapter) => (
              <div key={chapter.id}>
                <h3>{chapter.name}</h3>
                {chapter.sources.map((source) => (
                  <p className="credits-source" key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.label}
                    </a>
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="credits-section" aria-labelledby="studio-title">
          <h2 id="studio-title">Project</h2>
          <p className="credits-prose">
            Built by{' '}
            <a href={SITE.creator.url} target="_blank" rel="noreferrer">
              {SITE.creator.name}
            </a>{' '}
            as an independent editorial exhibition. Photography and footage remain the property of
            their respective rights holders and are used here under the licences recorded above.
          </p>
        </section>

        <p className="credits-count">
          {IMAGES.length} photographs · {VIDEOS.length} silent clips · 4 chapters
        </p>
      </div>
    </div>
  );
}

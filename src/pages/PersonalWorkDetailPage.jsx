import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EditorialFrame from '../components/editorial/EditorialFrame';
import ParallaxCover from '../components/editorial/ParallaxCover';
import { TextReveal, useSmoothScroll } from '../components/motion';
import Lightbox from '../components/portfolio/Lightbox';
import { buildPersonalProjects } from '../data/starterPersonalWork';
import { useDocumentMeta, usePersonalPhotos, usePersonalWork } from '../hooks';
import { isSheetsUnconfiguredError } from '../utils/sheetFields';
import './PersonalWorkDetailPage.css';

export default function PersonalWorkDetailPage() {
  const { slug } = useParams();
  const { refreshScrollTrigger } = useSmoothScroll();

  const {
    data: workData,
    loading: workLoading,
    error: workError,
    refetch: refetchWork,
  } = usePersonalWork();
  const {
    data: personalPhotosData,
    loading: photosLoading,
    error: photosError,
    refetch: refetchPhotos,
  } = usePersonalPhotos();

  const [lightboxIndex, setLightboxIndex] = useState(null);

  const showStarterProjects =
    (!workLoading && isSheetsUnconfiguredError(workError)) ||
    (!workLoading && !workError && (!Array.isArray(workData) || workData.length === 0));

  const projects = useMemo(() => {
    if (showStarterProjects) {
      return buildPersonalProjects([], []);
    }
    return buildPersonalProjects(workData, personalPhotosData);
  }, [showStarterProjects, workData, personalPhotosData]);

  const currentIndex = useMemo(() => {
    if (!projects.length) return -1;
    const idx = projects.findIndex(
      (p) => p.slug === slug || p.id.toLowerCase() === String(slug ?? '').toLowerCase()
    );
    return idx >= 0 ? idx : 0;
  }, [projects, slug]);

  const project = currentIndex >= 0 ? projects[currentIndex] : null;
  const nextProject =
    projects.length > 1 ? projects[(currentIndex + 1) % projects.length] : null;

  useDocumentMeta({
    title: project
      ? `${project.title} — Personal Work — KahaniWale`
      : 'Personal Work — KahaniWale',
    description:
      project?.description ||
      'A personal documentary photo essay by KahaniWale.',
    image: project?.coverUrl || project?.photos?.[0]?.imageUrl || '/og-image.png',
  });

  useEffect(() => {
    setLightboxIndex(null);
  }, [project]);

  const lightboxItems = useMemo(() => {
    if (!project) return [];
    return project.photos
      .filter((photo) => Boolean(photo.imageUrl))
      .map((photo, idx) => ({
        id: `${project.id}-photo-${idx}`,
        imageUrl: photo.imageUrl,
        title: photo.title,
        category: project.title,
        alt: photo.alt || photo.title || `${project.title} frame ${idx + 1}`,
      }));
  }, [project]);

  const photoToLightboxIndex = useMemo(() => {
    const map = new Map();
    let lbIdx = 0;
    if (!project) return map;
    project.photos.forEach((photo, idx) => {
      if (photo.imageUrl) {
        map.set(idx, lbIdx);
        lbIdx += 1;
      }
    });
    return map;
  }, [project]);

  useEffect(() => {
    refreshScrollTrigger();
  }, [project?.id, project?.photos?.length, refreshScrollTrigger]);

  const isLoading = workLoading || photosLoading;

  return (
    <article className="pw-detail" aria-labelledby="pw-detail-heading">
      <div className="container">
        <nav className="pw-detail__breadcrumb" aria-label="Back to Personal Work">
          <Link to="/personal-work" className="pw-detail__back">
            &larr; All Personal Work
          </Link>
        </nav>

        {isLoading && (
          <div className="pw-detail__skeleton" aria-busy="true" aria-label="Loading project">
            <div className="pw-detail__skeleton-cover" />
          </div>
        )}

        {!isLoading && (workError || photosError) && !showStarterProjects && (
          <div className="pw-detail__feedback" role="alert">
            <p>
              Couldn&rsquo;t load this project:{' '}
              {workError?.message || photosError?.message}
            </p>
            <button
              type="button"
              className="pw-detail__retry-btn"
              onClick={() => {
                refetchWork();
                refetchPhotos();
              }}
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && project && (
          <>
            <header className="pw-detail__header">
              <div className="pw-detail__header-copy">
                <TextReveal as="p" className="pw-detail__meta">
                  {[project.projectNumber, project.location, project.year]
                    .filter(Boolean)
                    .join(' · ')}
                </TextReveal>
                <TextReveal as="h1" id="pw-detail-heading" className="pw-detail__title" delay={0.05}>
                  {project.title}
                </TextReveal>
                {project.description && (
                  <p className="pw-detail__description">{project.description}</p>
                )}
              </div>

              <div className="pw-detail__cover">
                <ParallaxCover
                  src={project.coverUrl || project.photos?.[0]?.imageUrl}
                  alt={project.coverAlt || project.title}
                  plateLabel={project.projectNumber}
                  caption={project.location || project.year}
                  aspect="hero"
                  tone="green"
                  eager
                />
              </div>
            </header>

            <div className="pw-detail__gallery">
              {project.photos.map((photo, idx) => {
                const lbIdx = photoToLightboxIndex.get(idx);
                const canOpenLightbox = typeof lbIdx === 'number';
                const isWide = idx % 3 === 0;

                return (
                  <figure
                    key={`${project.id}-frame-${idx}`}
                    className={`pw-detail__frame ${isWide ? 'pw-detail__frame--wide' : ''}`}
                  >
                    {canOpenLightbox ? (
                      <button
                        type="button"
                        className="pw-detail__photo-btn"
                        onClick={() => setLightboxIndex(lbIdx)}
                        aria-label={`Open ${photo.title || `photo ${idx + 1}`} in lightbox`}
                      >
                        <EditorialFrame
                          src={photo.imageUrl}
                          alt={photo.alt || photo.title || `${project.title} frame ${idx + 1}`}
                          plateLabel={`Frame ${String(idx + 1).padStart(2, '0')}`}
                          caption={photo.title}
                          aspect={isWide ? 'landscape' : 'portrait'}
                          tone={idx % 2 === 0 ? 'linen' : 'paper'}
                        />
                      </button>
                    ) : (
                      <EditorialFrame
                        src={photo.imageUrl}
                        alt={photo.alt || photo.title || `${project.title} frame ${idx + 1}`}
                        plateLabel={`Frame ${String(idx + 1).padStart(2, '0')}`}
                        caption={photo.title}
                        aspect={isWide ? 'landscape' : 'portrait'}
                        tone={idx % 2 === 0 ? 'linen' : 'paper'}
                      />
                    )}

                    {(photo.title || photo.caption) && (
                      <figcaption className="pw-detail__caption">
                        {photo.title && (
                          <span className="pw-detail__caption-title">{photo.title}</span>
                        )}
                        {photo.caption && (
                          <span className="pw-detail__caption-note">{photo.caption}</span>
                        )}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>

            {nextProject && (
              <footer className="pw-detail__next">
                <div>
                  <p className="pw-detail__next-kicker">Next Series</p>
                  <p className="pw-detail__next-title">
                    {nextProject.projectNumber} — {nextProject.title}
                  </p>
                </div>
                <Link
                  to={`/personal-work/${nextProject.slug}`}
                  className="pw-detail__next-btn"
                >
                  Open next project &rarr;
                </Link>
              </footer>
            )}
          </>
        )}
      </div>

      <Lightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </article>
  );
}

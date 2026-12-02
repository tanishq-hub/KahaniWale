import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import ParallaxCover from '../components/editorial/ParallaxCover';
import { TextReveal, useSmoothScroll } from '../components/motion';
import { buildPersonalProjects } from '../data/starterPersonalWork';
import { useDocumentMeta, usePersonalPhotos, usePersonalWork } from '../hooks';
import { isSheetsUnconfiguredError } from '../utils/sheetFields';
import './PersonalWorkPage.css';

export default function PersonalWorkPage() {
  const { refreshScrollTrigger } = useSmoothScroll();
  const {
    data: workData,
    loading: workLoading,
    error: workError,
    refetch: refetchWork,
  } = usePersonalWork();
  const { data: personalPhotosData } = usePersonalPhotos();

  useDocumentMeta({
    title: 'Personal Work — KahaniWale',
    description:
      'Documentary photo essays and quiet non-wedding series by Prince Sharma and KahaniWale.',
  });

  const showStarterProjects =
    (!workLoading && isSheetsUnconfiguredError(workError)) ||
    (!workLoading && !workError && (!Array.isArray(workData) || workData.length === 0));

  const projects = useMemo(() => {
    if (showStarterProjects) {
      return buildPersonalProjects([], []);
    }
    return buildPersonalProjects(workData, personalPhotosData);
  }, [showStarterProjects, workData, personalPhotosData]);

  useEffect(() => {
    refreshScrollTrigger();
  }, [projects.length, refreshScrollTrigger]);

  return (
    <section className="personal-work-page" aria-labelledby="personal-work-heading">
      <div className="container">
        <header className="personal-work__header">
          <div>
            <TextReveal as="p" className="personal-work__kicker">
              04 · Off the Clock
            </TextReveal>
            <TextReveal as="h1" id="personal-work-heading" className="personal-work__title" delay={0.05}>
              Personal Work
            </TextReveal>
          </div>
          <p className="personal-work__intro">
            Smaller photo essays shot between wedding seasons — trains, early mornings, and places where nobody is getting married.
          </p>
        </header>

        {workLoading && (
          <div className="personal-work__skeleton" aria-busy="true" aria-label="Loading projects">
            <div className="personal-work__skeleton-card" />
            <div className="personal-work__skeleton-card" />
          </div>
        )}

        {!workLoading && workError && !showStarterProjects && (
          <div className="personal-work__feedback" role="alert">
            <p>Couldn&rsquo;t load personal work right now: {workError.message}</p>
            <button type="button" className="personal-work__retry-btn" onClick={refetchWork}>
              Try again
            </button>
          </div>
        )}

        {!workLoading && projects.length > 0 && (
          <div className="personal-work__list">
            {projects.map((project, index) => {
              const isEven = index % 2 === 1;
              const coverSrc = project.coverUrl || project.photos?.[0]?.imageUrl;

              return (
                <article
                  key={project.id}
                  className={`pw-project-card ${isEven ? 'pw-project-card--alt' : ''}`}
                >
                  <Link
                    to={`/personal-work/${project.slug}`}
                    className="pw-project-card__link"
                  >
                    <div className="pw-project-card__media">
                      <ParallaxCover
                        src={coverSrc}
                        alt={project.coverAlt || project.title}
                        plateLabel={project.projectNumber}
                        caption={project.location || project.year}
                        aspect="wide"
                        tone={isEven ? 'green' : 'linen'}
                        eager={index === 0}
                      />
                    </div>

                    <div className="pw-project-card__body">
                      <p className="pw-project-card__meta">
                        {[project.projectNumber, project.location, project.year]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <h2 className="pw-project-card__title">{project.title}</h2>
                      {project.description && (
                        <p className="pw-project-card__description">
                          {project.description}
                        </p>
                      )}
                      <span className="pw-project-card__cta">
                        Open series &rarr;
                      </span>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

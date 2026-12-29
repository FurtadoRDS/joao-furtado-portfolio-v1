import { projects } from '../content/profile';

export function Projects() {
  return (
    <section id="projetos" className="page-width pt-[150px] wide:pt-[120px]" aria-labelledby="projects-title">
      <h2 id="projects-title" className="-ml-[.03em] text-section">Projetos</h2>

      {projects.map((project, index) => {
        const screenOnLeft = index % 2 === 1;
        return (
          <article
            key={project.title}
            data-scene="project"
            className={`mt-[88px] flex flex-col gap-[30px] not-first-of-type:mt-[150px] wide:mt-[84px] wide:grid wide:items-start wide:gap-[52px] wide:not-first-of-type:mt-[200px] ${
              screenOnLeft ? 'wide:grid-cols-[minmax(0,860fr)_minmax(0,384fr)]' : 'wide:grid-cols-[minmax(0,384fr)_minmax(0,860fr)]'
            }`}
          >
            <figure className={screenOnLeft ? '' : 'wide:order-2'}>
              <div
                data-screen
                className="aspect-860/512 rounded-xl bg-gear px-[1.63%] pt-[1.63%] pb-[3.4%] shadow-[18px_30px_50px_-12px_rgb(20_28_24/.55)] scene:bg-transparent scene:shadow-none"
              >
                <img
                  src={project.screenshot}
                  alt={project.screenshotAlt}
                  width="1600"
                  height="900"
                  loading="lazy"
                  className="size-full rounded-[3px] object-cover scene:opacity-0"
                />
              </div>
              <figcaption className={`mt-[18px] text-[15px] text-support wide:mt-[26px] ${screenOnLeft ? '' : 'wide:text-right'}`}>
                {project.screenshotCaption}
              </figcaption>
            </figure>

            <div data-text className="flex flex-col gap-5 wide:-mt-2">
              <h3 className="text-project">{project.title}</h3>
              <p>{project.summary}</p>
              <ul className="font-semibold">
                {project.highlights.map((highlight) => (
                  <li key={highlight} className="border-t border-line py-3 first:border-t-[1.5px] first:border-ink">{highlight}</li>
                ))}
              </ul>
              <p className="text-note text-support">{project.details}</p>
              {(project.demo || project.repository) && (
                <div className="flex flex-wrap gap-x-[22px]">
                  {project.demo && <a className="text-link" href={project.demo} target="_blank" rel="noreferrer">Abrir demonstração</a>}
                  {project.repository && <a className="text-link" href={project.repository} target="_blank" rel="noreferrer">Ver código</a>}
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}

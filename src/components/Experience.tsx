import { timeline } from '../content/profile';

export function Experience() {
  return (
    <section
      id="experiencia"
      className="page-width pt-[130px] wide:grid wide:grid-cols-[minmax(0,32.4%)_minmax(0,1fr)] wide:gap-x-[5.25%] wide:pt-[clamp(140px,11.4vw,164px)]"
      aria-labelledby="experience-title"
    >
      <h2 id="experience-title" className="-ml-[.03em] text-[clamp(36px,3.9vw,56px)]">Experiência<br />e formação</h2>

      {/* O cabo passa à esquerda, com uma presilha em cada título. */}
      <ol data-scene="timeline" className="flex flex-col gap-11 pt-[clamp(52px,11vw,88px)] pl-[46px] wide:gap-14 wide:pt-2 wide:pl-0">
        {timeline.map((item) => (
          <li key={item.title}>
            <h3 className="text-item font-stretch-[115%]">{item.title}</h3>
            <p className="mt-1 text-[19px]">{item.detail}</p>
            {item.facts && (
              <div className="mt-[22px] grid gap-3.5 wide:grid-cols-2 wide:gap-x-11 wide:gap-y-6">
                {item.facts.map((fact) => (
                  <p key={fact.label}><strong>{fact.label}.</strong> {fact.text}</p>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

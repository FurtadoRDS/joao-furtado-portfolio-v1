import { profile } from '../content/profile';

export function Hero() {
  return (
    <section
      id="inicio"
      className="page-width wide:grid wide:min-h-[min(60vw,864px)] wide:grid-cols-[minmax(0,1fr)_min(358px,24.9vw)] wide:grid-rows-[auto_1fr] wide:items-start wide:gap-x-10"
    >
      {/* As letras deste título também existem em 3D, em src/scene/letters.json. */}
      <h1
        data-scene="title"
        className="relief mt-5 -ml-[.037em] text-[17.2vw] leading-[.927] tracking-[-.035em] whitespace-nowrap transition-colors duration-300 wide:mt-9 wide:text-hero scene:text-transparent scene:text-shadow-none"
      >
        Do cabo<br />ao código.
      </h1>

      <div className="mt-[clamp(36px,8vw,60px)] wide:col-start-1 wide:mt-[clamp(40px,4.44vw,64px)] wide:max-w-[min(690px,47.9vw)]">
        <p className="text-lead leading-[1.48] font-[450]">{profile.intro}</p>
        <div className="mt-[clamp(22px,2.5vw,36px)] flex flex-wrap items-center gap-2">
          <a href="#projetos" className="button min-h-[54px] bg-cable text-white hover:bg-[#b5170f]">Ver projetos</a>
          <a href="#contato" className="button min-h-[54px] px-4 font-semibold underline wide:px-6">Falar comigo</a>
        </div>
      </div>

      <div
        data-scene="portrait"
        className="relative mx-auto mt-16 aspect-square max-w-[460px] rounded-md bg-panel shadow-[0_16px_14px_-4px_rgb(20_28_24/.5)] wide:col-start-2 wide:row-span-2 wide:row-start-1 wide:mt-[46px] wide:aspect-358/456 wide:w-full scene:bg-transparent scene:shadow-none"
      >
        {/* O recorte sai um pouco por cima do quadro, então só as outras três bordas cortam a foto. */}
        <div className="absolute inset-x-0 -top-[20%] bottom-0 overflow-hidden rounded-b-md transition-opacity duration-300 scene:opacity-0">
          <img
            src={profile.portrait}
            alt={`Retrato de ${profile.name}`}
            width="1100"
            height="1100"
            fetchPriority="high"
            className="absolute -bottom-[7.8%] left-1/2 h-[104.5%] w-auto max-w-none -translate-x-1/2 wide:-bottom-[8.7%] wide:left-[53.8%] wide:h-[107.3%]"
          />
        </div>
      </div>
    </section>
  );
}

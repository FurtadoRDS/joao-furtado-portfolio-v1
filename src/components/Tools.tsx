import { toolGroups, toolUses } from '../content/profile';
import type { ToolUse } from '../content/profile';

const toolCount = toolGroups.reduce((total, group) => total + group.tools.length, 0);

interface ToolsProps {
  selected: ToolUse;
  onSelect: (use: ToolUse) => void;
}

export function Tools({ selected, onSelect }: ToolsProps) {
  return (
    <section id="ferramentas" className="page-width pt-[120px] wide:pt-[clamp(110px,9vw,130px)]" aria-labelledby="tools-title">
      <h2 id="tools-title" className="-ml-[.03em] text-section">Ferramentas</h2>
      <p className="mt-[22px] text-[20px]">São {toolCount}, uma por porta. Escolha um projeto e veja quais eu usei nele.</p>

      <div className="mt-[22px] grid grid-cols-2 gap-2 wide:flex wide:flex-wrap wide:gap-2.5" role="group" aria-label="Mostrar o que usei em">
        {toolUses.map((use) => (
          <button
            key={use.name}
            type="button"
            aria-pressed={use === selected}
            onClick={() => onSelect(use)}
            className="min-h-12 rounded-md border-[1.5px] border-ink px-2 text-note font-semibold hover:bg-ink/8 aria-pressed:bg-ink aria-pressed:text-white wide:px-5 wide:text-[17px]"
          >
            {use.name}
          </button>
        ))}
      </div>

      <ul
        data-scene="ports"
        className="mt-16 grid auto-rows-[83px] grid-cols-4 gap-1.5 rounded-lg bg-gear p-3 text-[14px] leading-[1.1] font-[650] font-stretch-[82%] wide:mt-[62px] wide:auto-rows-[119px] wide:grid-cols-12 wide:gap-x-2 wide:gap-y-[30px] wide:px-10 wide:pt-[52px] wide:pb-8 scene:bg-transparent"
      >
        {toolGroups.flatMap((group) =>
          group.tools.map((tool, index) => (
            <li key={tool} className="port wide:gap-2 scene:opacity-0" data-used={selected.tools.includes(tool)}>
              <span className="grid h-[34px] w-full place-items-center rounded-[3px] bg-label text-center wide:h-[38px]">{tool}</span>
              {selected.tools.includes(tool) && <span className="sr-only">, usada em {selected.name}</span>}
              {index === 0 && (
                <span
                  data-group
                  aria-hidden="true"
                  className="absolute -top-6 left-0 hidden font-medium whitespace-nowrap text-[#c9cfcb] font-stretch-100% in-[li:nth-child(12n)]:right-0 in-[li:nth-child(12n)]:left-auto wide:block"
                >
                  {group.title}
                </span>
              )}
            </li>
          )),
        )}
      </ul>
    </section>
  );
}

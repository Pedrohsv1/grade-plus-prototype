import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"
import { ArrowUpRight } from "lucide-react"
import { HalftoneArtwork } from "./HalftoneArtwork"
import { SearchFilterBar, type SearchFilters } from "./SearchFilterBar"

interface HomeDiscoveryProps {
  filters: SearchFilters
  onUpdateFilters: (next: Partial<SearchFilters>) => void
  onOpenExplorer: (override?: Partial<SearchFilters>) => void
}

const WORKLOADS = [
  { value: "30", label: "30H", hours: 30 },
  { value: "60", label: "60 H", hours: 60 },
  { value: "120", label: "120 H", hours: 120 },
  { value: "240", label: "240 H", hours: 240 },
]

export function HomeDiscovery({
  filters,
  onUpdateFilters,
  onOpenExplorer,
}: HomeDiscoveryProps) {
  const activeWorkload = filters.workload ? [String(filters.workload)] : ["60"]

  return (
    <div className="gp-home-shell">
      <div className="gp-home-inner">
        <header className="gp-home-hero">
          <h1>
            Bem vindo a matrícula on-line,
            <br />
            Vamos organizar suas <span className="gp-underline">Matérias</span>.
          </h1>
        </header>

        <SearchFilterBar
          filters={filters}
          onChange={onUpdateFilters}
          onSubmit={() => onOpenExplorer()}
          showSubmitArrow
        />

        <div className="gp-bento-grid">
          <button
            type="button"
            className="gp-bento-card"
            onClick={() =>
              onOpenExplorer({ preset: "obrigatorias", workload: null })
            }
          >
            <div className="gp-bento-art-wrap">
              <HalftoneArtwork variant="campus" className="gp-bento-canvas" />
            </div>
            <div className="gp-bento-copy">
              <h2>
                <span>Obrigatórias por curso</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </h2>
              <p>Matérias obrigatórias filtradas pelo seu curso atual</p>
            </div>
          </button>

          <button
            type="button"
            className="gp-bento-card"
            onClick={() => onOpenExplorer({ preset: "amadas", workload: null })}
          >
            <div className="gp-bento-art-wrap">
              <HalftoneArtwork variant="heart" className="gp-bento-canvas" />
            </div>
            <div className="gp-bento-copy">
              <h2>
                <span>As mais amadas</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </h2>
              <p>
                As matérias com as melhores avaliações e maior quantidade de
                comentários
              </p>
            </div>
          </button>

          <button
            type="button"
            className="gp-bento-card"
            onClick={() =>
              onOpenExplorer({ preset: "acirradas", workload: null })
            }
          >
            <div className="gp-bento-art-wrap">
              <HalftoneArtwork variant="crowd" className="gp-bento-canvas" />
            </div>
            <div className="gp-bento-copy">
              <h2>
                <span>Mais acirradas</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </h2>
              <p>Alto número de solicitações... cuidado aqui em!</p>
            </div>
          </button>

          <div className="gp-bento-card gp-bento-workload-card">
            <ToggleGroup
              className="gp-workload-grid"
              aria-label="Filtrar por carga horária"
              value={activeWorkload}
              onValueChange={(nextValues) => {
                const picked = nextValues[0]
                if (!picked) {
                  onUpdateFilters({ workload: null })
                  return
                }
                const hours = Number(picked)
                onOpenExplorer({ workload: hours, preset: "all" })
              }}
            >
              {WORKLOADS.map((item) => (
                <Toggle
                  key={item.value}
                  value={item.value}
                  className="gp-workload-tile"
                  aria-label={`Carga horária ${item.hours} horas`}
                >
                  {item.label}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
        </div>
      </div>
    </div>
  )
}

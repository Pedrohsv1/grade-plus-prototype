import type { FormEvent } from "react"
import { Button } from "@ui-sdk/react/button"
import { Input } from "@ui-sdk/react/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select"
import {
  ArrowDown,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Hourglass,
  MapPin,
  Search,
  X,
} from "lucide-react"
import {
  COURSE_OPTIONS,
  DEPARTMENT_OPTIONS,
  SCHEDULE_CODE_OPTIONS,
  SEMESTER_OPTIONS,
  SHIFT_OPTIONS,
} from "../data/mockData"

export interface SearchFilters {
  query: string
  course: string
  semester: string
  department: string
  shift: string
  scheduleCode: string
  workload: number | null
  preset: "all" | "obrigatorias" | "amadas" | "acirradas"
}

interface SearchFilterBarProps {
  filters: SearchFilters
  onChange: (next: Partial<SearchFilters>) => void
  onSubmit?: () => void
  showSubmitArrow?: boolean
  compact?: boolean
}

export function SearchFilterBar({
  filters,
  onChange,
  onSubmit,
  showSubmitArrow = false,
  compact = false,
}: SearchFilterBarProps) {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit?.()
  }

  return (
    <form
      className={`gp-search-box ${compact ? "is-compact" : ""}`}
      onSubmit={handleFormSubmit}
      role="search"
      aria-label="Buscar matérias e filtros"
    >
      <div className="gp-search-input-row">
        <Search size={16} className="gp-search-icon" aria-hidden="true" />
        <Input
          className="gp-search-input"
          aria-label="Buscar matéria ou professor"
          placeholder="Digite o nome da matéria e professor"
          value={filters.query}
          onValueChange={(value) => onChange({ query: value })}
        />
        {filters.query && (
          <Button
            className="gp-search-clear"
            aria-label="Limpar busca"
            onClick={() => onChange({ query: "" })}
          >
            <X size={14} aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="gp-filter-bar">
        <div className="gp-filter-pills">
          <Select
            items={COURSE_OPTIONS}
            value={filters.course}
            onValueChange={(value) => onChange({ course: value ?? "todos" })}
          >
            <SelectTrigger
              className={`gp-filter-trigger ${filters.course !== "todos" ? "is-active" : ""}`}
              aria-label="Filtrar por curso"
            >
              <MapPin size={13} className="gp-filter-icon" aria-hidden="true" />
              <SelectValue />
              <ChevronDown size={12} className="gp-filter-chevron" aria-hidden="true" />
            </SelectTrigger>
            <SelectContent className="gp-select-content" sideOffset={6}>
              {COURSE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="gp-select-item">
                  <span>{opt.label}</span>
                  <SelectItemIndicator className="gp-select-check">
                    <Check size={13} aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={SEMESTER_OPTIONS}
            value={filters.semester}
            onValueChange={(value) => onChange({ semester: value ?? "todos" })}
          >
            <SelectTrigger
              className={`gp-filter-trigger ${filters.semester !== "todos" ? "is-active" : ""}`}
              aria-label="Filtrar por semestre"
            >
              <Calendar size={13} className="gp-filter-icon" aria-hidden="true" />
              <SelectValue />
              <ChevronDown size={12} className="gp-filter-chevron" aria-hidden="true" />
            </SelectTrigger>
            <SelectContent className="gp-select-content" sideOffset={6}>
              {SEMESTER_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="gp-select-item">
                  <span>{opt.label}</span>
                  <SelectItemIndicator className="gp-select-check">
                    <Check size={13} aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={DEPARTMENT_OPTIONS}
            value={filters.department}
            onValueChange={(value) => onChange({ department: value ?? "todos" })}
          >
            <SelectTrigger
              className={`gp-filter-trigger ${filters.department !== "todos" ? "is-active" : ""}`}
              aria-label="Filtrar por departamento"
            >
              <Building2 size={13} className="gp-filter-icon" aria-hidden="true" />
              <SelectValue />
              <ChevronDown size={12} className="gp-filter-chevron" aria-hidden="true" />
            </SelectTrigger>
            <SelectContent className="gp-select-content" sideOffset={6}>
              {DEPARTMENT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="gp-select-item">
                  <span>{opt.label}</span>
                  <SelectItemIndicator className="gp-select-check">
                    <Check size={13} aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={SHIFT_OPTIONS}
            value={filters.shift}
            onValueChange={(value) => onChange({ shift: value ?? "todos" })}
          >
            <SelectTrigger
              className={`gp-filter-trigger ${filters.shift !== "todos" ? "is-active" : ""}`}
              aria-label="Filtrar por turno de horários"
            >
              <Hourglass size={13} className="gp-filter-icon" aria-hidden="true" />
              <SelectValue />
              <ChevronDown size={12} className="gp-filter-chevron" aria-hidden="true" />
            </SelectTrigger>
            <SelectContent className="gp-select-content" sideOffset={6}>
              {SHIFT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="gp-select-item">
                  <span>{opt.label}</span>
                  <SelectItemIndicator className="gp-select-check">
                    <Check size={13} aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={SCHEDULE_CODE_OPTIONS}
            value={filters.scheduleCode}
            onValueChange={(value) => onChange({ scheduleCode: value ?? "todos" })}
          >
            <SelectTrigger
              className={`gp-filter-trigger ${filters.scheduleCode !== "todos" ? "is-active" : ""}`}
              aria-label="Filtrar por código de horário"
            >
              <Hourglass size={13} className="gp-filter-icon" aria-hidden="true" />
              <SelectValue />
              <ChevronDown size={12} className="gp-filter-chevron" aria-hidden="true" />
            </SelectTrigger>
            <SelectContent className="gp-select-content" sideOffset={6}>
              {SCHEDULE_CODE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="gp-select-item">
                  <span>{opt.label}</span>
                  <SelectItemIndicator className="gp-select-check">
                    <Check size={13} aria-hidden="true" />
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {showSubmitArrow && (
          <Button
            type="submit"
            className="gp-search-submit-circle"
            aria-label="Explorar matérias com os filtros selecionados"
          >
            <ArrowDown size={16} aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  )
}

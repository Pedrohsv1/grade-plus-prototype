import { useMemo, useState } from "react"
import { Button } from "@ui-sdk/react/button"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronsUpDown,
  MapPin,
  Minus,
  Plus,
  Star,
  Users,
} from "lucide-react"
import { getSectionConflictInfo, type ClassSection } from "../data/mockData"
import { SearchFilterBar, type SearchFilters } from "./SearchFilterBar"
import { TimetableGrid } from "./TimetableGrid"

interface CourseExplorerProps {
  allSections: ClassSection[]
  enrolledIds: string[]
  filters: SearchFilters
  timetableMode: "docked" | "split"
  onUpdateFilters: (next: Partial<SearchFilters>) => void
  onToggleSection: (section: ClassSection) => void
  onToggleTimetableMode: () => void
  onBackHome: () => void
}

function getDotClass(percent: number): string {
  if (percent >= 85) return "dot-green"
  if (percent >= 65) return "dot-yellow"
  return "dot-red"
}

interface CourseGroup {
  courseCode: string
  courseName: string
  semester: number
  category: "Obrigatórias" | "Optativas"
  sections: ClassSection[]
}

interface SemesterGroup {
  semester: number
  courses: CourseGroup[]
}

interface CategoryBlock {
  id: string
  title: string
  semesters: SemesterGroup[] | null
  rankedCourses: CourseGroup[] | null
}

function groupSectionsIntoCourses(sections: ClassSection[]): CourseGroup[] {
  const map = new Map<string, CourseGroup>()

  for (const section of sections) {
    const existing = map.get(section.courseCode)
    if (existing) {
      existing.sections.push(section)
    } else {
      map.set(section.courseCode, {
        courseCode: section.courseCode,
        courseName: section.courseName,
        semester: section.semester,
        category: section.category,
        sections: [section],
      })
    }
  }

  return Array.from(map.values())
}

function groupCoursesBySemester(courses: CourseGroup[]): SemesterGroup[] {
  const map = new Map<number, CourseGroup[]>()

  for (const course of courses) {
    const existing = map.get(course.semester)
    if (existing) {
      existing.push(course)
    } else {
      map.set(course.semester, [course])
    }
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([semester, list]) => ({ semester, courses: list }))
}

export function CourseExplorer({
  allSections,
  enrolledIds,
  filters,
  timetableMode,
  onUpdateFilters,
  onToggleSection,
  onToggleTimetableMode,
  onBackHome,
}: CourseExplorerProps) {
  const [closedCategories, setClosedCategories] = useState<Record<string, boolean>>({})
  const [expandedSectionIds, setExpandedSectionIds] = useState<string[]>([
    "imd003-t01",
  ])
  const [hoveredSection, setHoveredSection] = useState<ClassSection | null>(null)
  const [inspectedSection, setInspectedSection] = useState<ClassSection | null>(
    () => allSections.find((s) => s.id === "imd003-t02") ?? null
  )

  const enrolledSet = useMemo(() => new Set(enrolledIds), [enrolledIds])

  const enrolledSections = useMemo(
    () => allSections.filter((s) => enrolledSet.has(s.id)),
    [allSections, enrolledSet]
  )

  const filteredSections = useMemo(() => {
    const q = filters.query.trim().toLowerCase()

    const matches = allSections.filter((section) => {
      if (q) {
        const hay = `${section.courseCode} ${section.courseName} ${section.professor} ${section.sectionLabel}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      if (filters.course !== "todos" && section.courseProgram !== filters.course) {
        return false
      }
      if (
        filters.semester !== "todos" &&
        String(section.semester) !== filters.semester
      ) {
        return false
      }
      if (
        filters.department !== "todos" &&
        section.department !== filters.department
      ) {
        return false
      }
      if (filters.shift !== "todos" && section.shift !== filters.shift) {
        return false
      }
      if (
        filters.scheduleCode !== "todos" &&
        !section.scheduleCode.includes(filters.scheduleCode)
      ) {
        return false
      }
      if (filters.workload && section.workload !== filters.workload) {
        return false
      }
      if (filters.preset === "obrigatorias" && section.category !== "Obrigatórias") {
        return false
      }
      return true
    })

    if (filters.preset === "amadas") {
      return [...matches].sort((a, b) => b.rating - a.rating)
    }
    if (filters.preset === "acirradas") {
      return [...matches].sort((a, b) => b.enrolledCount - a.enrolledCount)
    }
    return matches
  }, [allSections, filters])

  const categoryBlocks = useMemo<CategoryBlock[]>(() => {
    if (filteredSections.length === 0) return []

    if (filters.preset === "amadas" || filters.preset === "acirradas") {
      const title =
        filters.preset === "amadas" ? "As mais amadas" : "Mais acirradas"
      return [
        {
          id: filters.preset,
          title,
          semesters: null,
          rankedCourses: groupSectionsIntoCourses(filteredSections),
        },
      ]
    }

    const workloadSuffix = filters.workload ? ` · ${filters.workload}H` : ""
    const categories: Array<"Obrigatórias" | "Optativas"> = [
      "Obrigatórias",
      "Optativas",
    ]

    const blocks: CategoryBlock[] = []
    for (const category of categories) {
      const categorySections = filteredSections.filter(
        (section) => section.category === category
      )
      if (categorySections.length === 0) continue

      const courses = groupSectionsIntoCourses(categorySections)
      blocks.push({
        id: category,
        title: `${category}${workloadSuffix}`,
        semesters: groupCoursesBySemester(courses),
        rankedCourses: null,
      })
    }

    return blocks
  }, [filteredSections, filters.preset, filters.workload])

  const toggleExpandRow = (id: string, open: boolean) => {
    setExpandedSectionIds((prev) =>
      open ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((item) => item !== id)
    )
  }

  const hasActiveFilters =
    filters.query !== "" ||
    filters.course !== "todos" ||
    filters.semester !== "todos" ||
    filters.shift !== "todos" ||
    filters.scheduleCode !== "todos" ||
    filters.workload !== null ||
    filters.preset !== "all"

  const renderCourseGroup = (group: CourseGroup, showSemesterTag = false) => (
    <section key={group.courseCode} className="gp-course-group">
      <header className="gp-course-group-header">
        {showSemesterTag && (
          <span className="gp-semester-tag">{group.semester}° semestre</span>
        )}
        <div className="gp-course-title-row">
          <span className="gp-course-code">{group.courseCode}</span>
          <h2 className="gp-course-name">{group.courseName}</h2>
        </div>
      </header>

      <div className="gp-section-list">
        {group.sections.map((section) => {
                        const conflictInfo = getSectionConflictInfo(
                          section,
                          enrolledSections
                        )
                        const isEnrolled = conflictInfo.action === "remove"
                        const isReplace = conflictInfo.action === "replace"
                        const isExpanded = expandedSectionIds.includes(section.id)

                        const actionLabel = isEnrolled
                          ? `Remover ${section.courseCode} ${section.sectionLabel} da grade`
                          : isReplace
                            ? `${conflictInfo.reasonText} por ${section.courseCode} ${section.sectionLabel}`
                            : `Adicionar ${section.courseCode} ${section.sectionLabel} à grade`

                        return (
                          <Collapsible
                            key={section.id}
                            className={`gp-section-card ${isEnrolled ? "is-enrolled" : ""} ${isReplace ? "is-replace" : ""} ${isExpanded ? "is-expanded" : ""}`}
                            open={isExpanded}
                            onOpenChange={(open) =>
                              toggleExpandRow(section.id, open)
                            }
                          >
                            <div
                              className="gp-section-row"
                              onClick={(event) => {
                                const target = event.target as HTMLElement
                                if (
                                  target.closest(
                                    "button, a, input, select, textarea"
                                  )
                                ) {
                                  return
                                }
                                toggleExpandRow(section.id, !isExpanded)
                              }}
                              onMouseEnter={() => {
                                setHoveredSection(section)
                                setInspectedSection(section)
                              }}
                              onMouseLeave={() =>
                                setHoveredSection((prev) =>
                                  prev?.id === section.id ? null : prev
                                )
                              }
                            >
                              <div className="gp-section-left">
                                <Button
                                  className={`gp-section-action-btn ${
                                    isEnrolled
                                      ? "is-remove"
                                      : isReplace
                                        ? "is-replace"
                                        : "is-add"
                                  }`}
                                  title={conflictInfo.reasonText ?? actionLabel}
                                  aria-label={actionLabel}
                                  onClick={(event) => {
                                    event.stopPropagation()
                                    onToggleSection(section)
                                  }}
                                >
                                  {isEnrolled ? (
                                    <Minus size={13} aria-hidden="true" />
                                  ) : isReplace ? (
                                    <ArrowLeftRight size={13} aria-hidden="true" />
                                  ) : (
                                    <Plus size={13} aria-hidden="true" />
                                  )}
                                </Button>

                                <span className="gp-section-label">
                                  {section.sectionLabel}
                                </span>
                                <span className="gp-section-prof">
                                  {section.professor}
                                </span>
                                <span
                                  className="gp-metric-dot-pair"
                                  title="Índice de aprovação histórica"
                                >
                                  <span
                                    className={`gp-dot ${getDotClass(section.professorApproval)}`}
                                  />
                                  <span>{section.professorApproval}%</span>
                                </span>
                              </div>

                              <div className="gp-section-right">
                                <span className="gp-schedule-text">
                                  <span className="is-muted">
                                    {section.daysLabel}
                                  </span>{" "}
                                  <strong>{section.timeRangeLabel}</strong>
                                </span>

                                <span
                                  className="gp-metric-dot-pair"
                                  title="Chance estimada de matrícula"
                                >
                                  <span>
                                    {timetableMode === "split"
                                      ? `${section.chancePercent.toFixed(1).replace(".", ",")}%`
                                      : `${section.chancePercent}%`}
                                  </span>
                                  <span
                                    className={`gp-dot ${getDotClass(section.chancePercent)}`}
                                  />
                                </span>

                                <span className="gp-enrolled-badge">
                                  {section.enrolledCount} inscritos
                                </span>

                                <CollapsibleTrigger
                                  className="gp-row-expand-trigger"
                                  aria-label={`Ver detalhes de ${section.courseCode} ${section.sectionLabel}`}
                                >
                                  <ChevronsUpDown size={14} aria-hidden="true" />
                                </CollapsibleTrigger>
                              </div>
                            </div>

                            <CollapsiblePanel className="gp-section-details">
                              <div className="gp-section-details-inner">
                                {isReplace && conflictInfo.reasonText && (
                                  <div className="gp-replace-notice">
                                    <span className="gp-replace-dot" aria-hidden="true" />
                                    <span>{conflictInfo.reasonText}</span>
                                  </div>
                                )}

                                <p className="gp-section-summary">
                                  {section.summary}
                                </p>

                                <div className="gp-section-meta-grid">
                                  <span className="gp-meta-chip">
                                    <MapPin size={12} aria-hidden="true" />
                                    {section.room}
                                  </span>
                                  <span className="gp-meta-chip">
                                    <Users size={12} aria-hidden="true" />
                                    {section.capacity} vagas · código{" "}
                                    {section.scheduleCode}
                                  </span>
                                  <span className="gp-meta-chip">
                                    <Star size={12} aria-hidden="true" />
                                    Nota {section.rating.toFixed(1)} ({section.reviewsCount}{" "}
                                    avaliações) · {section.workload}H
                                  </span>
                                </div>

                                {section.prerequisites.length > 0 && (
                                  <div className="gp-prereqs">
                                    <span className="gp-prereqs-label">
                                      Pré-requisitos:
                                    </span>
                                    <span>{section.prerequisites.join(" • ")}</span>
                                  </div>
                                )}
                              </div>
                            </CollapsiblePanel>
                          </Collapsible>
                        )
        })}
      </div>
    </section>
  )

  return (
    <div
      className={`gp-explorer-layout ${timetableMode === "split" ? "is-split" : "is-docked"}`}
    >
      <div className="gp-explorer-main">
        <div className="gp-explorer-sticky-header">
          <div className="gp-explorer-top-controls">
            <Button
              className="gp-back-home-btn"
              onClick={onBackHome}
              aria-label="Voltar para a tela inicial de descoberta"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Início</span>
            </Button>

            {hasActiveFilters && (
              <Button
                className="gp-clear-filters-btn"
                onClick={() =>
                  onUpdateFilters({
                    query: "",
                    course: "todos",
                    semester: "todos",
                    department: "IMD/UFRN",
                    shift: "todos",
                    scheduleCode: "todos",
                    workload: null,
                    preset: "all",
                  })
                }
              >
                Limpar filtros
              </Button>
            )}
          </div>

          <SearchFilterBar
            filters={filters}
            onChange={onUpdateFilters}
            compact
          />
        </div>

        {categoryBlocks.length === 0 ? (
          <div className="gp-empty-state">
            <p>Nenhuma turma encontrada com os filtros atuais.</p>
            <Button
              className="gp-btn-secondary"
              onClick={() =>
                onUpdateFilters({
                  query: "",
                  course: "todos",
                  semester: "todos",
                  department: "todos",
                  shift: "todos",
                  scheduleCode: "todos",
                  workload: null,
                  preset: "all",
                })
              }
            >
              Mostrar todas as matérias
            </Button>
          </div>
        ) : (
          <div className="gp-category-list">
            {categoryBlocks.map((block) => {
              const isOpen = !closedCategories[block.id]

              return (
                <Collapsible
                  key={block.id}
                  className="gp-category-collapsible"
                  open={isOpen}
                  onOpenChange={(open) =>
                    setClosedCategories((prev) => ({
                      ...prev,
                      [block.id]: !open,
                    }))
                  }
                >
                  <CollapsibleTrigger className="gp-category-header">
                    <span>{block.title}</span>
                    <ChevronsUpDown size={15} aria-hidden="true" />
                  </CollapsibleTrigger>

                  <CollapsiblePanel className="gp-category-panel">
                    {block.semesters ? (
                      <div className="gp-semester-groups">
                        {block.semesters.map((semesterGroup) => (
                          <div
                            key={semesterGroup.semester}
                            className="gp-semester-group"
                          >
                            <span className="gp-semester-tag">
                              {semesterGroup.semester}° semestre
                            </span>
                            <div className="gp-course-groups">
                              {semesterGroup.courses.map((group) =>
                                renderCourseGroup(group, false)
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="gp-course-groups">
                        {block.rankedCourses?.map((group) =>
                          renderCourseGroup(group, true)
                        )}
                      </div>
                    )}
                  </CollapsiblePanel>
                </Collapsible>
              )
            })}
          </div>
        )}
      </div>

      <div
        className={`gp-timetable-dock ${timetableMode === "split" ? "is-split" : "is-docked"}`}
      >
        <TimetableGrid
          enrolledSections={enrolledSections}
          previewSection={hoveredSection}
          footerSection={inspectedSection}
          mode={timetableMode}
          onToggleMode={onToggleTimetableMode}
          onSelectCellSection={(section) => {
            setInspectedSection(section)
            toggleExpandRow(section.id, true)
          }}
          onToggleSection={onToggleSection}
        />
      </div>
    </div>
  )
}

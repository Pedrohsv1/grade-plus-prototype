import { Button } from "@ui-sdk/react/button"
import { ArrowLeftRight, ChevronsUpDown, Minus, Plus } from "lucide-react"
import {
  DAYS,
  getSectionConflictInfo,
  TIME_SLOTS,
  type ClassSection,
  type DayKey,
} from "../data/mockData"

interface TimetableGridProps {
  enrolledSections: ClassSection[]
  previewSection: ClassSection | null
  mode: "docked" | "split"
  onToggleMode: () => void
  onSelectCellSection?: (section: ClassSection) => void
  onToggleSection?: (section: ClassSection) => void
}

function getDotClass(percent: number): string {
  if (percent >= 85) return "dot-green"
  if (percent >= 65) return "dot-yellow"
  return "dot-red"
}

export function TimetableGrid({
  enrolledSections,
  previewSection,
  mode,
  onToggleMode,
  onSelectCellSection,
  onToggleSection,
}: TimetableGridProps) {
  const enrolledMap = new Map<string, ClassSection>()
  for (const section of enrolledSections) {
    for (const slot of section.slots) {
      enrolledMap.set(`${slot.day}-${slot.slotId}`, section)
    }
  }

  const previewSlots = new Set<string>()
  if (previewSection) {
    for (const slot of previewSection.slots) {
      previewSlots.add(`${slot.day}-${slot.slotId}`)
    }
  }

  const previewConflictInfo = previewSection
    ? getSectionConflictInfo(previewSection, enrolledSections)
    : null
  const previewReplaceIds = new Set(
    previewConflictInfo?.toReplace.map((item) => item.id) ?? []
  )

  const slotsToRender =
    mode === "docked"
      ? TIME_SLOTS.filter((slot) => slot.shift === "manha")
      : TIME_SLOTS

  const isPreviewEnrolled = previewConflictInfo?.action === "remove"

  const activeFooterSection = previewSection ?? enrolledSections[0] ?? null
  const activeFooterConflict = activeFooterSection
    ? getSectionConflictInfo(activeFooterSection, enrolledSections)
    : null

  const renderSlotGroup = (shift: "manha" | "tarde" | "noite") => {
    const groupSlots = slotsToRender.filter((s) => s.shift === shift)
    if (groupSlots.length === 0) return null

    return (
      <div key={shift} className="gp-timetable-group">
        {groupSlots.map((slot) => (
          <div key={slot.id} className="gp-timetable-row">
            <span className="gp-timetable-time">{slot.time}</span>
            {DAYS.map((day: DayKey) => {
              const key = `${day}-${slot.id}`
              const enrolled = enrolledMap.get(key)
              const isPreview = previewSlots.has(key)
              const willBeReplaced = Boolean(
                enrolled && previewReplaceIds.has(enrolled.id)
              )

              if (enrolled && willBeReplaced) {
                return (
                  <button
                    key={key}
                    type="button"
                    className="gp-timetable-cell is-replace-target"
                    title={
                      previewConflictInfo?.reasonText ??
                      `Será substituída por ${previewSection?.courseCode}`
                    }
                    onClick={() => onSelectCellSection?.(enrolled)}
                  >
                    <span>{enrolled.courseCode}</span>
                  </button>
                )
              }

              if (enrolled) {
                return (
                  <button
                    key={key}
                    type="button"
                    className="gp-timetable-cell is-enrolled"
                    title={`${enrolled.courseCode} — ${enrolled.courseName} (${enrolled.professor})`}
                    onClick={() => onSelectCellSection?.(enrolled)}
                  >
                    <span>{enrolled.courseCode}</span>
                  </button>
                )
              }

              if (isPreview && !isPreviewEnrolled) {
                return (
                  <div
                    key={key}
                    className="gp-timetable-cell is-preview"
                    aria-label={`Prévia de ${previewSection?.courseCode} em ${day} ${slot.time}`}
                  />
                )
              }

              return <div key={key} className="gp-timetable-cell" />
            })}
          </div>
        ))}
      </div>
    )
  }

  return (
    <section
      className={`gp-timetable-card ${mode === "split" ? "is-split" : "is-docked"}`}
      aria-label="Grade de horários"
    >
      <div className="gp-timetable-header">
        <div className="gp-timetable-days-header">
          <span className="gp-timetable-corner" aria-hidden="true" />
          {DAYS.map((day) => (
            <span key={day} className="gp-timetable-day">
              {day}
            </span>
          ))}
        </div>

        <Button
          className="gp-timetable-expand-btn"
          aria-label={
            mode === "docked"
              ? "Expandir grade para visualização completa ao lado"
              : "Recolher grade para visualização compacta"
          }
          onClick={onToggleMode}
        >
          <ChevronsUpDown size={14} aria-hidden="true" />
        </Button>
      </div>

      <div className="gp-timetable-body">
        {renderSlotGroup("manha")}
        {mode === "split" && renderSlotGroup("tarde")}
        {mode === "split" && renderSlotGroup("noite")}
      </div>

      {mode === "split" && activeFooterSection && activeFooterConflict && (
        <div className="gp-timetable-footer-preview">
          <div className="gp-timetable-preview-top">
            <Button
              className={`gp-section-action-btn ${
                activeFooterConflict.action === "remove"
                  ? "is-remove"
                  : activeFooterConflict.action === "replace"
                    ? "is-replace"
                    : "is-add"
              }`}
              title={activeFooterConflict.reasonText ?? undefined}
              aria-label={
                activeFooterConflict.action === "remove"
                  ? `Remover ${activeFooterSection.courseCode} ${activeFooterSection.sectionLabel}`
                  : activeFooterConflict.action === "replace"
                    ? `${activeFooterConflict.reasonText} por ${activeFooterSection.courseCode} ${activeFooterSection.sectionLabel}`
                    : `Adicionar ${activeFooterSection.courseCode} ${activeFooterSection.sectionLabel}`
              }
              onClick={() => onToggleSection?.(activeFooterSection)}
            >
              {activeFooterConflict.action === "remove" ? (
                <Minus size={12} aria-hidden="true" />
              ) : activeFooterConflict.action === "replace" ? (
                <ArrowLeftRight size={12} aria-hidden="true" />
              ) : (
                <Plus size={12} aria-hidden="true" />
              )}
            </Button>
            <span className="gp-preview-code">{activeFooterSection.sectionLabel}</span>
            <span className="gp-preview-prof">{activeFooterSection.professor}</span>
            <span className="gp-metric-dot-pair">
              <span
                className={`gp-dot ${getDotClass(activeFooterSection.professorApproval)}`}
              />
              <span>{activeFooterSection.professorApproval}%</span>
            </span>
          </div>

          <div className="gp-timetable-preview-bottom">
            <span className="gp-schedule-text">
              <span className="is-muted">{activeFooterSection.daysLabel}</span>{" "}
              <strong>{activeFooterSection.timeRangeLabel}</strong>
            </span>
            <span className="gp-metric-dot-pair">
              <span>
                {activeFooterSection.chancePercent.toFixed(1).replace(".", ",")}%
              </span>
              <span
                className={`gp-dot ${getDotClass(activeFooterSection.chancePercent)}`}
              />
            </span>
            <span className="gp-enrolled-badge">
              {activeFooterSection.enrolledCount} inscritos
            </span>
          </div>

          {activeFooterConflict.action === "replace" &&
            activeFooterConflict.reasonText && (
              <div className="gp-replace-notice is-compact">
                <ArrowLeftRight size={12} aria-hidden="true" />
                <span>{activeFooterConflict.reasonText}</span>
              </div>
            )}
        </div>
      )}
    </section>
  )
}

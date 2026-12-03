import { useState } from "react"
import { Button } from "@ui-sdk/react/button"
import { ArrowLeftRight, ChevronsUpDown, Minus, Plus } from "lucide-react"
import {
  DAYS,
  getSectionConflictInfo,
  TIME_SLOTS,
  type ClassSection,
  type DayKey,
  type ShiftKey,
} from "../data/mockData"

type TimetableShiftFilter = "todos" | ShiftKey

const DOCKED_SHIFT_TABS: Array<{ value: ShiftKey; label: string }> = [
  { value: "manha", label: "Manhã" },
  { value: "tarde", label: "Tarde" },
  { value: "noite", label: "Noite" },
]

const SPLIT_SHIFT_TABS: Array<{ value: TimetableShiftFilter; label: string }> = [
  { value: "todos", label: "Todos" },
  { value: "manha", label: "Manhã" },
  { value: "tarde", label: "Tarde" },
  { value: "noite", label: "Noite" },
]

interface TimetableGridProps {
  enrolledSections: ClassSection[]
  previewSection: ClassSection | null
  footerSection?: ClassSection | null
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
  footerSection,
  mode,
  onToggleMode,
  onSelectCellSection,
  onToggleSection,
}: TimetableGridProps) {
  const [footerHovered, setFooterHovered] = useState(false)
  const [dockedShift, setDockedShift] = useState<ShiftKey>("manha")
  const [splitShift, setSplitShift] = useState<TimetableShiftFilter>("todos")

  const enrolledMap = new Map<string, ClassSection>()
  for (const section of enrolledSections) {
    for (const slot of section.slots) {
      enrolledMap.set(`${slot.day}-${slot.slotId}`, section)
    }
  }

  const activeFooterSection =
    previewSection ?? footerSection ?? enrolledSections[0] ?? null
  const activeFooterConflict = activeFooterSection
    ? getSectionConflictInfo(activeFooterSection, enrolledSections)
    : null

  const effectivePreviewSection =
    previewSection ?? (footerHovered ? activeFooterSection : null)

  const previewSlots = new Set<string>()
  if (effectivePreviewSection) {
    for (const slot of effectivePreviewSection.slots) {
      previewSlots.add(`${slot.day}-${slot.slotId}`)
    }
  }

  const previewConflictInfo = effectivePreviewSection
    ? getSectionConflictInfo(effectivePreviewSection, enrolledSections)
    : null
  const previewReplaceIds = new Set(
    previewConflictInfo?.toReplace.map((item) => item.id) ?? []
  )

  const activeShift: TimetableShiftFilter =
    mode === "docked" ? dockedShift : splitShift

  const slotsToRender =
    activeShift === "todos"
      ? TIME_SLOTS
      : TIME_SLOTS.filter((slot) => slot.shift === activeShift)

  const isPreviewRemove = previewConflictInfo?.action === "remove"

  const renderSlotGroup = (shift: ShiftKey) => {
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
              const willBeRemoved = Boolean(
                enrolled &&
                  isPreviewRemove &&
                  effectivePreviewSection?.id === enrolled.id
              )
              const willBeReplaced = Boolean(
                enrolled && previewReplaceIds.has(enrolled.id)
              )
              const isSameTimeReplace = Boolean(
                enrolled && willBeReplaced && isPreview
              )

              if (enrolled && isSameTimeReplace) {
                return (
                  <button
                    key={key}
                    type="button"
                    className="gp-timetable-cell is-replace-overlap"
                    title={`Conflito no mesmo horário: substitui ${enrolled.courseCode} por ${effectivePreviewSection?.courseCode}`}
                    onClick={() => onSelectCellSection?.(enrolled)}
                  >
                    <span>{enrolled.courseCode}</span>
                  </button>
                )
              }

              if (enrolled && (willBeRemoved || willBeReplaced)) {
                return (
                  <button
                    key={key}
                    type="button"
                    className="gp-timetable-cell is-remove-target"
                    title={
                      willBeRemoved
                        ? `Remover ${enrolled.courseCode} (${enrolled.sectionLabel}) da grade`
                        : (previewConflictInfo?.reasonText ??
                          `Será substituída por ${effectivePreviewSection?.courseCode}`)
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

              if (isPreview && !isPreviewRemove) {
                return (
                  <div
                    key={key}
                    className="gp-timetable-cell is-preview"
                    aria-label={`Prévia de ${effectivePreviewSection?.courseCode} em ${day} ${slot.time}`}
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
      <div className="gp-timetable-toolbar">
        <div
          className="gp-shift-segmented"
          role="group"
          aria-label="Filtrar turno exibido na grade"
        >
          {(mode === "docked" ? DOCKED_SHIFT_TABS : SPLIT_SHIFT_TABS).map(
            (tab) => {
              const isSelected = activeShift === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  className={`gp-shift-segment ${isSelected ? "is-active" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (mode === "docked") {
                      setDockedShift(tab.value as ShiftKey)
                    } else {
                      setSplitShift(tab.value)
                    }
                  }}
                >
                  {tab.label}
                </button>
              )
            }
          )}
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

      <div className="gp-timetable-header">
        <div className="gp-timetable-days-header">
          <span className="gp-timetable-corner" aria-hidden="true" />
          {DAYS.map((day) => (
            <span key={day} className="gp-timetable-day">
              {day}
            </span>
          ))}
        </div>
      </div>

      <div className="gp-timetable-body">
        {renderSlotGroup("manha")}
        {renderSlotGroup("tarde")}
        {renderSlotGroup("noite")}
      </div>

      {mode === "split" && activeFooterSection && activeFooterConflict && (
        <div
          className="gp-timetable-footer-preview"
          onMouseEnter={() => setFooterHovered(true)}
          onMouseLeave={() => setFooterHovered(false)}
        >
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
                <span className="gp-replace-dot" aria-hidden="true" />
                <span>{activeFooterConflict.reasonText}</span>
              </div>
            )}
        </div>
      )}
    </section>
  )
}

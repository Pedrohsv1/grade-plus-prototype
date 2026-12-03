import { useEffect, useMemo, useState } from "react"
import {
  createToaster,
  Toast,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast"
import { AuthFlow } from "./components/AuthFlow"
import { CourseExplorer } from "./components/CourseExplorer"
import { HomeDiscovery } from "./components/HomeDiscovery"
import type { SearchFilters } from "./components/SearchFilterBar"
import { Sidebar } from "./components/Sidebar"
import {
  getSectionConflictInfo,
  INITIAL_SCHEDULES,
  MOCK_SECTIONS,
  type ClassSection,
  type SavedSchedule,
} from "./data/mockData"

const DEFAULT_FILTERS: SearchFilters = {
  query: "",
  course: "todos",
  semester: "todos",
  department: "IMD/UFRN",
  shift: "todos",
  scheduleCode: "todos",
  workload: null,
  preset: "all",
}

const MIN_FONT_SCALE = 0.85
const MAX_FONT_SCALE = 1.3
const FONT_SCALE_STEP = 0.075

export function App() {
  const [toaster] = useState(() => createToaster())
  useEffect(() => () => toaster.dismiss(), [toaster])

  const [fontScale, setFontScale] = useState(1)
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--gp-font-scale",
      String(fontScale)
    )
    return () => {
      document.documentElement.style.removeProperty("--gp-font-scale")
    }
  }, [fontScale])

  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [schedules, setSchedules] = useState<SavedSchedule[]>(INITIAL_SCHEDULES)
  const [activeScheduleId, setActiveScheduleId] = useState<string>("grade-4")
  const [workspaceView, setWorkspaceView] = useState<"home" | "explorer">("home")
  const [timetableMode, setTimetableMode] = useState<"docked" | "split">(() =>
    typeof window !== "undefined" && window.innerWidth >= 1480 ? "split" : "docked"
  )
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS)

  const handleIncreaseFont = () => {
    setFontScale((prev) =>
      Math.min(MAX_FONT_SCALE, Number((prev + FONT_SCALE_STEP).toFixed(3)))
    )
  }

  const handleDecreaseFont = () => {
    setFontScale((prev) =>
      Math.max(MIN_FONT_SCALE, Number((prev - FONT_SCALE_STEP).toFixed(3)))
    )
  }

  const notify = (title: string, description?: string) => {
    toaster(title, { description })
  }

  const activeSchedule = useMemo(
    () =>
      schedules.find((s) => s.id === activeScheduleId) ?? schedules[0],
    [schedules, activeScheduleId]
  )

  const handleUpdateFilters = (next: Partial<SearchFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }))
  }

  const handleOpenExplorer = (override?: Partial<SearchFilters>) => {
    if (override) {
      setFilters((prev) => ({
        ...prev,
        ...override,
        semester: override.preset || override.workload ? "todos" : prev.semester,
      }))
    }
    setWorkspaceView("explorer")
  }

  const handleSelectSchedule = (id: string) => {
    setActiveScheduleId(id)
    const found = schedules.find((s) => s.id === id)
    if (found) {
      setWorkspaceView("explorer")
    }
  }

  const handleToggleStar = (id: string) => {
    setSchedules((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, starred: !item.starred } : item
      )
    )
  }

  const handleRenameSchedule = (id: string, name: string) => {
    setSchedules((prev) =>
      prev.map((item) => (item.id === id ? { ...item, name } : item))
    )
    notify("Grade atualizada", `Renomeada para "${name}".`)
  }

  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => {
      if (prev.length <= 1) return prev
      const remaining = prev.filter((item) => item.id !== id)
      if (activeScheduleId === id && remaining[0]) {
        setActiveScheduleId(remaining[0].id)
      }
      return remaining
    })
    notify("Grade removida")
  }

  const handleCreateSchedule = (name: string) => {
    const id = `grade-${Date.now()}`
    setSchedules((prev) => [...prev, { id, name, starred: false, sectionIds: [] }])
    setActiveScheduleId(id)
    setWorkspaceView("home")
    notify("Nova grade criada", `"${name}" pronta para organizar suas matérias.`)
  }

  const handleToggleSection = (section: ClassSection) => {
    if (!activeSchedule) return

    const enrolledSections = MOCK_SECTIONS.filter((s) =>
      activeSchedule.sectionIds.includes(s.id)
    )
    const conflictInfo = getSectionConflictInfo(section, enrolledSections)

    if (conflictInfo.action === "remove") {
      setSchedules((prev) =>
        prev.map((item) =>
          item.id === activeSchedule.id
            ? {
                ...item,
                sectionIds: item.sectionIds.filter((sid) => sid !== section.id),
              }
            : item
        )
      )
      notify(
        `${section.courseCode} removida`,
        `${section.sectionLabel} foi removida de ${activeSchedule.name}.`
      )
      return
    }

    if (conflictInfo.action === "replace") {
      const replaceIds = new Set(conflictInfo.toReplace.map((item) => item.id))
      const replacedSummary = conflictInfo.toReplace
        .map((item) => `${item.courseCode} (${item.sectionLabel})`)
        .join(" e ")

      setSchedules((prev) =>
        prev.map((item) =>
          item.id === activeSchedule.id
            ? {
                ...item,
                sectionIds: [
                  ...item.sectionIds.filter((sid) => !replaceIds.has(sid)),
                  section.id,
                ],
              }
            : item
        )
      )
      notify(
        `${section.courseCode} substituída`,
        `${section.courseCode} (${section.sectionLabel}) substituiu ${replacedSummary}.`
      )
      return
    }

    setSchedules((prev) =>
      prev.map((item) =>
        item.id === activeSchedule.id
          ? { ...item, sectionIds: [...item.sectionIds, section.id] }
          : item
      )
    )
    notify(
      `${section.courseCode} adicionada`,
      `${section.sectionLabel} (${section.daysLabel} ${section.timeRangeLabel}) adicionada à grade.`
    )
  }

  return (
    <>
      {!user ? (
        <AuthFlow
          onAuthenticated={(authUser) => {
            setUser(authUser)
            setWorkspaceView("home")
          }}
          onNotify={notify}
        />
      ) : (
        <div className="gp-app-shell">
          <Sidebar
            schedules={schedules}
            activeScheduleId={activeSchedule?.id ?? ""}
            userName={user.name}
            fontScale={fontScale}
            canIncreaseFont={fontScale < MAX_FONT_SCALE}
            canDecreaseFont={fontScale > MIN_FONT_SCALE}
            onIncreaseFont={handleIncreaseFont}
            onDecreaseFont={handleDecreaseFont}
            onSelectSchedule={handleSelectSchedule}
            onToggleStar={handleToggleStar}
            onRenameSchedule={handleRenameSchedule}
            onDeleteSchedule={handleDeleteSchedule}
            onCreateSchedule={handleCreateSchedule}
            onGoHome={() => setWorkspaceView("home")}
            onLogout={() => {
              setUser(null)
              notify("Sessão encerrada", "Até logo!")
            }}
          />

          <main className="gp-workspace-surface">
            {workspaceView === "home" ? (
              <HomeDiscovery
                filters={filters}
                onUpdateFilters={handleUpdateFilters}
                onOpenExplorer={handleOpenExplorer}
              />
            ) : (
              <CourseExplorer
                allSections={MOCK_SECTIONS}
                enrolledIds={activeSchedule?.sectionIds ?? []}
                filters={filters}
                timetableMode={timetableMode}
                onUpdateFilters={handleUpdateFilters}
                onToggleSection={handleToggleSection}
                onToggleTimetableMode={() =>
                  setTimetableMode((prev) =>
                    prev === "docked" ? "split" : "docked"
                  )
                }
                onBackHome={() => setWorkspaceView("home")}
              />
            )}
          </main>
        </div>
      )}

      <ToastRegion toaster={toaster} className="gp-toast-region">
        {() => (
          <Toast className="gp-toast">
            <ToastTitle className="gp-toast-title" />
            <ToastDescription className="gp-toast-desc" />
          </Toast>
        )}
      </ToastRegion>
    </>
  )
}

export default App

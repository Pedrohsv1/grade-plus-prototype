import { useState, type FormEvent } from "react"
import { Button } from "@ui-sdk/react/button"
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import { Toggle } from "@ui-sdk/react/toggle"
import { LogOut, Plus, SquarePen, Star, Trash2, X } from "lucide-react"
import type { SavedSchedule } from "../data/mockData"

interface SidebarProps {
  schedules: SavedSchedule[]
  activeScheduleId: string
  userName: string
  fontScale: number
  canIncreaseFont: boolean
  canDecreaseFont: boolean
  onIncreaseFont: () => void
  onDecreaseFont: () => void
  onSelectSchedule: (id: string) => void
  onToggleStar: (id: string) => void
  onRenameSchedule: (id: string, name: string) => void
  onDeleteSchedule: (id: string) => void
  onCreateSchedule: (name: string) => void
  onGoHome: () => void
  onLogout: () => void
}

export function Sidebar({
  schedules,
  activeScheduleId,
  userName,
  fontScale,
  canIncreaseFont,
  canDecreaseFont,
  onIncreaseFont,
  onDecreaseFont,
  onSelectSchedule,
  onToggleStar,
  onRenameSchedule,
  onDeleteSchedule,
  onCreateSchedule,
  onGoHome,
  onLogout,
}: SidebarProps) {
  const [editingSchedule, setEditingSchedule] = useState<SavedSchedule | null>(null)
  const [editName, setEditName] = useState("")
  const [creatingOpen, setCreatingOpen] = useState(false)
  const [newGradeName, setNewGradeName] = useState("")

  const openEditDialog = (schedule: SavedSchedule) => {
    setEditingSchedule(schedule)
    setEditName(schedule.name)
  }

  const handleSaveRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingSchedule) return
    const trimmed = editName.trim()
    if (trimmed) {
      onRenameSchedule(editingSchedule.id, trimmed)
    }
    setEditingSchedule(null)
  }

  const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = newGradeName.trim() || `Grade ${schedules.length + 1}`
    onCreateSchedule(trimmed)
    setNewGradeName("")
    setCreatingOpen(false)
  }

  const fontScalePercent = Math.round(fontScale * 100)

  return (
    <aside className="gp-sidebar" aria-label="Grades salvas">
      <nav className="gp-sidebar-list" aria-label="Lista de grades">
        {schedules.map((schedule) => {
          const isActive = schedule.id === activeScheduleId
          return (
            <div
              key={schedule.id}
              className={`gp-sidebar-item ${isActive ? "is-active" : ""}`}
            >
              <button
                type="button"
                className="gp-sidebar-item-main"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelectSchedule(schedule.id)}
              >
                <span className="gp-sidebar-item-label">{schedule.name}</span>
              </button>

              <div className="gp-sidebar-item-actions">
                <Toggle
                  className="gp-star-toggle"
                  pressed={schedule.starred}
                  onPressedChange={() => onToggleStar(schedule.id)}
                  aria-label={
                    schedule.starred
                      ? `Remover estrela de ${schedule.name}`
                      : `Favoritar ${schedule.name}`
                  }
                >
                  <Star
                    size={13}
                    fill={schedule.starred ? "#facc15" : "none"}
                    stroke={schedule.starred ? "#facc15" : "currentColor"}
                    aria-hidden="true"
                  />
                </Toggle>

                <Button
                  className="gp-sidebar-icon-btn"
                  aria-label={`Editar grade ${schedule.name}`}
                  onClick={() => openEditDialog(schedule)}
                >
                  <SquarePen size={13} aria-hidden="true" />
                </Button>
              </div>
            </div>
          )
        })}

        <Button
          className="gp-sidebar-add-btn"
          onClick={() => {
            setNewGradeName(`Grade ${schedules.length + 1}`)
            setCreatingOpen(true)
          }}
        >
          <Plus size={14} aria-hidden="true" />
          <span>Nova grade</span>
        </Button>
      </nav>

      <div className="gp-sidebar-footer">
        <button
          type="button"
          className="gp-user-pill"
          onClick={onGoHome}
          title="Voltar para o início"
        >
          <span className="gp-brand-mark" aria-hidden="true">
            G
          </span>
          <span className="gp-user-name">{userName}</span>
        </button>

        <div className="gp-sidebar-footer-actions">
          <div
            className="gp-font-scale-controls"
            role="group"
            aria-label="Tamanho da fonte"
          >
            <Button
              className="gp-font-scale-btn"
              disabled={!canDecreaseFont}
              aria-label={`Diminuir tamanho da fonte (atual ${fontScalePercent}%)`}
              title={`Diminuir fonte (${fontScalePercent}%)`}
              onClick={onDecreaseFont}
            >
              A--
            </Button>
            <Button
              className="gp-font-scale-btn"
              disabled={!canIncreaseFont}
              aria-label={`Aumentar tamanho da fonte (atual ${fontScalePercent}%)`}
              title={`Aumentar fonte (${fontScalePercent}%)`}
              onClick={onIncreaseFont}
            >
              A++
            </Button>
          </div>

          <Button
            className="gp-logout-btn"
            aria-label="Sair da conta"
            onClick={onLogout}
          >
            <LogOut size={14} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Rename / Delete Schedule Dialog */}
      <Dialog
        open={editingSchedule !== null}
        onOpenChange={(open) => {
          if (!open) setEditingSchedule(null)
        }}
      >
        <DialogBackdrop className="gp-dialog-backdrop" />
        <DialogContent className="gp-dialog-content">
          <div className="gp-dialog-header">
            <div>
              <DialogTitle className="gp-dialog-title">Editar grade</DialogTitle>
              <DialogDescription className="gp-dialog-desc">
                Renomeie ou remova esta simulação de matrícula.
              </DialogDescription>
            </div>
            <DialogClose className="gp-dialog-close" aria-label="Fechar">
              <X size={16} aria-hidden="true" />
            </DialogClose>
          </div>

          <form onSubmit={handleSaveRename} className="gp-dialog-form">
            <Field name="schedule-name" className="gp-field">
              <FieldLabel className="gp-label">Nome da grade</FieldLabel>
              <Input
                className="gp-input"
                value={editName}
                onValueChange={setEditName}
                placeholder="Ex: Engenharia de software"
              />
            </Field>

            <div className="gp-dialog-actions">
              {editingSchedule && schedules.length > 1 && (
                <Button
                  className="gp-btn-danger"
                  onClick={() => {
                    onDeleteSchedule(editingSchedule.id)
                    setEditingSchedule(null)
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Excluir</span>
                </Button>
              )}
              <div className="gp-dialog-actions-right">
                <DialogClose className="gp-btn-secondary">Cancelar</DialogClose>
                <Button type="submit" className="gp-btn-primary gp-btn-compact">
                  Salvar
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* New Schedule Dialog */}
      <Dialog open={creatingOpen} onOpenChange={setCreatingOpen}>
        <DialogBackdrop className="gp-dialog-backdrop" />
        <DialogContent className="gp-dialog-content">
          <div className="gp-dialog-header">
            <div>
              <DialogTitle className="gp-dialog-title">Criar nova grade</DialogTitle>
              <DialogDescription className="gp-dialog-desc">
                Crie um novo plano para comparar combinações de horários.
              </DialogDescription>
            </div>
            <DialogClose className="gp-dialog-close" aria-label="Fechar">
              <X size={16} aria-hidden="true" />
            </DialogClose>
          </div>

          <form onSubmit={handleCreateSubmit} className="gp-dialog-form">
            <Field name="new-schedule-name" className="gp-field">
              <FieldLabel className="gp-label">Nome da grade</FieldLabel>
              <Input
                className="gp-input"
                value={newGradeName}
                onValueChange={setNewGradeName}
                placeholder="Ex: Semestre 2026.2"
              />
            </Field>

            <div className="gp-dialog-actions">
              <div className="gp-dialog-actions-right">
                <DialogClose className="gp-btn-secondary">Cancelar</DialogClose>
                <Button type="submit" className="gp-btn-primary gp-btn-compact">
                  Criar grade
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </aside>
  )
}

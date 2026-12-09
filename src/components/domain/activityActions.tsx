import {
  Archive,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  Pencil,
  RotateCcw,
  Trash2,
  type LucideIcon,
} from 'lucide-react'
import type { Activity, SessionRole } from '@/types'

export type ActivityActionId =
  | 'view'
  | 'edit'
  | 'review'
  | 'history'
  | 'archive'
  | 'unpublish'
  | 'reactivate'
  | 'delete'

export interface ActivityAction {
  id: ActivityActionId
  label: string
  icon: LucideIcon
  destructive?: boolean
}

const ACTIONS: Record<ActivityActionId, ActivityAction> = {
  view: { id: 'view', label: 'Visualizar', icon: Eye },
  edit: { id: 'edit', label: 'Editar', icon: Pencil },
  review: { id: 'review', label: 'Revisar', icon: ClipboardCheck },
  history: { id: 'history', label: 'Visualizar histórico', icon: Clock },
  archive: { id: 'archive', label: 'Arquivar', icon: Archive },
  unpublish: { id: 'unpublish', label: 'Despublicar', icon: EyeOff },
  reactivate: { id: 'reactivate', label: 'Reativar', icon: RotateCcw },
  delete: { id: 'delete', label: 'Excluir definitivamente', icon: Trash2, destructive: true },
}

export function getActivityActions(activity: Pick<Activity, 'status'>, role: SessionRole): ActivityAction[] {
  const isAdmin = role === 'admin'
  const ids: ActivityActionId[] = (() => {
    switch (activity.status) {
      case 'rascunho':
        return ['edit', 'history', ...(isAdmin ? (['archive'] as const) : [])]
      case 'em_revisao':
        return [isAdmin ? 'review' : 'view', 'history']
      case 'devolvida':
        return ['edit', 'history']
      case 'publicada':
        return ['view', 'history', ...(isAdmin ? (['unpublish', 'archive'] as const) : [])]
      case 'arquivada':
        return ['view', 'history', ...(isAdmin ? (['reactivate', 'delete'] as const) : [])]
    }
  })()
  return ids.map((id) => ACTIONS[id])
}

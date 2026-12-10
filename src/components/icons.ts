import { BarChart3, Bot, BriefcaseBusiness, ChartNoAxesCombined, Database, FileText, GraduationCap, Handshake, Headset, Laptop, Layers, Lightbulb, ListChecks, Mail, Megaphone, MessageSquare, NotebookPen, Presentation, Scale, ShoppingCart, Sparkles, Users, Video } from 'lucide-react'
import type { App, RoleId } from '../data/types'

export const roleIcons = {
  leadership: BriefcaseBusiness, sales: Handshake, marketing: Megaphone,
  finance: ChartNoAxesCombined, hr: Users, it: Laptop,
  support: Headset, compliance: Scale, product: Lightbulb,
  procurement: ShoppingCart, learning: GraduationCap, 'data-intelligence': Database,
} satisfies Record<RoleId, typeof BriefcaseBusiness>

export const appIcons = {
  'Copilot Chat': MessageSquare, Teams: Video, Outlook: Mail, Word: FileText, Excel: BarChart3,
  PowerPoint: Presentation, 'Copilot Pages': Layers, 'Copilot Agents': Bot, OneNote: NotebookPen,
  'Microsoft 365 Copilot': Sparkles, 'Copilot Studio': Bot, Cowork: ListChecks,
} satisfies Record<App, typeof BriefcaseBusiness>

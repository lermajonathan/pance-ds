/* Spanish text for the template previews on the docs site. The recipes themselves ship with English text. */
import type { dashboardText } from './dashboard'
import type { listText } from './list'
import type { detailText } from './detail'
import type { settingsText } from './settings'
import type { createText } from './create'
import type { signInText } from './sign-in'

export const dashboardEs: typeof dashboardText = {
  title: 'Resumen',
  description: 'Cómo les fue a tus streams esta semana.',
  period: 'Últimos 7 días',
  export: 'Exportar',
  numbers: 'Esta semana',
  vsBefore: 'frente a la semana anterior',
  events: 'Eventos',
  errors: 'Tasa de errores',
  streams: 'Streams activos',
  chart: 'Eventos por día',
  days: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'],
  series: 'Eventos',
  table: 'Streams con más eventos',
  stream: 'Stream',
  region: 'Región',
  count: 'Eventos',
  footer: 'Las cifras se actualizan cada minuto.',
}

export const listEs: typeof listText = {
  title: 'Streams',
  description: 'Todos los streams de este espacio de trabajo.',
  create: 'Nuevo stream',
  filters: 'Filtros',
  region: 'Región',
  allRegions: 'Todas las regiones',
  status: 'Estado',
  allStatuses: 'Todos los estados',
  flowing: 'Fluyendo',
  paused: 'En pausa',
  table: 'Todos los streams',
  search: 'Buscar streams',
  name: 'Nombre',
  emptyTitle: 'Aún no hay streams',
  emptyText: 'Crea un stream para empezar a enviar eventos.',
  errorTitle: 'No se pudieron cargar los streams',
  errorText: 'Revisa tu conexión y vuelve a intentarlo.',
  retry: 'Reintentar',
}

export const detailEs: typeof detailText = {
  team: 'Equipo',
  name: 'Ana Gómez',
  description: 'Equipo de pagos, Bogotá.',
  edit: 'Editar',
  contact: 'Contacto y rol',
  details: [['Correo', 'ana@example.com'], ['Rol', 'Admin'], ['Equipo', 'Pagos'], ['Desde', 'marzo de 2025']],
  activity: 'Actividad reciente',
  events: ['Pausó el stream de facturación', 'Invitó a Luis Pérez', 'Cambió la retención de checkout a 30 días'],
  times: ['Hace 2 horas', 'Ayer', 'El lunes'],
  summary: 'Resumen del perfil',
  role: 'Admin',
  status: 'Activa',
}

export const settingsEs: typeof settingsText = {
  title: 'Ajustes',
  description: 'Elige cómo te avisa este espacio de trabajo cuando algo cambia.',
  cancel: 'Cancelar',
  save: 'Guardar cambios',
  notifications: 'Notificaciones',
  email: 'Correo',
  emailHint: 'Un mensaje cuando un stream se detiene.',
  inApp: 'En la app',
  inAppHint: 'Una marca en la campana por cada alerta.',
  digest: 'Resumen semanal',
  digestHint: 'Cada lunes, la semana en cifras.',
  privacy: 'Privacidad',
  share: 'Compartir datos de uso',
  shareHint: 'Nos ayuda a mejorar el producto. No se envía el contenido de los eventos.',
}

export const createEs: typeof createText = {
  streams: 'Streams',
  title: 'Nuevo stream',
  description: 'Un stream recoge los eventos de una fuente.',
  cancel: 'Cancelar',
  create: 'Crear stream',
  form: 'Datos del stream',
  name: 'Nombre',
  nameHint: 'Letras minúsculas, números y guiones.',
  nameError: 'Ponle un nombre al stream.',
  region: 'Región',
  retention: 'Retención en días',
  retentionHint: 'De 1 a 90 días.',
}

export const signInEs: typeof signInText = {
  brand: 'Pance',
  title: 'Inicia sesión',
  description: 'Usa el correo con el que te registraste.',
  email: 'Correo',
  password: 'Contraseña',
  submit: 'Entrar',
  forgot: '¿Olvidaste tu contraseña?',
  footer: '¿Necesitas una cuenta? Pídesela a un admin de tu espacio de trabajo.',
}

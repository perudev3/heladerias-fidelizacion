export const money = v => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(v || 0))
export const dateTime = v => v ? new Date(v).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' }) : '—'
const labels = {
  active: 'Activo', inactive: 'Inactivo', completed: 'Completado',
  business_admin: 'Administrador', manager: 'Encargado', staff: 'Empleado', superadmin: 'Superadministrador',
  amount: 'Por importe', purchase: 'Por compra', quantity: 'Por cantidad', product: 'Por productos',
  purchase_earned: 'Compra', reward_redeemed: 'Canje', remainder_transfer: 'Saldo transferido',
  manual_adjustment: 'Ajuste', purchase_reversed: 'Compra anulada',
}
export const label = v => labels[v] || v || '—'
export const initial = v => String(v || '?').trim().charAt(0).toUpperCase()

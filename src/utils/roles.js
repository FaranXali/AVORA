export function formatRoleLabel(role) {
  switch (role) {
    case 'ADMIN':
      return 'Admin'
    case 'MARKETING_MANAGER':
      return 'Marketing Manager'
    case 'SALES_REP':
      return 'Sales Rep'
    default:
      return role || 'Member'
  }
}

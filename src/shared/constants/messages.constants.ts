/**
 * Centralized application messages.
 * Facilitates future internationalization.
 */
export const Messages = {
  Auth: {
    LOGIN_SUCCESS: 'Inicio de sesión exitoso',
    LOGOUT_SUCCESS: 'Sesión cerrada exitosamente',
    REGISTER_SUCCESS: 'Usuario registrado exitosamente',
    INVALID_CREDENTIALS: 'Credenciales incorrectas',
    USER_INACTIVE: 'Usuario inactivo',
    USER_NOT_FOUND: 'Usuario no encontrado',
    UNAUTHORIZED: 'No autorizado',
    TOKEN_INVALID: 'Token inválido o expirado',
    TOKEN_BLACKLISTED: 'Token ha sido invalidado',
    TOKEN_REFRESHED: 'Token renovado exitosamente',
    USERNAME_TAKEN: (username: string) =>
      `El nombre de usuario '${username}' ya está en uso`,
  },

  Products: {
    CREATED: 'Producto creado exitosamente',
    UPDATED: 'Producto actualizado exitosamente',
    DELETED: 'Producto eliminado exitosamente',
    FOUND: 'Producto encontrado',
    LISTED: (n: number) => `${n} producto(s) encontrado(s)`,
    NOT_FOUND: (id: number) => `Producto con ID ${id} no encontrado`,
    STATS_RETRIEVED: 'Estadísticas del catálogo obtenidas',
  },

  Categories: {
    CREATED: 'Categoría creada exitosamente',
    UPDATED: 'Categoría actualizada exitosamente',
    DELETED: 'Categoría eliminada exitosamente',
    FOUND: 'Categoría encontrada',
    LISTED: (n: number) => `${n} categoría(s) encontrada(s)`,
    NOT_FOUND: (id: number) => `Categoría con ID ${id} no encontrada`,
    NAME_TAKEN: (name: string) =>
      `La categoría '${name}' ya existe`,
  },

  General: {
    OPERATION_SUCCESS: 'Operación exitosa',
    INTERNAL_ERROR: 'Error interno del servidor',
  },
} as const;

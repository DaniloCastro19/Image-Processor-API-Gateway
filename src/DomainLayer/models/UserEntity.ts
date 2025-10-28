/**
 * Representa a un usuario del sistema.
 * @typedef {object} UserEntity
 * @property {string} id UUID del usuario.
 * @property {string} username Nombre de usuario (único).
 * @property {string} email Correo del usuario (único).
 * @property {string} password Hash de contraseña.
 * @property {Date} createdAt Fecha de creación.
 */
export interface UserEntity {
    readonly id: string;
    readonly username: string;
    readonly email: string;
    readonly password: string;
    readonly createdAt: Date;
}

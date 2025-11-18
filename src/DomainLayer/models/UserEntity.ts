/**
 * Represents a system user.
 * @typedef {object} UserEntity
 * @property {string} id User UUID.
 * @property {string} username Unique username.
 * @property {string} email Unique user email.
 * @property {string} password Password hash.
 * @property {Date} createdAt Creation date.
 */
export interface UserEntity {
    readonly id: string;
    readonly username: string;
    readonly email: string;
    readonly password: string;
    readonly createdAt: Date;
}

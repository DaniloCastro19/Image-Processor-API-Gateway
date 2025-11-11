/**
 * Processing batch.
 * @typedef {object} BatchEntity
 * @property {string} id
 * @property {string} categoryId  UUID of the category (consistent naming)
 * @property {Date} createdAt
 * @property {string} operation
 */
export interface BatchEntity {
    readonly id: string;
    readonly categoryId: string;
    readonly createdAt: Date;
    readonly operation: string;
}

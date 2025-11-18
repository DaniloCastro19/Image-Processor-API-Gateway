/**
 * Processing batch.
 * @typedef {object} BatchEntity
 * @property {string} id
 * @property {string} projectId  UUID of the project (consistent naming)
 * @property {Date} createdAt
 * @property {string} operation
 */
export interface BatchEntity {
    readonly id: string;
    readonly projectId: string;
    readonly createdAt: Date;
    readonly operation: string;
}


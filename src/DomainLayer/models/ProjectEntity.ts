/**
 * Image category created by a user.
 * @typedef {object} ProjectEntity
 * @property {string} id UUID.
 * @property {string} userId UUID of the owner.
 * @property {string} name Display name of the category.
 */
export interface ProjectEntity {
    readonly id: string;
    readonly userId: string;  
    readonly name: string;
}


/**
 * Categoría de imágenes creada por un usuario.
 * @typedef {object} CategoryEntity
 * @property {string} id UUID.
 * @property {string} userId UUID del propietario.
 * @property {string} name Nombre visible de la categoría.
 */
export interface CategoryEntity {
    readonly id: string;
    readonly userId: string;
    readonly name: string;
}

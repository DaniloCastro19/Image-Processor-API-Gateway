/**
 * Solicitud de procesamiento de imagen.
 * @typedef {object} ImageRequestEntity
 * @property {string} id UUID.
 * @property {string} userId UUID del autor de la solicitud.
 * @property {string} batchId UUID del lote.
 * @property {string} signedUrl URL firmada del archivo fuente.
 * @property {string} processingMetadata Metadatos (string plano por ahora).
 * @property {Date} timestamp Fecha/hora de la solicitud.
 */
export interface ImageRequestEntity {
    readonly id: string;
    readonly userId: string;
    readonly batchId: string;
    readonly signedUrl: string;
    readonly processingMetadata: string;
    readonly timestamp: Date;
}

export interface ImageRequestReadModel {
  id: string;
  signedUrl: string;
  userId: string;
  batchId: string;
  processingMetadata: string | null;
  timestamp: Date;
}

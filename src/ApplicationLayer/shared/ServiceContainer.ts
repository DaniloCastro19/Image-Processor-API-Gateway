import { ImageService } from "../services/ImageService";

export class ServiceContainer {

    // Services
    private static imageService: ImageService;
    
    public static async inittialize(): Promise<void> {
        this.imageService = new ImageService();
        await this.imageService.init();
    }

    // Services Getter
    public static getImageService(): ImageService {
        if (!this.imageService){
            throw new Error('Service container not initialized')
        }
        return this.imageService;
    }
}

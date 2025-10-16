import { ImageService } from "../services/ImageService";


export class DependenciesContainer {

    // Services
    private readonly imageService = new ImageService();

    // Services Getter
    getImageService(): ImageService {
        return this.imageService;
    }

}

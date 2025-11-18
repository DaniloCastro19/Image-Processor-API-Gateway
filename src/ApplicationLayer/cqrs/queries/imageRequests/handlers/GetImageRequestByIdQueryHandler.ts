import type { IImageRequestReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IImageRequestReadRepository";
import { GetImageRequestByIdQuery } from "../GetImageRequestByIdQuery";

export class GetImageRequestByIdQueryHandler {
    constructor(private readonly repository: IImageRequestReadRepository) {}

    async execute(query: GetImageRequestByIdQuery) {
        return this.repository.findById(query.id);
    }
}

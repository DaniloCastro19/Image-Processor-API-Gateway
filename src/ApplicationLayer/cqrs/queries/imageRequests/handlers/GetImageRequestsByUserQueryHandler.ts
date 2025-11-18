import type { IImageRequestReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IImageRequestReadRepository";
import { GetImageRequestsByUserQuery } from "../GetImageRequestsByUserQuery";

export class GetImageRequestsByUserQueryHandler {
    constructor(private readonly repository: IImageRequestReadRepository) {}

    async execute(query: GetImageRequestsByUserQuery) {
        return this.repository.findByUser(query.userId);
    }
}

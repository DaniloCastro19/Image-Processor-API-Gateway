export class UpdateProjectNameCommand {
    constructor(public readonly projectId: string, public readonly newName: string) {}
}
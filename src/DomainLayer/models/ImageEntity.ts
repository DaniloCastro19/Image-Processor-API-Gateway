
export class Image {
    private owner: string;
    private src: string;
    private timestamp: Date;
    private width?: number;
    private height?: number;

    constructor(
        owner: string, 
        src: string, 
        timestamp: Date, 
        width: number = 500, 
        height: number = 500)
        {
        this.owner = owner;
        this.src = src;
        this.timestamp = timestamp;
        this.width = width;
        this.height = height;
    }

    // Getters
    getOwner(): string {
        return this.owner;
    }
    getSrc(): string {
        return this.src;
    }
    getTimestamp(): Date {
        return this.timestamp;
    }

    getWidth(): number | undefined {
        return this.width;
    }

    getHeight(): number | undefined {
        return this.height;
    }

}

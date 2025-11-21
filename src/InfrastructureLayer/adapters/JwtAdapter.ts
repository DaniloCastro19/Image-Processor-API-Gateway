import jwt, { Secret, SignOptions } from "jsonwebtoken";

export interface JwtPayload {
    sub: string;
    username: string;
    email: string;
}

export class JwtAdapter {
    static sign(payload: JwtPayload, secret: string, expiresIn: string | number): string {
        const options: SignOptions = {};
        const mutableOptions = options as unknown as { expiresIn?: string | number };
        mutableOptions.expiresIn = expiresIn;

        return jwt.sign(payload, secret as Secret, options);
    }

    static verify<T = JwtPayload>(token: string, secret: string): T {
        return jwt.verify(token, secret as Secret) as T;
    }
}

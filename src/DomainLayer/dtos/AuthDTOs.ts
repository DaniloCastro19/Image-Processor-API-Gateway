
export interface RegisterUserRequest {
    username: string;
    email: string;
    password: string;
}

export interface RegisterUserResponse {
    id: string;
    username: string;
    email: string;
    createdAt: Date;
}

export interface LoginUserRequest {
    emailOrUsername: string;
    password: string;
}

export interface AuthenticatedUser {
    id: string;
    username: string;
    email: string;
}

export interface LoginUserResponse {
    accessToken: string;
    user: AuthenticatedUser;
}

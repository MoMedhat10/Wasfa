export interface JwtPayload {
    _id: string;
    isAdmin: boolean;
    isBanned: boolean;
    iat: number;
    exp: number;
}

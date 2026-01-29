export interface AccessTokenResponse {
    token_type: string;
    expires_in: number;
    access_token: string;
}
export interface ClientAssertionPayload {
    aud: string;
    exp: number;
    iss: string;
    jti: string;
    nbf: number;
    sub: string;
}
export interface ClientAssertionHeader {
    alg: 'PS256';
    typ: 'JWT';
    'x5t#S256': string;
}

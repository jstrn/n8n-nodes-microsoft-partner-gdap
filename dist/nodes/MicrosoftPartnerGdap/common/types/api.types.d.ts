export interface ApiRequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    endpoint: string;
    body?: any;
    qs?: Record<string, any>;
    headers?: Record<string, string>;
    returnFullResponse?: boolean;
    baseUrl: string;
    pagination?: boolean;
    authVersion?: 'v1' | 'v2';
}
export interface ODataResponse<T = any> {
    value?: T[];
    '@odata.nextLink'?: string;
    '@odata.context'?: string;
    [key: string]: any;
}
export interface MicrosoftApiError {
    message: string;
    code?: string;
    statusCode?: number;
    errors?: Array<{
        message: string;
        target?: string;
    }>;
    context?: Record<string, any>;
}

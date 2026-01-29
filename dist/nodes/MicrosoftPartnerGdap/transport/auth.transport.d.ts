import type { IExecuteFunctions, ILoadOptionsFunctions } from 'n8n-workflow';
import type { GdapCredentials } from '../common/types';
export declare function checkCredentialExpiry(context: IExecuteFunctions, credentials: GdapCredentials): boolean;
export declare function getAccessToken(context: IExecuteFunctions | ILoadOptionsFunctions, tenantId: string | undefined, baseUrl: string, authVersion?: 'v1' | 'v2'): Promise<string>;

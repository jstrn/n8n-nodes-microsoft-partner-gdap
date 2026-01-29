import type { IExecuteFunctions, ILoadOptionsFunctions } from 'n8n-workflow';
import type { ApiRequestOptions } from '../common/types';
export type { ApiRequestOptions };
export declare function apiRequest(this: IExecuteFunctions | ILoadOptionsFunctions, tenantId: string | undefined, options: ApiRequestOptions): Promise<any>;
export declare const graphApiRequest: typeof apiRequest;
export type GraphApiRequestOptions = ApiRequestOptions;

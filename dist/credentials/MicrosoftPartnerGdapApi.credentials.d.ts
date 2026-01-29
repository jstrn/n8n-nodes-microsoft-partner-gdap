import type { ICredentialType, INodeProperties, Icon, ICredentialTestRequest, ICredentialDataDecryptedObject, IHttpRequestOptions } from 'n8n-workflow';
export declare class MicrosoftPartnerGdapApi implements ICredentialType {
    name: string;
    displayName: string;
    documentationUrl: string;
    icon: Icon;
    properties: INodeProperties[];
    authenticate(credentials: ICredentialDataDecryptedObject, requestOptions: IHttpRequestOptions): Promise<IHttpRequestOptions>;
    test: ICredentialTestRequest;
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MicrosoftPartnerGdapApi = void 0;
class MicrosoftPartnerGdapApi {
    constructor() {
        this.name = 'microsoftPartnerGdapApi';
        this.displayName = 'Microsoft Partner GDAP API';
        this.documentationUrl = 'https://mspcopilot.io/docs/n8n-nodes-microsoft-partner-gdap/credentials.md';
        this.icon = 'file:../nodes/MicrosoftPartnerGdap/microsoft.svg';
        this.properties = [
            {
                displayName: 'Application (client) ID',
                name: 'applicationId',
                type: 'string',
                default: '',
                required: true,
                description: 'The Application (Client) ID from your Azure AD app registration',
                placeholder: 'e.g., 08e936e1-e424-45f9-98d7-9c75ac92b4fd',
            },
            {
                displayName: 'Partner Tenant ID',
                name: 'partnerTenantId',
                type: 'string',
                default: '',
                description: 'Your partner organization\'s Azure AD tenant ID (not the customer tenant)',
                placeholder: 'e.g., 12345678-1234-1234-1234-123456789012',
            },
            {
                displayName: 'Client Secret',
                name: 'clientSecret',
                type: 'string',
                typeOptions: {
                    password: true,
                },
                default: '',
                required: true,
                description: 'The client secret from your Azure AD app registration',
                placeholder: 'Enter your client secret',
            },
            {
                displayName: 'Secret ID',
                name: 'secretId',
                type: 'string',
                default: '',
                description: 'Optional identifier for the secret (for documentation purposes only)',
                placeholder: 'e.g., 6386f717-e944-43e2-b7c5-175d81cd0be4',
            },
            {
                displayName: 'Expiry Date',
                name: 'expiryDate',
                type: 'dateTime',
                default: '',
                description: 'Optional expiry date of the secret. Warnings start 2 months before expiry.',
            },
        ];
        this.test = {
            request: {
                baseURL: 'https://graph.microsoft.com',
                url: '/v1.0/tenantRelationships/delegatedAdminCustomers',
                method: 'GET',
            },
        };
    }
    async authenticate(credentials, requestOptions) {
        const tokenUrl = `https://login.microsoftonline.com/${credentials.partnerTenantId}/oauth2/v2.0/token`;
        const tokenBody = new URLSearchParams({
            client_id: credentials.applicationId,
            client_secret: credentials.clientSecret,
            scope: 'https://graph.microsoft.com/.default',
            grant_type: 'client_credentials',
        });
        try {
            const response = await fetch(tokenUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: tokenBody.toString(),
            });
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`OAuth2 token request failed: ${response.status} - ${errorText}`);
            }
            const tokenData = await response.json();
            requestOptions.headers = {
                ...requestOptions.headers,
                Authorization: `Bearer ${tokenData.access_token}`,
            };
            return requestOptions;
        }
        catch (error) {
            throw new Error(`Failed to authenticate with Partner Tenant ID ${credentials.partnerTenantId}: ${error.message || 'Invalid credentials or Partner Tenant ID'}`);
        }
    }
}
exports.MicrosoftPartnerGdapApi = MicrosoftPartnerGdapApi;
//# sourceMappingURL=MicrosoftPartnerGdapApi.credentials.js.map
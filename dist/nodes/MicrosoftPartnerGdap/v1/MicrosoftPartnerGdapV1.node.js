"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MicrosoftPartnerGdapV1 = void 0;
const api_transport_1 = require("../transport/api.transport");
const auth_transport_1 = require("../transport/auth.transport");
class MicrosoftPartnerGdapV1 {
    constructor() {
        this.description = {
            displayName: 'Microsoft Partner GDAP',
            name: 'microsoftPartnerGdap',
            group: ['transform'],
            version: 1,
            description: 'Access Microsoft Graph API via GDAP',
            icon: 'file:microsoft.svg',
            defaults: {
                name: 'Microsoft Partner GDAP',
            },
            inputs: ['main'],
            outputs: ['main'],
            credentials: [
                {
                    name: 'microsoftPartnerGdapApi',
                    required: true,
                },
            ],
            properties: [
                {
                    displayName: 'Customer Tenant',
                    name: 'tenantId',
                    type: 'options',
                    typeOptions: {
                        loadOptionsMethod: 'getTenants',
                    },
                    required: true,
                    default: '',
                    description: 'The customer tenant to connect to. Choose from the list or specify a tenant ID.',
                },
                {
                    displayName: 'Service',
                    name: 'service',
                    type: 'options',
                    noDataExpression: false,
                    options: [
                        {
                            name: 'Microsoft Graph',
                            value: 'https://graph.microsoft.com|v2',
                        },
                    ],
                    default: 'https://graph.microsoft.com|v2',
                    required: true,
                    description: 'The Microsoft service to connect to',
                },
                {
                    displayName: 'Endpoint URI',
                    name: 'graphUrl',
                    type: 'string',
                    required: true,
                    default: '',
                    placeholder: 'e.g., /v1.0/users or https://graph.microsoft.com/v1.0/users',
                    description: 'The API endpoint path or full URL',
                },
            ],
        };
        this.methods = {
            loadOptions: {
                async getTenants() {
                    try {
                        const credentials = await this.getCredentials('microsoftPartnerGdapApi');
                        const partnerTenantId = credentials.partnerTenantId;
                        const response = await api_transport_1.apiRequest.call(this, undefined, {
                            method: 'GET',
                            endpoint: '/v1.0/tenantRelationships/delegatedAdminCustomers',
                            baseUrl: 'https://graph.microsoft.com',
                        });
                        if (!Array.isArray(response)) {
                            console.error('[getTenants] Unexpected response format:', response);
                            return [{
                                    name: '⚠️ Error: Unexpected response format from Microsoft Graph API',
                                    value: '',
                                    description: 'The API returned data in an unexpected format. Please check the logs.',
                                }];
                        }
                        const returnData = [];
                        if (partnerTenantId) {
                            returnData.push({
                                name: '🏢 Partner Tenant',
                                value: partnerTenantId,
                                description: partnerTenantId,
                            });
                        }
                        const customerTenants = response.map((customer) => ({
                            name: customer.displayName || customer.id || 'Unknown',
                            value: customer.id,
                            description: customer.id,
                        }));
                        customerTenants.sort((a, b) => a.name.localeCompare(b.name));
                        returnData.push(...customerTenants);
                        if (returnData.length === 1 && partnerTenantId) {
                            returnData.push({
                                name: 'ℹ️ No customer tenants found',
                                value: '',
                                description: 'No delegated admin customer relationships found. Only partner tenant is available.',
                            });
                        }
                        return returnData;
                    }
                    catch (error) {
                        console.error('[getTenants] Failed to load customer tenants:', error.message);
                        let errorMessage = 'Failed to load customer tenants';
                        let errorDescription = error.message || 'Unknown error';
                        if (error.response) {
                            const status = error.response.status || error.response.statusCode;
                            const errorData = error.response.data || error.response.body;
                            if (status === 401 || status === 403) {
                                errorMessage = '🔒 Authentication Error';
                                errorDescription = 'Unable to authenticate. Please check your credentials and ensure the app has DelegatedAdminRelationship.Read.All permission.';
                            }
                            else if (errorData === null || errorData === void 0 ? void 0 : errorData.error) {
                                errorMessage = `❌ ${errorData.error.code || 'API Error'}`;
                                errorDescription = errorData.error.message || errorDescription;
                            }
                            else if (status) {
                                errorMessage = `❌ HTTP ${status} Error`;
                            }
                        }
                        return [{
                                name: errorMessage,
                                value: '',
                                description: errorDescription,
                            }];
                    }
                },
            },
        };
    }
    async execute() {
        const items = this.getInputData();
        const returnData = [];
        const credentials = await this.getCredentials('microsoftPartnerGdapApi');
        (0, auth_transport_1.checkCredentialExpiry)(this, credentials);
        for (let i = 0; i < items.length; i++) {
            try {
                const tenantId = this.getNodeParameter('tenantId', i);
                if (!tenantId || tenantId.trim() === '') {
                    throw new Error('Customer Tenant is required. Please select a tenant from the dropdown.');
                }
                const serviceValue = this.getNodeParameter('service', i);
                const graphUrl = this.getNodeParameter('graphUrl', i);
                const [serviceBaseUrl, authVersion = 'v2'] = serviceValue.split('|');
                let endpoint;
                let baseUrl;
                if (graphUrl.startsWith('http://') || graphUrl.startsWith('https://')) {
                    const url = new URL(graphUrl);
                    baseUrl = `${url.protocol}//${url.host}`;
                    endpoint = url.pathname + url.search;
                }
                else {
                    baseUrl = serviceBaseUrl;
                    endpoint = graphUrl.startsWith('/') ? graphUrl : `/${graphUrl}`;
                }
                const responseData = await api_transport_1.apiRequest.call(this, tenantId, {
                    method: 'GET',
                    endpoint,
                    baseUrl,
                    authVersion: authVersion,
                });
                if (Array.isArray(responseData)) {
                    for (const item of responseData) {
                        returnData.push({ json: item });
                    }
                }
                else {
                    returnData.push({ json: responseData });
                }
            }
            catch (error) {
                console.error(`[MicrosoftPartnerGdap] Error processing item ${i + 1}: ${error.message}`);
                if (this.continueOnFail()) {
                    returnData.push({
                        json: {
                            error: error.message,
                            tenantId: this.getNodeParameter('tenantId', i),
                            graphUrl: this.getNodeParameter('graphUrl', i),
                        }
                    });
                    continue;
                }
                throw error;
            }
        }
        return [returnData];
    }
}
exports.MicrosoftPartnerGdapV1 = MicrosoftPartnerGdapV1;
//# sourceMappingURL=MicrosoftPartnerGdapV1.node.js.map
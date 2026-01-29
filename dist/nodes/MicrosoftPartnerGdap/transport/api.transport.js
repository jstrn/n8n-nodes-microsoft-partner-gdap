"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.graphApiRequest = void 0;
exports.apiRequest = apiRequest;
const n8n_workflow_1 = require("n8n-workflow");
const auth_transport_1 = require("./auth.transport");
function extractDeepestErrorCode(errorBody) {
    if (!(errorBody === null || errorBody === void 0 ? void 0 : errorBody.error))
        return undefined;
    let code = errorBody.error.code;
    let currentInnerError = errorBody.error.innerError;
    while (currentInnerError) {
        if (currentInnerError.code) {
            code = currentInnerError.code;
        }
        currentInnerError = currentInnerError.innerError;
    }
    return code;
}
function parseApiError(error) {
    var _a, _b;
    const parsed = {
        message: error.message || 'Unknown API error',
    };
    if (error.response) {
        parsed.statusCode = error.response.status || error.response.statusCode;
        const errorBody = error.response.body || error.response.data;
        if (errorBody) {
            if (errorBody.error) {
                parsed.code = extractDeepestErrorCode(errorBody);
                parsed.message = errorBody.error.message || parsed.message;
                if (errorBody.error.details && Array.isArray(errorBody.error.details)) {
                    parsed.errors = errorBody.error.details.map((d) => ({
                        message: d.message || d.code || 'Unknown error',
                        target: d.target,
                    }));
                }
                if (errorBody.error.innerError || errorBody.error.details) {
                    parsed.context = {
                        innerError: errorBody.error.innerError,
                        requestId: (_a = errorBody.error.innerError) === null || _a === void 0 ? void 0 : _a['request-id'],
                        date: (_b = errorBody.error.innerError) === null || _b === void 0 ? void 0 : _b.date,
                        ...errorBody.error,
                    };
                }
            }
            else if (errorBody.message) {
                parsed.message = errorBody.message;
                parsed.code = errorBody.code;
            }
        }
    }
    return parsed;
}
async function apiRequest(tenantId, options) {
    var _a;
    const method = options.method || 'GET';
    const endpoint = options.endpoint;
    const baseUrl = options.baseUrl;
    const authVersion = options.authVersion || 'v2';
    if (!baseUrl) {
        if ('getNode' in this) {
            throw new n8n_workflow_1.NodeApiError(this.getNode(), {
                message: 'Base URL is required for API requests',
                description: 'The baseUrl parameter must be provided in the API request options',
            });
        }
        else {
            throw new Error('Base URL is required for API requests. The baseUrl parameter must be provided in the API request options.');
        }
    }
    const fullUrl = endpoint.startsWith('http')
        ? endpoint.replace(/^http:\/\//i, 'https://')
        : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    console.log(`[API Request] ${method} ${fullUrl} (${authVersion})`);
    try {
        const accessToken = await (0, auth_transport_1.getAccessToken)(this, tenantId, baseUrl, authVersion);
        const url = endpoint.startsWith('http')
            ? endpoint.replace(/^http:\/\//i, 'https://')
            : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
        const headers = {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...options.headers,
        };
        const requestOptions = {
            method,
            url,
            headers,
            json: true,
            returnFullResponse: options.returnFullResponse || false,
        };
        if (options.body) {
            requestOptions.body = options.body;
        }
        if (options.qs) {
            requestOptions.qs = options.qs;
        }
        let response = await this.helpers.httpRequest(requestOptions);
        if (options.pagination && !options.returnFullResponse) {
            const allResults = [];
            let currentResponse = response;
            if (currentResponse.value && Array.isArray(currentResponse.value)) {
                allResults.push(...currentResponse.value);
            }
            while (currentResponse['@odata.nextLink']) {
                const nextUrl = currentResponse['@odata.nextLink'];
                const nextRequestOptions = {
                    method: 'GET',
                    url: nextUrl,
                    headers,
                    json: true,
                    returnFullResponse: false,
                };
                currentResponse = await this.helpers.httpRequest(nextRequestOptions);
                if (currentResponse.value && Array.isArray(currentResponse.value)) {
                    allResults.push(...currentResponse.value);
                }
            }
            return allResults;
        }
        if (!options.returnFullResponse && response && typeof response === 'object') {
            const odataResponse = response;
            if (odataResponse.value !== undefined) {
                response = odataResponse.value;
            }
        }
        return response;
    }
    catch (error) {
        const parsedError = parseApiError(error);
        console.error(`[API Request] FAILED: ${method} ${fullUrl}`);
        if (error.response) {
            console.error(`[API Request] HTTP Status: ${error.response.status || error.response.statusCode}`);
            const errorData = error.response.data || error.response.body;
            if (errorData) {
                if (errorData.error) {
                    console.error(`[API Request] Error: ${errorData.error.code || 'Unknown'} - ${errorData.error.message || 'No message'}`);
                }
                else if (errorData.message) {
                    console.error(`[API Request] Error: ${errorData.message}`);
                }
                else {
                    console.error('[API Request] Error data:', errorData);
                }
            }
        }
        let mainMessage = 'Microsoft API request failed';
        if (parsedError.code && parsedError.statusCode) {
            mainMessage = `${parsedError.code} error ${parsedError.statusCode}`;
        }
        else if (parsedError.code) {
            mainMessage = parsedError.code;
        }
        else if (parsedError.statusCode) {
            mainMessage = `Error ${parsedError.statusCode}`;
        }
        let description = parsedError.message;
        if (parsedError.errors && parsedError.errors.length > 0) {
            const errorList = parsedError.errors
                .map(e => e.target ? `${e.target}: ${e.message}` : e.message)
                .join(', ');
            description = `${description} - Details: ${errorList}`;
        }
        if ('getNode' in this) {
            throw new n8n_workflow_1.NodeApiError(this.getNode(), error, {
                message: mainMessage,
                description,
                httpCode: (_a = parsedError.statusCode) === null || _a === void 0 ? void 0 : _a.toString(),
            });
        }
        else {
            throw error;
        }
    }
}
exports.graphApiRequest = apiRequest;
//# sourceMappingURL=api.transport.js.map
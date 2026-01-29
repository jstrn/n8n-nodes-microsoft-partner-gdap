"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkCredentialExpiry = checkCredentialExpiry;
exports.getAccessToken = getAccessToken;
const n8n_workflow_1 = require("n8n-workflow");
const SECRET_EXPIRATION_WARNING_DAYS = 60;
const MS_PER_DAY = 86400000;
const TOKEN_EXPIRY_BUFFER_SECONDS = 300;
const tokenCache = {};
function checkCredentialExpiry(context, credentials) {
    if (!credentials.expiryDate) {
        return false;
    }
    const expiryDate = new Date(credentials.expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / MS_PER_DAY);
    if (daysUntilExpiry < 0) {
        const errorMessage = `🔴 Client secret expired ${Math.abs(daysUntilExpiry)} days ago on ${expiryDate.toISOString().split('T')[0]}`;
        if ('addExecutionHints' in context && typeof context.addExecutionHints === 'function') {
            context.addExecutionHints({
                message: errorMessage,
                location: 'outputPane',
            });
        }
        throw new n8n_workflow_1.NodeApiError(context.getNode(), {
            message: 'Client secret has expired',
            description: errorMessage,
        });
    }
    if (daysUntilExpiry < SECRET_EXPIRATION_WARNING_DAYS) {
        const warningMessage = `⚠️ Client secret expires in ${daysUntilExpiry} days on ${expiryDate.toISOString().split('T')[0]}. Please renew your client secret soon.`;
        if ('addExecutionHints' in context && typeof context.addExecutionHints === 'function') {
            context.addExecutionHints({
                message: warningMessage,
                location: 'outputPane',
            });
        }
        console.warn(`[GDAP Auth] ${warningMessage}`);
    }
    return false;
}
async function getAccessToken(context, tenantId, baseUrl, authVersion = 'v2') {
    try {
        const credentials = await context.getCredentials('microsoftPartnerGdapApi');
        if (!credentials.clientSecret) {
            if ('getNode' in context) {
                throw new n8n_workflow_1.NodeApiError(context.getNode(), {
                    message: 'Client secret is not configured',
                    description: 'Please provide a client secret in the credentials',
                });
            }
            else {
                throw new Error('Client secret is not configured. Please provide a client secret in the credentials.');
            }
        }
        const effectiveTenantId = (!tenantId || tenantId === credentials.partnerTenantId)
            ? (credentials.partnerTenantId || 'common')
            : tenantId;
        const isPartnerAuth = effectiveTenantId === credentials.partnerTenantId || effectiveTenantId === 'common';
        const scope = authVersion === 'v1'
            ? baseUrl
            : `${baseUrl}/.default`;
        const cacheKey = `${effectiveTenantId}_${scope}`;
        const cachedToken = tokenCache[cacheKey];
        const now = Date.now();
        if (cachedToken && cachedToken.expires_at > now) {
            const timeRemaining = Math.floor((cachedToken.expires_at - now) / 1000);
            const authType = isPartnerAuth ? 'Partner' : 'Customer GDAP';
            console.log(`[GDAP Auth] Cache HIT for ${effectiveTenantId}/${scope} (${authType}, valid for ${timeRemaining}s)`);
            return cachedToken.access_token;
        }
        const tokenUrl = authVersion === 'v1'
            ? `https://login.microsoftonline.com/${effectiveTenantId}/oauth2/token`
            : `https://login.microsoftonline.com/${effectiveTenantId}/oauth2/v2.0/token`;
        const formData = authVersion === 'v1'
            ? new URLSearchParams({
                client_id: credentials.applicationId,
                client_secret: credentials.clientSecret,
                resource: scope,
                grant_type: 'client_credentials',
            })
            : new URLSearchParams({
                client_id: credentials.applicationId,
                client_secret: credentials.clientSecret,
                scope: scope,
                grant_type: 'client_credentials',
            });
        const response = await context.helpers.httpRequest({
            method: 'POST',
            url: tokenUrl,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData.toString(),
        });
        const tokenResponse = response;
        const expiresInMs = (tokenResponse.expires_in - TOKEN_EXPIRY_BUFFER_SECONDS) * 1000;
        const expiresAt = Date.now() + expiresInMs;
        tokenCache[cacheKey] = {
            access_token: tokenResponse.access_token,
            expires_at: expiresAt,
        };
        const expiryTime = new Date(expiresAt).toLocaleTimeString();
        console.log(`[GDAP Auth] Token obtained (expires in ${tokenResponse.expires_in}s), cached until ${expiryTime}`);
        return tokenResponse.access_token;
    }
    catch (error) {
        console.error(`[GDAP Auth] Token request failed for ${baseUrl} (${authVersion}): ${error.message}`);
        if (error.response) {
            console.error(`[GDAP Auth] HTTP Status: ${error.response.status || error.response.statusCode}`);
            const errorData = error.response.data || error.response.body;
            if (errorData) {
                if (errorData.error_description) {
                    console.error(`[GDAP Auth] Error: ${errorData.error || 'Unknown'} - ${errorData.error_description}`);
                }
                else if (errorData.error) {
                    console.error(`[GDAP Auth] Error: ${errorData.error}`);
                }
                else {
                    console.error('[GDAP Auth] Error data:', errorData);
                }
            }
        }
        if ('getNode' in context) {
            throw new n8n_workflow_1.NodeApiError(context.getNode(), error, {
                message: 'Failed to obtain access token using client secret authentication',
                description: error.message,
            });
        }
        else {
            throw error;
        }
    }
}
//# sourceMappingURL=auth.transport.js.map
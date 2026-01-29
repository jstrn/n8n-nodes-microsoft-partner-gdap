"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MicrosoftPartnerGdap = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const MicrosoftPartnerGdapV1_node_1 = require("./v1/MicrosoftPartnerGdapV1.node");
class MicrosoftPartnerGdap extends n8n_workflow_1.VersionedNodeType {
    constructor() {
        const baseDescription = {
            displayName: 'Microsoft Partner GDAP',
            name: 'microsoftPartnerGdap',
            icon: 'file:microsoft.svg',
            group: ['transform'],
            description: 'Access Microsoft Graph API via GDAP',
            defaultVersion: 1,
        };
        const nodeVersions = {
            1: new MicrosoftPartnerGdapV1_node_1.MicrosoftPartnerGdapV1(),
        };
        super(nodeVersions, baseDescription);
    }
}
exports.MicrosoftPartnerGdap = MicrosoftPartnerGdap;
//# sourceMappingURL=MicrosoftPartnerGdap.node.js.map
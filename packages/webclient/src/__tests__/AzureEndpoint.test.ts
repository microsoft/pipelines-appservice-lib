import fs = require("fs");
import { AzureEndpoint } from "../Authorizer/AzureEndpoint";
import { WebClient } from "../WebClient";

test("encodes token request values as form fields without losing literal plus signs", async () => {
    const config = {
        subscriptionId: "subscription",
        tenantId: "tenant",
        clientId: "test-client",
        clientSecret: "example +&=%中"
    };
    const read = jest.spyOn(fs, "readFileSync").mockReturnValueOnce(Buffer.from(JSON.stringify(config)));
    const send = jest.spyOn(WebClient.prototype, "sendRequest").mockResolvedValue({
        statusCode: 200, statusMessage: "OK", headers: {}, body: { access_token: "example" }
    });
    try {
        const endpoint = AzureEndpoint.getEndpoint("example.json");
        await endpoint.getToken();
        const request = send.mock.calls[0][0];
        expect(request.body).toContain("client_secret=example+%2B%26%3D%25%E4%B8%AD");
        const form = new URLSearchParams(request.body as string);
        expect(form.get("resource")).toBe(endpoint.activeDirectoryResourceId);
        expect(form.get("grant_type")).toBe("client_credentials");
        expect(form.get("client_id")).toBe(config.clientId);
        expect(form.get("client_secret")).toBe(config.clientSecret);
    } finally {
        read.mockRestore();
        send.mockRestore();
    }
});

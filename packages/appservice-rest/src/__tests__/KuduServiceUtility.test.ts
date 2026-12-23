import { Kudu, KUDU_DEPLOYMENT_CONSTANTS } from '../Kudu/azure-app-kudu-service';
import { KuduServiceUtility } from '../Utilities/KuduServiceUtility';

jest.mock('@actions/core', () => ({ debug: jest.fn(), error: jest.fn() }));

describe('deployUsingOneDeploy', () => {
    for (const { restart, expected } of [
        { restart: false, expected: ['restart=false'] },
        { restart: true, expected: ['restart=true'] },
        { restart: 'false', expected: ['restart=false'] },
        { restart: undefined, expected: [] },
        { restart: null, expected: [] },
        { restart: '', expected: [] }
    ]) {
        test('restart option: ' + JSON.stringify(restart), async () => {
            const oneDeploy = jest.fn().mockResolvedValue({ id: 'deployment', status: KUDU_DEPLOYMENT_CONSTANTS.SUCCESS });
            const kudu = {
                oneDeploy,
                getDeploymentDetails: async () => ({ log_url: 'logs' })
            } as unknown as Kudu;

            const utility = new KuduServiceUtility(kudu);
            await utility.deployUsingOneDeploy('app.zip', undefined, undefined, 'zip', undefined, restart);

            const parameters: string[] = oneDeploy.mock.calls[0][1];
            expect(parameters.filter(p => p.startsWith('restart='))).toEqual(expected);
        });
    }
});

import { AzureAppService } from '../ArmRest/azure-app-service';

function setup(properties: any) {
    const service = Object.create(AzureAppService.prototype);
    service.getSlotConfigurationNames = jest.fn().mockResolvedValue({ properties });
    service.updateSlotConfigSettings = jest.fn().mockResolvedValue(undefined);
    return service;
}

for (const initial of [{}, { appSettingNames: null }, { appSettingNames: [] }]) {
    test('adds the first sticky app setting to ' + JSON.stringify(initial), async () => {
        const service = setup({ ...initial, connectionStringNames: ['db'] });
        const changed = await service.patchApplicationSettingsSlot([
            { name: 'shared', slotSetting: false },
            { name: 'sticky', slotSetting: true }
        ]);

        expect(changed).toBe(true);
        expect(service.updateSlotConfigSettings).toHaveBeenCalledTimes(1);
        expect(service.updateSlotConfigSettings).toHaveBeenCalledWith({
            properties: { appSettingNames: ['sticky'], connectionStringNames: ['db'] }
        });
    });
}

test('preserves existing slot names without adding duplicates', async () => {
    const service = setup({ appSettingNames: ['existing'] });
    await service.patchApplicationSettingsSlot([
        { name: 'existing', slotSetting: true },
        { name: 'new', slotSetting: true }
    ]);
    expect(service.updateSlotConfigSettings).toHaveBeenCalledWith({
        properties: { appSettingNames: ['existing', 'new'] }
    });
});

test('leaves missing configuration alone for ordinary settings', async () => {
    const properties = {};
    const service = setup(properties);
    expect(await service.patchApplicationSettingsSlot([{ name: 'shared', slotSetting: false }])).toBe(false);
    expect(service.updateSlotConfigSettings).not.toHaveBeenCalled();
    expect(properties).toEqual({});
});

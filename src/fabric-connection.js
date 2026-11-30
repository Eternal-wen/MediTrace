'use strict';

/**
 * Query Fabric chaincode while reliably releasing the Gateway.
 * Gateway injection allows testing without a Fabric network.
 */
async function queryAllAssets({
    gateway, connectionProfile, identity, logger = console,
    channelName = 'medichannel', contractName = 'meditrace'
}) {
    let operationError;
    try {
        await gateway.connect(connectionProfile, {
            identity,
            discovery: { enabled: false }
        });

        const network = await gateway.getNetwork(channelName);
        const contract = network.getContract(contractName);
        const result = await contract.evaluateTransaction('GetAllAssets');
        const assets = result.toString();
        logger.log('*** GetAllAssets 查询成功');
        return assets;
    } catch (error) {
        operationError = error;
        logger.error('*** GetAllAssets 查询或连接失败:', error);
        throw error;
    } finally {
        try {
            await gateway.disconnect();
            logger.log('*** Gateway 连接已清理');
        } catch (disconnectError) {
            logger.error('*** Gateway 断开失败:', disconnectError);
            // Do not hide the primary failure if both operations fail.
            if (!operationError) throw disconnectError;
        }
    }
}

module.exports = { queryAllAssets };

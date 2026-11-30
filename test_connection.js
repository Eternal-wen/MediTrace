'use strict';

const path = require('path');
const fs = require('fs');
const { queryAllAssets } = require('./src/fabric-connection');

async function main() {
    try {
        // Live integration requires a running Fabric network and local credentials.
        const { Gateway } = require('fabric-network');
        const connectionProfile = JSON.parse(fs.readFileSync(
            path.join(__dirname, 'connection-org1.json'), 'utf8'
        ));
        const certificate = fs.readFileSync(path.join(__dirname, 'admin_cert.pem'), 'utf8');
        const privateKey = fs.readFileSync(path.join(__dirname, 'admin_private_key.sk'), 'utf8');

        const assets = await queryAllAssets({
            gateway: new Gateway(),
            connectionProfile,
            identity: {
                credentials: { certificate, privateKey },
                mspId: 'Org1MSP',
                type: 'X.509'
            }
        });
        console.log('*** 联调成功！后端返回资产数据:', assets);
    } catch (error) {
        console.error('*** Fabric 联调失败:', error);
        process.exitCode = 1;
    }
}

if (require.main === module) {
    main();
}

module.exports = { main };

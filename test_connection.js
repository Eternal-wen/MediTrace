const { Gateway } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function main() {
    let gateway;

    try {
        // 1. 获取连接配置
        const ccpPath = path.resolve(__dirname, 'connection-org1.json');
        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

        // 2. 直接从你给她的文件读取证书和私钥 (不再需要 wallet 文件夹)
        const certPath = path.resolve(__dirname, 'admin_cert.pem');
        const keyPath = path.resolve(__dirname, 'admin_private_key.sk');
        
        const certificate = fs.readFileSync(certPath).toString();
        const privateKey = fs.readFileSync(keyPath).toString();

        // 3. 构造内存身份
        const identity = {
            credentials: {
                certificate,
                privateKey,
            },
            mspId: 'Org1MSP', // 必须与你 Go 链码里的 MSP ID 一致
            type: 'X.509',
        };

        // 4. 创建网关并连接
        gateway = new Gateway();
        await gateway.connect(ccp, {
            identity: identity,
            discovery: { enabled: false } // 必须改为 false，禁用动态发现
        });

        console.log('*** 身份验证成功，正在连接通道...');

        // 5. 获取通道和合约
        const network = await gateway.getNetwork('medichannel');
        const contract = network.getContract('meditrace');

        console.log('\n--> 正在测试联调：获取医院合规评分...');
        
       // 6. 联调测试：查询已安装的链码信息 (这是系统级调用，最稳定)
        console.log('\n--> 正在连接合约并获取基础信息...');
        
        // 尝试查询一个必定存在的系统属性
        try {
            const result = await contract.evaluateTransaction('GetAllAssets'); 
            console.log(`*** 联调成功！后端返回资产数据: ${result.toString()}`);
        } catch (error) {
            console.error('*** GetAllAssets 查询失败:', error);
            throw error;
        }

    
    } catch (error) {
        console.error('*** 联调失败:', error);
        process.exitCode = 1;
    } finally {
        if (gateway) {
            try {
                await gateway.disconnect();
                console.log('*** Gateway 连接已清理');
            } catch (disconnectError) {
                console.error('*** Gateway 断开失败:', disconnectError);
                process.exitCode = 1;
            }
        }
    }
}

main();


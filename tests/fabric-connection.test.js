'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { queryAllAssets } = require('../src/fabric-connection');

function makeHarness({ connectError, networkError, queryError, disconnectError } = {}) {
    const calls = [];
    const messages = { info: [], errors: [] };
    const logger = {
        log: (...items) => messages.info.push(items),
        error: (...items) => messages.errors.push(items)
    };
    const gateway = {
        async connect(profile, config) {
            calls.push(['connect', profile, config]);
            if (connectError) throw connectError;
        },
        async getNetwork(name) {
            calls.push(['getNetwork', name]);
            if (networkError) throw networkError;
            return {
                getContract(contractName) {
                    calls.push(['getContract', contractName]);
                    return {
                        async evaluateTransaction(method) {
                            calls.push(['evaluateTransaction', method]);
                            if (queryError) throw queryError;
                            return Buffer.from('[{"ID":"UDI001"}]');
                        }
                    };
                }
            };
        },
        async disconnect() {
            calls.push(['disconnect']);
            if (disconnectError) throw disconnectError;
        }
    };
    return { gateway, logger, calls, messages };
}

function run(harness) {
    return queryAllAssets({
        gateway: harness.gateway,
        connectionProfile: { name: 'mock' },
        identity: { mspId: 'Org1MSP' },
        logger: harness.logger
    });
}

test('successful query calls the correct chaincode and disconnects', async () => {
    const h = makeHarness();
    assert.equal(await run(h), '[{"ID":"UDI001"}]');
    assert.deepEqual(h.calls.map(c => c[0]), [
        'connect', 'getNetwork', 'getContract', 'evaluateTransaction', 'disconnect'
    ]);
    assert.deepEqual(h.calls[0][2].discovery, { enabled: false });
    assert.equal(h.calls[1][1], 'medichannel');
    assert.equal(h.calls[2][1], 'meditrace');
    assert.equal(h.calls[3][1], 'GetAllAssets');
    assert.equal(h.messages.errors.length, 0);
});

test('query failure is reported and gateway is still disconnected', async () => {
    const error = new Error('query failed');
    const h = makeHarness({ queryError: error });
    await assert.rejects(run(h), e => e === error);
    assert.equal(h.calls.at(-1)[0], 'disconnect');
    assert.equal(h.messages.info.some(x => x[0].includes('查询成功')), false);
    assert.equal(h.messages.errors.length, 1);
});

test('connection failure is reported and gateway cleanup is attempted', async () => {
    const error = new Error('connection failed');
    const h = makeHarness({ connectError: error });
    await assert.rejects(run(h), e => e === error);
    assert.deepEqual(h.calls.map(c => c[0]), ['connect', 'disconnect']);
});

test('network lookup failure also disconnects', async () => {
    const error = new Error('channel not found');
    const h = makeHarness({ networkError: error });
    await assert.rejects(run(h), e => e === error);
    assert.equal(h.calls.at(-1)[0], 'disconnect');
});

test('cleanup failure after a successful query is not mistaken for success', async () => {
    const error = new Error('disconnect failed');
    const h = makeHarness({ disconnectError: error });
    await assert.rejects(run(h), e => e === error);
    assert.equal(h.messages.errors.at(-1)[0], '*** Gateway 断开失败:');
});

test('cleanup failure does not hide the original query failure', async () => {
    const primary = new Error('query failed');
    const secondary = new Error('disconnect failed');
    const h = makeHarness({ queryError: primary, disconnectError: secondary });
    await assert.rejects(run(h), e => e === primary);
    assert.equal(h.messages.errors.length, 2);
    assert.equal(h.calls.at(-1)[0], 'disconnect');
});

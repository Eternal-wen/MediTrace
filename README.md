# MediTrace | Medical Consumables Traceability Prototype

> 高值医疗耗材全生命周期追溯课程项目 / A course-project prototype for medical consumable traceability.

MediTrace 包含一个可直接演示的多页面前端（默认使用 Mock 数据），以及 Go 编写的 Hyperledger Fabric 链码源码。**仓库不包含完整的 HTTP 后端网关或可一键部署的 Fabric 网络。** 模拟操作不等于实际写入区块链。

MediTrace contains a multi-page mock frontend and Go-based Hyperledger Fabric chaincode source. **A complete HTTP gateway and turnkey Fabric deployment are not included.** Mock operations do not submit on-chain transactions.

## Features / 功能

- 医院、医保、监管、物流多角色模拟页面
- UDI 耗材检索、流转、追溯时间线与审计记录
- 植入存证与非法再次流转拦截的前端 Mock 演示
- 合规评分及 CSV 导出；前端可切换 Mock / API 模式
- Go 链码源码包含资产、流转、植入、事件及合规相关逻辑（真实运行需单独部署 Fabric）

## Quick start / 前端运行

1. Clone or download the repository.
2. Open `index.html` in a browser.
3. Choose a role and enter the system; **Mock mode** is the default.
4. No Fabric, Docker, Go or npm installation is required for the mock frontend.

| UDI | Mock status | Demo action |
| --- | --- | --- |
| `UDI2026042701` | `Stored` | Simulated implantation |
| `UDI2026042702` | `In_Transit` | Simulated receipt by hospital |
| `UDI2026042703` | `Implanted` | View blocked transfer |

## Architecture / 系统架构

Browser (`index.html`, `js/`, `css/`)

- **Mock:** localStorage and `js/mock-data.js`; no blockchain calls.
- **API:** calls an external HTTP gateway; **gateway is not included**.
- **Chaincode:** Go source in `chaincode/`; requires a separate compatible Fabric network.

The API mode expects endpoints such as `GET /api/assets/:id`, `POST /api/assets/:id/transfer`, `POST /api/assets/:id/implant`, `GET /api/hospitals/:hospitalID/compliance`. List view additionally expects `GET /api/assets`. Real services must enforce access controls and validate inputs.

## Tests and CI / 测试与持续集成

Node.js 20+ is required. The Fabric query adapter `src/fabric-connection.js` accepts an injected Gateway object so that tests can run **without a live Fabric network**.

Run locally:

```bash
npm run ci
# or separately:
npm run check
npm test
```

- `npm run check` validates JavaScript syntax.
- `npm test` runs six mock-based unit tests covering query success, query and connection failures, and cleanup.
- `.github/workflows/node-tests.yml` runs these checks on PRs and pushes to `main`.

**Limitations:** These checks do not prove Fabric connectivity, Go chaincode correctness, or HTTP gateway integration. The existing `chaincode/smartcontract_test.go` references the Fabric asset-transfer sample and requires separate reconciliation.

## Optional live Fabric integration / 可选真实联调

The integration test requires Node.js 20+, `npm install`, a running compatible Hyperledger Fabric network, and credentials stored **only on your machine**.

```bash
npm install
node test_connection.js
```

Local files required: `connection-org1.json` (adjust hostnames), `admin_cert.pem` and `admin_private_key.sk` (never commit credentials). Existing local Fabric SDK compatibility must be checked separately.

## Project scope / 项目边界

| Component | Status |
| --- | --- |
| Multi-page frontend | Mock demo available |
| Go chaincode | Source present, deployment not CI-verified |
| HTTP backend gateway | Not included |
| Fabric query adapter | Six mocked unit tests |
| Real Fabric end-to-end integration | Requires external environment |

This is a course prototype, not a production-grade medical/insurance system. Device names and records are illustrative. Contributors should accurately document individual contributions and verify rights to publish team-created work.

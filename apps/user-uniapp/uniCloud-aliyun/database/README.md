# 同城跑腿 uniCloud 数据库

本目录是 MVP 阶段的 uniCloud DB Schema。页面不得直接操作这些集合，统一通过云对象访问。

## 设计约定

- 用户身份复用 `uni-id-users`，业务资料放在 `app-user-profiles`。
- `_id` 和所有外键均使用字符串，迁移 MySQL 时原值写入 `VARCHAR(32)`。
- 金额统一使用整数“分”，不使用浮点数。
- 重量使用克，距离使用米，经纬度使用 `double`。
- 时间使用 uniCloud `timestamp`（毫秒）；迁移 MySQL 时转换为 `DATETIME(3)`。
- 订单保存地址、联系人、物品和费用快照，地址簿修改不影响历史订单。
- 手机号、取件码等敏感信息由云对象加密后写入 `*_ciphertext` 字段，列表使用脱敏字段。
- 写操作通过 `app-idempotency-records` 实现幂等。
- 所有业务表默认关闭 clientDB 权限，云对象负责身份、状态机和字段级权限校验。
- `updated_at`、状态时间和 `version` 必须由云对象在更新时维护。

## 集合

| 集合 | 用途 |
| --- | --- |
| `app-user-profiles` | 用户业务资料 |
| `app-user-addresses` | 用户地址簿 |
| `app-rider-profiles` | 骑手公开资料与接单状态 |
| `app-service-cities` | 开通城市与服务范围 |
| `app-pricing-rules` | 城市计价规则版本 |
| `app-order-drafts` | 可恢复的下单草稿 |
| `app-price-quotes` | 有效期内的费用试算 |
| `app-orders` | 订单主表与不可变快照 |
| `app-order-timeline` | 用户可见的订单状态时间线 |
| `app-rider-locations` | 骑手位置采样 |
| `app-payments` | 支付单 |
| `app-refunds` | 退款单 |
| `app-order-cancellations` | 取消申请与费用快照 |
| `app-reviews` | 一单一次的订单评价 |
| `app-after-sales` | 售后申请和处理结果 |
| `app-after-sale-timeline` | 售后处理时间线 |
| `app-idempotency-records` | 写请求幂等记录 |

## 初始化

在 HBuilderX 中选择 `uniCloud-aliyun/database`，上传全部 DB Schema 和索引。
服务城市、服务范围和计价规则属于运营配置，不在仓库内写死；首次部署后由管理端初始化。

MySQL 对应结构见仓库根目录 `database/migrations/001_initial_schema.sql`。

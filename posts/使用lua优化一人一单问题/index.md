---
title: "使用lua优化一人一单问题"
description: 多台服务器同时接到同一用户的下单请求，如何避免重复下单？结合 Redis 分布式锁、Lua 脚本和 Java 调用示例分析。
date: "2025-05-15"
updated: "2025-05-15"
categories: ["redis的应用"]
tags: ["redis"]
author: "Gary Byd"
license: "CC BY-NC 4.0"
---

# 集群环境下的并发问题

![image-20250515215934565](assets/image-20250515215934565.png)

## **分布式锁-原理**

**不去使用jvm内部的锁监视器，我们要在外部开一个锁监视器，让它监视所有的线程**

![image-20250515215945861](assets/image-20250515215945861.png)

# Lua解决！

解决这个问题主要是让一个用户不能同时创建两个订单(在缓存创建前)

lua可以在保证原子性redis执行的原子性，所以咱可以用他解决一人一单引发的并发问题无需加锁

## lua代码逻辑

```lua
-- 参数列表
-- 优惠卷id
local voucherId = ARGV[1]
-- 用户id
local userId = ARGV[2]

-- 数据key
-- 库存key
local stockKey = 'seckill:stock:' .. voucherId
-- 订单key
local orderKey = 'seckill:order:' .. voucherId
print(stockKey)
print(orderKey)
-- 脚本业务
-- 检查库存是否充足
if(tonumber(redis.call('get', stockKey)) <= 0) then
    return 1
end

-- 检查用户是否已下单
if(redis.call('sismember', orderKey, userId) == 1) then
    return 2
end

-- 扣库存
redis.call('incrby', stockKey, -1)
-- 下单保存用户
redis.call('sadd', orderKey, userId)

return 0

```

## java调用代码逻辑

```java
private static final DefaultRedisScript<Long> SECKILL_SCRIPT;

 static {
     SECKILL_SCRIPT = new DefaultRedisScript<>();
     SECKILL_SCRIPT.setLocation(new ClassPathResource("seckill.lua"));
     SECKILL_SCRIPT.setResultType(Long.class);
 }
 private IVoucherOrderService proxy;
 @Override
 @Transactional
 public Result seckillVoucher(Long voucherId) {
     //获取用户
     Long userId = UserHolder.getUser().getId();
     System.out.println("userId = " + userId);
     System.out.println("voucherId = " + voucherId);
     //执行lua脚本
     Long result = stringRedisTemplate.execute(
             SECKILL_SCRIPT,
             Collections.emptyList(),
             voucherId.toString(),
             userId.toString()
             );
     //判断结果是否为零
     assert result != null;
     int r = result.intValue();
     if(r!=0){
         return switch (r) {
             case 1 -> Result.fail("库存不足");
             case 2 -> Result.fail("不能重复下单");
             default -> Result.fail("系统错误");
         };
     }
     long orderId = redisIdWorker.nextId("order");
     // 保存阻塞队列
     VoucherOrder voucherOrder = new VoucherOrder();
     //订单id
     voucherOrder.setId(orderId);
     //用户id
     voucherOrder.setUserId(userId);
     //代金券id
     voucherOrder.setVoucherId(voucherId);
     //加入阻塞队列
     orderTasks.add(voucherOrder);
     proxy = (IVoucherOrderService) AopContext.currentProxy();
     //不为0

     //为0 有购买资格 把下单信息保存到阻塞队列

     //返回订单id
     return Result.ok(orderId);
 }
```

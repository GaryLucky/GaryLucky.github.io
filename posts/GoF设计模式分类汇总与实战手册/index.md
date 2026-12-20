---
title: "GoF 设计模式分类汇总与实战手册"
description: 工厂方法和抽象工厂怎么选？如何用策略模式实现电商优惠？按创建型、结构型和行为型梳理 22 种 GoF 设计模式，配有 UML 类图、Java 示例和易混模式对照表。
date: "2026-12-20"
updated: "2026-12-20"
categories: ["设计模式"]
tags: ["Java", "GoF", "UML"]
author: "Gary Byd"
license: "CC BY-NC 4.0"
---

# GoF 设计模式分类汇总与实战手册

> **SOFTWARE ARCHITECTURE & DESIGN PATTERNS**
>
> 三大分类统计 · 22 张高清 UML 类图 · 完整可运行 Java 示例代码 · 高频易混模式速查

| 创建型模式（Creational Patterns） | 结构型模式（Structural Patterns） | 行为型模式（Behavioral Patterns） |
| :---: | :---: | :---: |
| **5 种**，已全部收录（5 / 5） | **7 种**，已全部收录（7 / 7） | **10 种**，已收录 10 / 11（余解释器） |

- **适用语言**：Java（JDK 11+ / Spring Boot 实战视角）
- **整理日期**：2026 年 12 月
- **说明**：本手册中的 22 张 UML 类图来自 Word 文档，其中图 04、07、13、18、19、20 已修订关联关系，存放在同级目录 `assets/` 下。

---

## 总览：GoF 设计模式分类统计与速查目录

本手册按经典 GoF（Gang of Four）三大维度对已学习的 22 种设计模式进行系统归类与统计。每个模式均配有对应的核心意图、关键实战要点、高清 UML 类图（已直接嵌入本文档）以及与类图一一对应的可运行 Java 代码。

| 模式大类 | 核心职责 | 已收录数量 | GoF 标准总数 | 收录明细 |
| :--- | :--- | :--- | :--- | :--- |
| 创建型模式 (Creational) | 解耦对象的创建过程与使用 | 5 种 | 5 种（100%） | 单例、工厂方法、抽象工厂、建造者、原型 |
| 结构型模式 (Structural) | 通过组合/包装组装灵活的对象结构 | 7 种 | 7 种（100%） | 适配器、桥接、组合、装饰器、外观、享元、代理 |
| 行为型模式 (Behavioral) | 管理对象间的职责分配与通信协作 | 10 种 | 11 种（91%） | 责任链、命令、迭代器、中介者、备忘录、观察者、状态、策略、模板方法、访问者（余解释器模式） |
| 合计 | 覆盖绝大多数工程与面试核心场景 | 22 种 | 23 种 | 含 22 张高清 UML 类图 + 22 份完整 Java Demo |

### 22 种设计模式全景速查表

| 编号 | 分类 | 模式名称 | 英文名 | 本文演示案例 | 一句话核心意图 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | 创建型 | 单例模式 | Singleton Pattern | 全局配置管理器（双重检查锁 DCL） | 保证一个类在运行期间最多只有一个实例，并提供一个全局唯一访问点。 |
| 02 | 创建型 | 工厂方法模式 | Factory Method Pattern | 物流运输调度（公路卡车 × 海运货轮） | 在抽象父类中定义创建产品的工厂方法，将具体实例化哪个产品子类的决定权延迟给子类。 |
| 03 | 创建型 | 抽象工厂模式 | Abstract Factory Pattern | 跨平台 UI 组件族（Windows × macOS） | 提供一个创建一系列相关或相互依赖对象（产品族）的接口，确保配套组件风格一致且不耦合具体类。 |
| 04 | 创建型 | 建造者模式（生成器模式） | Builder Pattern | 房屋分步建造（经典 GoF Director × Builder） | 将复杂对象的构建过程与它的最终表示分离，使得同样的构建步骤可以创建不同的产品配置或风格。 |
| 05 | 创建型 | 原型模式 | Prototype Pattern | 文档模板深拷贝与原型注册表（TemplateRegistry） | 不通过 new 从头构造复杂对象，而是以已有实例为原型，通过克隆（深拷贝）快速生成独立副本。 |
| 06 | 结构型 | 适配器模式 | Adapter Pattern | Type-C 转 Micro-USB 充电转接头（对象适配器） | 将一个原本不兼容的接口转换成客户端期望的另一个接口，让因接口不匹配而无法协作的类一起工作。 |
| 07 | 结构型 | 桥接模式 | Bridge Pattern | 消息通知级别 × 发送渠道解耦 | 将抽象部分与实现部分分离，使两个独立变化的维度可以各自扩展，避免 M × N 继承类爆炸。 |
| 08 | 结构型 | 组合模式 | Composite Pattern | 树形文件系统（文件 × 文件夹递归统计） | 将对象组合成树形结构以表示“部分-整体”层次，使客户端用一致方式处理单个对象和组合容器。 |
| 09 | 结构型 | 装饰器模式 | Decorator Pattern | 咖啡动态加料（俄罗斯套娃式叠加职责） | 在不改变原有接口、不修改原类代码的前提下，在运行时将对象一层层包装以动态叠加新功能。 |
| 10 | 结构型 | 外观模式（门面模式） | Facade Pattern | 智能家庭影院一键观影总控 | 为一组复杂的子系统提供统一、简洁的高层入口，屏蔽内部繁琐调用顺序，贯彻迪米特法则。 |
| 11 | 结构型 | 享元模式 | Flyweight Pattern | 围棋棋子共享池（内部状态 × 外部状态） | 通过共享大量细粒度相似对象的不可变部分，大幅降低系统内存占用和 GC 压力。 |
| 12 | 结构型 | 代理模式 | Proxy Pattern | 视频服务权限拦截、延迟加载与日志代理 | 为真实对象提供一个替身或占位符，由代理类统一控制对真实对象的访问、生命周期与非业务横切逻辑。 |
| 13 | 行为型 | 责任链模式 | Chain of Responsibility Pattern | 请假逐级审批链（组长 → 经理 → 总监） | 将多个处理节点连成一条链，使请求沿链传递直到被处理或拦截，解耦请求发送者与具体接收者。 |
| 14 | 行为型 | 命令模式 | Command Pattern | 智能遥控器与历史撤销栈（Invoker × Command × Receiver） | 将操作请求封装成独立对象，解耦调用者与真实执行者，从而轻松支持排队、延迟、宏命令与撤销/重做。 |
| 15 | 行为型 | 迭代器模式 | Iterator Pattern | 音乐播放列表顺序遍历（数据存储 × 游标解耦） | 提供一种统一方法顺序访问集合中的各个元素，而无需暴露集合底层的数组、链表或树形数据结构。 |
| 16 | 行为型 | 中介者模式 | Mediator Pattern | 群组聊天室（多对多网状耦合 → 一对多星型中转） | 定义一个中介对象封装一组平级同事对象之间的复杂交互，避免对象两两直接引用形成网状耦合。 |
| 17 | 行为型 | 备忘录模式 | Memento Pattern | 文本编辑器状态快照与历史回滚 | 在不破坏封装性的前提下捕获并保存对象在某一时刻的内部状态，交由外部管理者保管，以便随时恢复。 |
| 18 | 行为型 | 观察者模式 | Observer Pattern | 电商商品降价提醒（一对多状态变更广播） | 定义对象间的一对多依赖关系，每当主题状态变化时自动通知所有订阅观察者并触发各自更新。 |
| 19 | 行为型 | 状态模式 | State Pattern | 文档审核流转状态机（草稿 ⇄ 审核中 → 已发布） | 允许对象在内部状态改变时自动改变其行为，将各状态的行为与流转规则封装到独立状态类中消除大段 switch。 |
| 20 | 行为型 | 策略模式 | Strategy Pattern | 电商计价优惠策略（原价 × 会员8折 × 满减） | 定义一系列可平等互换的算法并各自独立封装，使算法可随场景动态切换且不修改上下文代码。 |
| 21 | 行为型 | 模板方法模式 | Template Method Pattern | 数据导出流水线（固定骨架 × 钩子扩展） | 在抽象父类中用 final 方法固定算法主干流程，将可变步骤延迟给子类填空，并通过钩子方法提供可选扩展点。 |
| 22 | 行为型 | 访问者模式 | Visitor Pattern | 购物车商品多维结算（计税 × 算运费双分派） | 将稳定的数据结构（元素）与作用于其上的多变操作（访问者）解耦，不修改元素类即可持续追加新操作。 |

---

## 第一部分：创建型模式（Creational Patterns · 共 5 种）

> 创建型模式专注于「如何优雅地创建对象」：屏蔽复杂的 new 细节、控制实例数量、或将对象构造过程与表示分离，让系统在扩展新产品时无需修改调用方代码。

### 01. 单例模式 (Singleton Pattern)

#### 核心概念与实战要点 · 案例：全局配置管理器（双重检查锁 DCL）

- **核心意图**：保证一个类在运行期间最多只有一个实例，并提供一个全局唯一访问点。
- **三大核心要素**：构造方法私有化、内部持有静态自关联唯一实例、对外提供静态 getInstance() 入口。
- **并发安全要点**：双重检查锁（DCL）必须给 instance 加 volatile，防止 new 操作发生指令重排导致线程拿到半成品对象；现代 Java 也常用静态内部类（Holder）或枚举单例。
- **经典源码落地**：JDK Runtime.getRuntime()；Spring 容器默认 singleton 作用域（容器级单例托管）。

#### UML 类图

![图 1：单例模式（Singleton Pattern）UML 类图](assets/01_Singleton.jpg)

*图 1：单例模式（Singleton Pattern）UML 类图*

#### Java 代码示例 · SingletonDemo.java

```java
public class SingletonDemo {
    public static void main(String[] args) {
        OrderService orderService = new OrderService();
        UserService userService = new UserService();
        orderService.createOrder();
        userService.login();
        System.out.println("两次获取是否为同一实例: "
                + (ConfigManager.getInstance() == ConfigManager.getInstance()));
    }
}

class ConfigManager {
    private static volatile ConfigManager instance;
    private final String env;

    private ConfigManager() {
        System.out.println(">>> [首次初始化] 正在加载全局配置文件...");
        this.env = "PRODUCTION";
    }

    public static ConfigManager getInstance() {
        if (instance == null) {
            synchronized (ConfigManager.class) {
                if (instance == null) {
                    instance = new ConfigManager();
                }
            }
        }
        return instance;
    }

    public String getEnv() { return env; }
}

class OrderService {
    public void createOrder() {
        ConfigManager config = ConfigManager.getInstance();
        System.out.println("[订单模块] 环境: " + config.getEnv() + " | 哈希: " + System.identityHashCode(config));
    }
}

class UserService {
    public void login() {
        ConfigManager config = ConfigManager.getInstance();
        System.out.println("[用户模块] 环境: " + config.getEnv() + " | 哈希: " + System.identityHashCode(config));
    }
}
```

### 02. 工厂方法模式 (Factory Method Pattern)

#### 核心概念与实战要点 · 案例：物流运输调度（公路卡车 × 海运货轮）

- **核心意图**：在抽象父类中定义创建产品的工厂方法，将具体实例化哪个产品子类的决定权延迟给子类。
- **核心优势**：严格遵守开闭原则。新增“航空物流”只需新建 AirLogistics 与 Plane 两个类，原有调度流程一行不用改。
- **与其他工厂区分**：简单工厂用单个类加 if-else 生产全部产品；工厂方法一个具体工厂对应一种产品；抽象工厂一个工厂生产一整套产品族。
- **经典源码落地**：JDK Collection.iterator()；Spring FactoryBean<T>.getObject()。

#### UML 类图

![图 2：工厂方法模式（Factory Method Pattern）UML 类图](assets/02_FactoryMethod.jpg)

*图 2：工厂方法模式（Factory Method Pattern）UML 类图*

#### Java 代码示例 · FactoryMethodDemo.java

```java
public class FactoryMethodDemo {
    public static void main(String[] args) {
        Logistics road = new RoadLogistics();
        road.planDelivery();

        Logistics sea = new SeaLogistics();
        sea.planDelivery();
    }
}

interface Transport {
    void deliver();
}

class Truck implements Transport {
    @Override
    public void deliver() {
        System.out.println("【公路运输】卡车已装载集装箱，沿高速公路派送货物...");
    }
}

class Ship implements Transport {
    @Override
    public void deliver() {
        System.out.println("【海运运输】货轮已起航，跨洋运送大宗货物...");
    }
}

abstract class Logistics {
    public abstract Transport createTransport();

    public void planDelivery() {
        System.out.println(">>> 调度中心：接收运单，分配运力...");
        Transport transport = createTransport();
        transport.deliver();
    }
}

class RoadLogistics extends Logistics {
    @Override
    public Transport createTransport() { return new Truck(); }
}

class SeaLogistics extends Logistics {
    @Override
    public Transport createTransport() { return new Ship(); }
}
```

### 03. 抽象工厂模式 (Abstract Factory Pattern)

#### 核心概念与实战要点 · 案例：跨平台 UI 组件族（Windows × macOS）

- **核心意图**：提供一个创建一系列相关或相互依赖对象（产品族）的接口，确保配套组件风格一致且不耦合具体类。
- **横纵两个维度**：横向看是“产品族”（同一平台配套的按钮 + 复选框），纵向看是“产品等级”（不同平台下的同一类组件）。
- **开闭原则倾斜性**：横向新增产品族（如 Linux）非常轻松；纵向给所有平台新增一种新部件（如下拉框）则需修改抽象工厂及全部子类。
- **经典源码落地**：JDBC Connection（统一产出配套的 Statement、PreparedStatement、CallableStatement）；多云存储适配层。

#### UML 类图

![图 3：抽象工厂模式（Abstract Factory Pattern）UML 类图](assets/03_AbstractFactory.jpg)

*图 3：抽象工厂模式（Abstract Factory Pattern）UML 类图*

#### Java 代码示例 · AbstractFactoryDemo.java

```java
public class AbstractFactoryDemo {
    public static void main(String[] args) {
        String osName = "macOS";
        GUIFactory factory = "Windows".equalsIgnoreCase(osName)
                ? new WinFactory() : new MacFactory();
        Application app = new Application(factory);
        app.paintUI();
    }
}

class Application {
    private final Button button;
    private final Checkbox checkbox;

    public Application(GUIFactory factory) {
        this.button = factory.createButton();
        this.checkbox = factory.createCheckbox();
    }

    public void paintUI() {
        button.render();
        checkbox.toggle();
    }
}

interface Button { void render(); }
interface Checkbox { void toggle(); }

interface GUIFactory {
    Button createButton();
    Checkbox createCheckbox();
}

class WinButton implements Button {
    @Override public void render() { System.out.println("【Windows】渲染直角风格按钮"); }
}
class WinCheckbox implements Checkbox {
    @Override public void toggle() { System.out.println("【Windows】切换 Windows 复选框"); }
}
class WinFactory implements GUIFactory {
    @Override public Button createButton() { return new WinButton(); }
    @Override public Checkbox createCheckbox() { return new WinCheckbox(); }
}

class MacButton implements Button {
    @Override public void render() { System.out.println("【macOS】渲染圆角毛玻璃按钮"); }
}
class MacCheckbox implements Checkbox {
    @Override public void toggle() { System.out.println("【macOS】切换 macOS 复选框"); }
}
class MacFactory implements GUIFactory {
    @Override public Button createButton() { return new MacButton(); }
    @Override public Checkbox createCheckbox() { return new MacCheckbox(); }
}
```

### 04. 建造者模式（生成器模式） (Builder Pattern)

#### 核心概念与实战要点 · 案例：房屋分步建造（经典 GoF Director × Builder）

- **核心意图**：将复杂对象的构建过程与它的最终表示分离，使得同样的构建步骤可以创建不同的产品配置或风格。
- **两种常见形态**：① 经典 GoF 版（带 Director 指挥者，复用固定工序产出木屋/别墅）；② 日常业务高频的静态内部类链式 Builder（如 Computer.Builder / Lombok @Builder），解决可选参数过多与不可变对象构建问题。
- **对比抽象工厂**：抽象工厂立刻返回一整套配套产品；建造者一步步给同一个复杂对象添砖加瓦，最后一步才交付成品。
- **经典源码落地**：Java 11 HttpRequest.newBuilder()、StringBuilder、Spring UriComponentsBuilder、OkHttp Request.Builder。

#### UML 类图

![图 4：建造者模式（生成器模式）（Builder Pattern）UML 类图](assets/04_Builder.jpg)

*图 4：建造者模式（生成器模式）（Builder Pattern）UML 类图*

#### Java 代码示例 · ClassicBuilderDemo.java

```java
public class ClassicBuilderDemo {
    public static void main(String[] args) {
        House cabin = new HouseDirector(new CabinBuilder()).construct();
        System.out.println("交付成品 1: " + cabin);

        House villa = new HouseDirector(new VillaBuilder()).construct();
        System.out.println("交付成品 2: " + villa);
    }
}

class House {
    private String foundation, walls, roof;
    public void setFoundation(String f) { this.foundation = f; }
    public void setWalls(String w) { this.walls = w; }
    public void setRoof(String r) { this.roof = r; }
    @Override
    public String toString() {
        return "House{地基='" + foundation + "', 墙体='" + walls + "', 屋顶='" + roof + "'}";
    }
}

interface HouseBuilder {
    void buildFoundation();
    void buildWalls();
    void buildRoof();
    House getResult();
}

class CabinBuilder implements HouseBuilder {
    private final House house = new House();
    @Override public void buildFoundation() { house.setFoundation("防潮木桩地基"); }
    @Override public void buildWalls() { house.setWalls("原木榫卯墙"); }
    @Override public void buildRoof() { house.setRoof("红雪松斜屋顶"); }
    @Override public House getResult() { return house; }
}

class VillaBuilder implements HouseBuilder {
    private final House house = new House();
    @Override public void buildFoundation() { house.setFoundation("钢筋混凝土地基"); }
    @Override public void buildWalls() { house.setWalls("双层保温石材墙"); }
    @Override public void buildRoof() { house.setRoof("全景天窗隔热屋顶"); }
    @Override public House getResult() { return house; }
}

class HouseDirector {
    private final HouseBuilder builder;
    public HouseDirector(HouseBuilder builder) { this.builder = builder; }
    public House construct() {
        builder.buildFoundation();
        builder.buildWalls();
        builder.buildRoof();
        return builder.getResult();
    }
}
```

### 05. 原型模式 (Prototype Pattern)

#### 核心概念与实战要点 · 案例：文档模板深拷贝与原型注册表（TemplateRegistry）

- **核心意图**：不通过 new 从头构造复杂对象，而是以已有实例为原型，通过克隆（深拷贝）快速生成独立副本。
- **深拷贝避坑**：Object.clone() 默认是浅拷贝，遇到 List、Map 等可变引用字段时必须手动拷贝新集合，否则修改副本会污染原型。实战推荐自定义接口 + 私有拷贝构造方法。
- **原型注册表**：系统启动时预注册耗时构建的标准模板，业务按 key 获取 clone() 副本，避免重复查库或复杂计算。
- **经典源码落地**：Java Cloneable、Spring BeanUtils.copyProperties、Spring prototype 作用域。

#### UML 类图

![图 5：原型模式（Prototype Pattern）UML 类图](assets/05_Prototype.jpg)

*图 5：原型模式（Prototype Pattern）UML 类图*

#### Java 代码示例 · PrototypeRegistryDemo.java

```java
import java.util.*;

public class PrototypeRegistryDemo {
    public static void main(String[] args) {
        TemplateRegistry registry = new TemplateRegistry();
        registry.register("monthly_report",
                new ReportDocument("月度经营报表模板", new ArrayList<>(List.of("财务", "核心指标"))));
        registry.register("nda_contract",
                new ContractDocument("标准保密协议模板", new ArrayList<>(List.of("保密义务", "违约责任"))));

        ReportDocument decReport = (ReportDocument) registry.getClone("monthly_report");
        decReport.setTitle("2026年12月经营报表");
        decReport.addTag("年终汇总");

        DocumentPrototype cleanReport = registry.getClone("monthly_report");
        ContractDocument contract = (ContractDocument) registry.getClone("nda_contract");
        contract.addClause("有效期 3 年");

        decReport.display();
        cleanReport.display();
        contract.display();
    }
}

interface DocumentPrototype {
    DocumentPrototype clone();
    void display();
}

class ReportDocument implements DocumentPrototype {
    private String title;
    private final List<String> tags;
    public ReportDocument(String title, List<String> tags) { this.title = title; this.tags = tags; }
    private ReportDocument(ReportDocument src) {
        this.title = src.title;
        this.tags = new ArrayList<>(src.tags); // 深拷贝
    }
    public void setTitle(String title) { this.title = title; }
    public void addTag(String tag) { this.tags.add(tag); }
    @Override public DocumentPrototype clone() { return new ReportDocument(this); }
    @Override public void display() { System.out.println("【业务报表】" + title + " | 标签: " + tags); }
}

class ContractDocument implements DocumentPrototype {
    private final String title;
    private final List<String> clauses;
    public ContractDocument(String title, List<String> clauses) { this.title = title; this.clauses = clauses; }
    private ContractDocument(ContractDocument src) {
        this.title = src.title;
        this.clauses = new ArrayList<>(src.clauses); // 深拷贝
    }
    public void addClause(String c) { this.clauses.add(c); }
    @Override public DocumentPrototype clone() { return new ContractDocument(this); }
    @Override public void display() { System.out.println("【合同文档】" + title + " | 条款: " + clauses); }
}

class TemplateRegistry {
    private final Map<String, DocumentPrototype> cache = new HashMap<>();
    public void register(String key, DocumentPrototype proto) { cache.put(key, proto); }
    public DocumentPrototype getClone(String key) {
        DocumentPrototype p = cache.get(key);
        if (p == null) throw new IllegalArgumentException("未找到原型: " + key);
        return p.clone();
    }
}
```

---

## 第二部分：结构型模式（Structural Patterns · 共 7 种）

> 结构型模式专注于「如何将类和对象组装成更大、更灵活的结构」：大量运用“组合优于继承”思想，通过包装、桥接、树形聚合或共享缓存来降低耦合与内存开销。

### 06. 适配器模式 (Adapter Pattern)

#### 核心概念与实战要点 · 案例：Type-C 转 Micro-USB 充电转接头（对象适配器）

- **核心意图**：将一个原本不兼容的接口转换成客户端期望的另一个接口，让因接口不匹配而无法协作的类一起工作。
- **优先对象适配器**：通过组合持有被适配对象（implements Target + 持有 Adaptee），比类适配器（继承）更灵活，不受 Java 单继承限制。
- **Spring Boot 拦截器实战**：① 真正的对象适配器是 WebRequestHandlerInterceptorAdapter（把 WebRequestInterceptor 包装成 HandlerInterceptor）；② 老版本缺省适配器 HandlerInterceptorAdapter 在 Java 8 引入接口 default 方法后已于 Spring 5.3 废弃、Spring 6 / Boot 3 移除；③ 另注意区分适配 Controller 的 HandlerAdapter。
- **经典源码落地**：JDK InputStreamReader（字节流适配字符流）、Spring MVC HandlerAdapter。

#### UML 类图

![图 6：适配器模式（Adapter Pattern）UML 类图](assets/06_Adapter.jpg)

*图 6：适配器模式（Adapter Pattern）UML 类图*

#### Java 代码示例 · AdapterDemo.java

```java
public class AdapterDemo {
    public static void main(String[] args) {
        Phone phone = new Phone();
        MicroUsb oldCable = new MicroUsb();
        TypeC adapter = new MicroUsbToTypeCAdapter(oldCable);
        phone.charge(adapter);
    }
}

interface TypeC {
    void chargeWithTypeC();
}

class MicroUsb {
    public void chargeWithMicroUsb() {
        System.out.println("正在通过 Micro-USB 接口输出电流...");
    }
}

class MicroUsbToTypeCAdapter implements TypeC {
    private final MicroUsb microUsb;

    public MicroUsbToTypeCAdapter(MicroUsb microUsb) {
        this.microUsb = microUsb;
    }

    @Override
    public void chargeWithTypeC() {
        System.out.println("[转接头] 将 Type-C 请求转换为 Micro-USB 调用");
        microUsb.chargeWithMicroUsb();
    }
}

class Phone {
    public void charge(TypeC charger) {
        System.out.println("手机已接入充电器，准备充电...");
        charger.chargeWithTypeC();
        System.out.println("手机充电中！");
    }
}
```

### 07. 桥接模式 (Bridge Pattern)

#### 核心概念与实战要点 · 案例：消息通知级别 × 发送渠道解耦

- **核心意图**：将抽象部分与实现部分分离，使两个独立变化的维度可以各自扩展，避免 M × N 继承类爆炸。
- **核心解法**：抽象类 Notification 持有 MessageSender 接口引用，并将发送工作委托给它。图中的单向关联连接了通知级别和发送渠道两个维度，具体类数量从 M×N 降为 M+N。
- **对比适配器模式**：适配器是“事后补救”不兼容接口；桥接是“事前设计”，一开始就预见到系统存在两个正交变化维度。
- **经典源码落地**：Java JDBC（DriverManager 与各数据库厂商 Driver 实现解耦）；SLF4J 门面与日志底层实现。

#### UML 类图

![图 7：桥接模式（Bridge Pattern）UML 类图](assets/07_Bridge.jpg)

*图 7：桥接模式（Bridge Pattern）UML 类图*

#### Java 代码示例 · BridgeDemo.java

```java
public class BridgeDemo {
    public static void main(String[] args) {
        MessageSender sms = new SmsSender();
        MessageSender email = new EmailSender();

        new NormalNotification(email).notifyUser("您的月度账单已生成。");
        new UrgentNotification(sms).notifyUser("服务器 CPU 使用率超过 95%！");
        new UrgentNotification(email).notifyUser("数据库连接池已满！");
    }
}

interface MessageSender {
    void send(String message);
}

class SmsSender implements MessageSender {
    @Override public void send(String msg) { System.out.println("【短信发送】" + msg); }
}

class EmailSender implements MessageSender {
    @Override public void send(String msg) { System.out.println("【邮件发送】" + msg); }
}

abstract class Notification {
    protected final MessageSender sender; // 这就是那座“桥”
    public Notification(MessageSender sender) { this.sender = sender; }
    public abstract void notifyUser(String content);
}

class NormalNotification extends Notification {
    public NormalNotification(MessageSender sender) { super(sender); }
    @Override public void notifyUser(String content) { sender.send("[普通消息] " + content); }
}

class UrgentNotification extends Notification {
    public UrgentNotification(MessageSender sender) { super(sender); }
    @Override public void notifyUser(String content) {
        System.out.println(">>> 触发高优先级告警日志 <<<");
        sender.send("[紧急加急!!!] " + content);
    }
}
```

### 08. 组合模式 (Composite Pattern)

#### 核心概念与实战要点 · 案例：树形文件系统（文件 × 文件夹递归统计）

- **核心意图**：将对象组合成树形结构以表示“部分-整体”层次，使客户端用一致方式处理单个对象和组合容器。
- **关键结构**：容器节点 Folder 自己实现 FileSystemNode 接口，同时内部聚合 List<FileSystemNode>，从而自然完成递归遍历与汇总。
- **安全 vs 透明模式**：把 add/remove 只放在 Folder 中叫安全模式（编译期防误调，Java 实战更推荐）；提进公共接口叫透明模式。
- **经典源码落地**：MyBatis 动态 SQL 的 SqlNode（MixedSqlNode）；Spring MVC HandlerMethodArgumentResolverComposite；公司组织架构与多级菜单。

#### UML 类图

![图 8：组合模式（Composite Pattern）UML 类图](assets/08_Composite.jpg)

*图 8：组合模式（Composite Pattern）UML 类图*

#### Java 代码示例 · CompositeDemo.java

```java
import java.util.*;

public class CompositeDemo {
    public static void main(String[] args) {
        FileSystemNode resume = new FileLeaf("简历.pdf", 120);
        FileSystemNode notes = new FileLeaf("设计模式笔记.md", 80);
        FileSystemNode code = new FileLeaf("BridgeDemo.java", 15);

        Folder studyFolder = new Folder("学习资料");
        studyFolder.add(notes);
        studyFolder.add(code);

        Folder root = new Folder("我的文档");
        root.add(resume);
        root.add(studyFolder);

        root.display("");
        System.out.println("「我的文档」总大小: " + root.getSize() + " KB");
    }
}

interface FileSystemNode {
    int getSize();
    void display(String indent);
}

class FileLeaf implements FileSystemNode {
    private final String name;
    private final int size;
    public FileLeaf(String name, int size) { this.name = name; this.size = size; }
    @Override public int getSize() { return size; }
    @Override public void display(String indent) {
        System.out.println(indent + "📄 " + name + " (" + size + " KB)");
    }
}

class Folder implements FileSystemNode {
    private final String name;
    private final List<FileSystemNode> children = new ArrayList<>();
    public Folder(String name) { this.name = name; }
    public void add(FileSystemNode node) { children.add(node); }
    public void remove(FileSystemNode node) { children.remove(node); }

    @Override
    public int getSize() {
        int total = 0;
        for (FileSystemNode child : children) total += child.getSize();
        return total;
    }

    @Override
    public void display(String indent) {
        System.out.println(indent + "📁 " + name + " (共 " + getSize() + " KB)");
        for (FileSystemNode child : children) child.display(indent + "    ");
    }
}
```

### 09. 装饰器模式 (Decorator Pattern)

#### 核心概念与实战要点 · 案例：咖啡动态加料（俄罗斯套娃式叠加职责）

- **核心意图**：在不改变原有接口、不修改原类代码的前提下，在运行时将对象一层层包装以动态叠加新功能。
- **保接口、加功能**：抽象装饰器 CoffeeDecorator 既实现 Coffee 接口，又持有被包装的 Coffee 对象，因此包装前后类型不变，可无限套娃叠加。
- **对比适配器与组合**：适配器改变接口（A→B），装饰器保持接口（A→A）；组合模式一对多构建树，装饰器一对一链式增强。
- **经典源码落地**：Java I/O 流（BufferedInputStream 包装 FileInputStream）；Collections.synchronizedList；Servlet HttpServletRequestWrapper。

#### UML 类图

![图 9：装饰器模式（Decorator Pattern）UML 类图](assets/09_Decorator.jpg)

*图 9：装饰器模式（Decorator Pattern）UML 类图*

#### Java 代码示例 · DecoratorDemo.java

```java
public class DecoratorDemo {
    public static void main(String[] args) {
        Coffee coffee = new Americano();
        coffee = new MilkDecorator(coffee);
        coffee = new CaramelDecorator(coffee);
        System.out.println("订单: " + coffee.getDescription() + " | 价格: ¥" + coffee.getCost());

        Coffee doubleMilk = new MilkDecorator(new MilkDecorator(new Americano()));
        System.out.println("订单: " + doubleMilk.getDescription() + " | 价格: ¥" + doubleMilk.getCost());
    }
}

interface Coffee {
    String getDescription();
    double getCost();
}

class Americano implements Coffee {
    @Override public String getDescription() { return "美式咖啡"; }
    @Override public double getCost() { return 15.0; }
}

abstract class CoffeeDecorator implements Coffee {
    protected final Coffee coffee;
    public CoffeeDecorator(Coffee coffee) { this.coffee = coffee; }
    @Override public String getDescription() { return coffee.getDescription(); }
    @Override public double getCost() { return coffee.getCost(); }
}

class MilkDecorator extends CoffeeDecorator {
    public MilkDecorator(Coffee coffee) { super(coffee); }
    @Override public String getDescription() { return super.getDescription() + " + 牛奶"; }
    @Override public double getCost() { return super.getCost() + 3.0; }
}

class CaramelDecorator extends CoffeeDecorator {
    public CaramelDecorator(Coffee coffee) { super(coffee); }
    @Override public String getDescription() { return super.getDescription() + " + 焦糖"; }
    @Override public double getCost() { return super.getCost() + 4.0; }
}
```

### 10. 外观模式（门面模式） (Facade Pattern)

#### 核心概念与实战要点 · 案例：智能家庭影院一键观影总控

- **核心意图**：为一组复杂的子系统提供统一、简洁的高层入口，屏蔽内部繁琐调用顺序，贯彻迪米特法则。
- **单向对外封装**：客户端只依赖外观类，底层子系统（投影仪、音响、灯光）根本不知道外观类的存在；高级调用方仍可直接访问子系统。
- **对比适配器**：适配器通常是 1 对 1 解决接口不兼容；外观通常是 1 对多把一堆子系统编排成一个全新的极简高层接口。
- **经典源码落地**：SLF4J 日志门面；Tomcat RequestFacade / ResponseFacade；微服务 API Gateway 与 BFF 聚合层。

#### UML 类图

![图 10：外观模式（门面模式）（Facade Pattern）UML 类图](assets/10_Facade.jpg)

*图 10：外观模式（门面模式）（Facade Pattern）UML 类图*

#### Java 代码示例 · FacadeDemo.java

```java
public class FacadeDemo {
    public static void main(String[] args) {
        HomeTheaterFacade theater = new HomeTheaterFacade(
                new Projector(), new SoundSystem(), new Lights());
        theater.watchMovie("星际穿越");
        theater.endMovie();
    }
}

class HomeTheaterFacade {
    private final Projector projector;
    private final SoundSystem sound;
    private final Lights lights;

    public HomeTheaterFacade(Projector p, SoundSystem s, Lights l) {
        this.projector = p; this.sound = s; this.lights = l;
    }

    public void watchMovie(String movie) {
        System.out.println(">>> 一键开启观影：《" + movie + "》");
        lights.dim(20);
        projector.on();
        projector.setInput("HDMI-1");
        sound.on();
        sound.setVolume(75);
    }

    public void endMovie() {
        System.out.println(">>> 一键关闭家庭影院");
        sound.off();
        projector.off();
        lights.on();
    }
}

class Projector {
    public void on() { System.out.println("投影仪：开机"); }
    public void setInput(String s) { System.out.println("投影仪：输入源 -> " + s); }
    public void off() { System.out.println("投影仪：关机"); }
}
class SoundSystem {
    public void on() { System.out.println("音响：开启"); }
    public void setVolume(int v) { System.out.println("音响：音量 -> " + v); }
    public void off() { System.out.println("音响：关闭"); }
}
class Lights {
    public void dim(int l) { System.out.println("灯光：调暗至 " + l + "%"); }
    public void on() { System.out.println("灯光：恢复照明"); }
}
```

### 11. 享元模式 (Flyweight Pattern)

#### 核心概念与实战要点 · 案例：围棋棋子共享池（内部状态 × 外部状态）

- **核心意图**：通过共享大量细粒度相似对象的不可变部分，大幅降低系统内存占用和 GC 压力。
- **状态拆分是灵魂**：内部状态（如棋子颜色）可共享且必须不可变（final），留在享元对象内；外部状态（如落子坐标 x, y）随场景变化，由客户端调用时传入。
- **对比单例与对象池**：单例全局仅 1 个实例；享元可有多个不同内部状态的共享实例且可并发共享（省内存）；连接池强调借用/归还独占（省创建时间）。
- **经典源码落地**：JDK Integer.valueOf()（默认缓存 -128~127）；JVM String 常量池。

#### UML 类图

![图 11：享元模式（Flyweight Pattern）UML 类图](assets/11_Flyweight.jpg)

*图 11：享元模式（Flyweight Pattern）UML 类图*

#### Java 代码示例 · FlyweightDemo.java

```java
import java.util.*;

public class FlyweightDemo {
    public static void main(String[] args) {
        ChessPieceFactory factory = new ChessPieceFactory();
        ChessPiece b1 = factory.getPiece("黑"); b1.draw(3, 3);
        ChessPiece w1 = factory.getPiece("白"); w1.draw(15, 15);
        ChessPiece b2 = factory.getPiece("黑"); b2.draw(3, 15);

        System.out.println("b1 == b2: " + (b1 == b2));
        System.out.println("池中实际创建对象数: " + factory.getPoolSize());
    }
}

interface ChessPiece {
    void draw(int x, int y);
}

class GoPiece implements ChessPiece {
    private final String color; // 内部状态：可共享、不可变

    public GoPiece(String color) {
        this.color = color;
        System.out.println(">>> [首次创建] 生成「" + color + "棋」享元对象");
    }

    @Override
    public void draw(int x, int y) {
        System.out.println("在坐标 (" + x + ", " + y + ") 落下一颗【" + color + "棋】");
    }
}

class ChessPieceFactory {
    private final Map<String, ChessPiece> pool = new HashMap<>();

    public ChessPiece getPiece(String color) {
        return pool.computeIfAbsent(color, GoPiece::new);
    }

    public int getPoolSize() { return pool.size(); }
}
```

### 12. 代理模式 (Proxy Pattern)

#### 核心概念与实战要点 · 案例：视频服务权限拦截、延迟加载与日志代理

- **核心意图**：为真实对象提供一个替身或占位符，由代理类统一控制对真实对象的访问、生命周期与非业务横切逻辑。
- **四大典型用途**：保护代理（权限校验）、虚拟代理（延迟加载重资源）、日志/缓存/监控代理、远程代理（RPC/OpenFeign）。
- **静态代理 vs 动态代理**：静态代理需手工编写代理类；Java 框架普遍使用运行时动态代理——JDK 动态代理（基于接口 Proxy）与 CGLIB 动态代理（基于继承子类）。
- **经典源码落地**：Spring AOP 与 @Transactional；MyBatis MapperProxy；Spring Cloud OpenFeign / Dubbo。

#### UML 类图

![图 12：代理模式（Proxy Pattern）UML 类图](assets/12_Proxy.jpg)

*图 12：代理模式（Proxy Pattern）UML 类图*

#### Java 代码示例 · ProxyDemo.java

```java
public class ProxyDemo {
    public static void main(String[] args) {
        VideoService guest = new VideoServiceProxy("GUEST");
        guest.play("4K 架构师实战课.mp4");

        VideoService vip = new VideoServiceProxy("VIP");
        vip.play("4K 架构师实战课.mp4");
        vip.play("Spring 源码精讲.mp4");
    }
}

interface VideoService {
    void play(String videoName);
}

class RealVideoService implements VideoService {
    public RealVideoService() {
        System.out.println(">>> [重资源初始化] 启动底层 4K 视频解码引擎...");
    }
    @Override
    public void play(String videoName) {
        System.out.println("正在播放高清视频：《" + videoName + "》");
    }
}

class VideoServiceProxy implements VideoService {
    private RealVideoService realService; // 延迟加载
    private final String userRole;

    public VideoServiceProxy(String userRole) { this.userRole = userRole; }

    @Override
    public void play(String videoName) {
        if (!"VIP".equals(userRole)) {
            System.out.println("[代理拦截] 身份 " + userRole + " 无权播放《" + videoName + "》");
            return;
        }
        if (realService == null) realService = new RealVideoService();
        System.out.println("[代理日志] 开始播放：" + videoName);
        realService.play(videoName);
    }
}
```

---

## 第三部分：行为型模式（Behavioral Patterns · 共 10 种）

> 行为型模式专注于「对象之间如何分工协作与通信」：把容易变化的算法、状态流转、请求链路与事件广播抽象解耦，是日常业务开发消灭臃肿 if-else 的主力武器。

### 13. 责任链模式 (Chain of Responsibility Pattern)

#### 核心概念与实战要点 · 案例：请假逐级审批链（组长 → 经理 → 总监）

- **核心意图**：将多个处理节点连成一条链，使请求沿链传递直到被处理或拦截，解耦请求发送者与具体接收者。
- **两种实战形态**：纯责任链（独占处理，谁有权限谁终结）与功能拦截链（全链路接力加工，如鉴权→限流→日志）。
- **避坑提醒**：切忌配置出环形链表导致栈溢出；链尾建议加上兜底逻辑防止请求静默丢失。
- **经典源码落地**：Servlet FilterChain；Spring MVC HandlerExecutionChain；Spring Security 过滤器链；Netty ChannelPipeline。

#### UML 类图

![图 13：责任链模式（Chain of Responsibility Pattern）UML 类图](assets/13_ChainOfResponsibility.jpg)

*图 13：责任链模式（Chain of Responsibility Pattern）UML 类图*

#### Java 代码示例 · ChainOfResponsibilityDemo.java

```java
public class ChainOfResponsibilityDemo {
    public static void main(String[] args) {
        Approver leader = new TeamLeader();
        Approver manager = new Manager();
        Approver director = new Director();
        leader.setNext(manager).setNext(director);

        leader.handleRequest(1);
        leader.handleRequest(3);
        leader.handleRequest(6);
        leader.handleRequest(15);
    }
}

abstract class Approver {
    protected Approver next;
    public Approver setNext(Approver next) { this.next = next; return next; }
    public abstract void handleRequest(int days);
}

class TeamLeader extends Approver {
    @Override public void handleRequest(int days) {
        if (days <= 1) System.out.println("【组长】批准 " + days + " 天假");
        else if (next != null) next.handleRequest(days);
    }
}

class Manager extends Approver {
    @Override public void handleRequest(int days) {
        if (days <= 3) System.out.println("【经理】批准 " + days + " 天假");
        else if (next != null) next.handleRequest(days);
    }
}

class Director extends Approver {
    @Override public void handleRequest(int days) {
        if (days <= 7) System.out.println("【总监】批准 " + days + " 天假");
        else System.out.println("【总监】" + days + " 天超出上限，需 CEO 特批");
    }
}
```

### 14. 命令模式 (Command Pattern)

#### 核心概念与实战要点 · 案例：智能遥控器与历史撤销栈（Invoker × Command × Receiver）

- **核心意图**：将操作请求封装成独立对象，解耦调用者与真实执行者，从而轻松支持排队、延迟、宏命令与撤销/重做。
- **四大延伸能力**：操作入栈实现 Ctrl+Z 撤销、塞入线程池异步排队执行、组合多条命令为宏命令、序列化落盘做审计回放。
- **对比策略模式**：策略模式做同一件事的不同算法；命令模式封装各种毫不相关的动作，强调请求的对象化与解耦。
- **经典源码落地**：JDK Runnable / Callable + ExecutorService 线程池；Quartz Job；编辑器撤销栈与 CQRS 架构。

#### UML 类图

![图 14：命令模式（Command Pattern）UML 类图](assets/14_Command.jpg)

*图 14：命令模式（Command Pattern）UML 类图*

#### Java 代码示例 · CommandDemo.java

```java
import java.util.*;

public class CommandDemo {
    public static void main(String[] args) {
        SmartLight light = new SmartLight();
        RemoteControl remote = new RemoteControl();

        remote.setCommand(new LightOnCommand(light));
        remote.pressButton();

        remote.setCommand(new LightOffCommand(light));
        remote.pressButton();

        remote.pressUndo(); // 撤销关灯 -> 恢复开灯
        remote.pressUndo(); // 撤销开灯 -> 恢复关灯
    }
}

class SmartLight {
    public void turnOn() { System.out.println("【智能灯】已打开"); }
    public void turnOff() { System.out.println("【智能灯】已关闭"); }
}

interface Command {
    void execute();
    void undo();
}

class LightOnCommand implements Command {
    private final SmartLight light;
    public LightOnCommand(SmartLight light) { this.light = light; }
    @Override public void execute() { light.turnOn(); }
    @Override public void undo() { System.out.print("[撤销] "); light.turnOff(); }
}

class LightOffCommand implements Command {
    private final SmartLight light;
    public LightOffCommand(SmartLight light) { this.light = light; }
    @Override public void execute() { light.turnOff(); }
    @Override public void undo() { System.out.print("[撤销] "); light.turnOn(); }
}

class RemoteControl {
    private Command command;
    private final Deque<Command> history = new ArrayDeque<>();
    public void setCommand(Command cmd) { this.command = cmd; }
    public void pressButton() {
        if (command != null) { command.execute(); history.push(command); }
    }
    public void pressUndo() {
        if (!history.isEmpty()) history.pop().undo();
    }
}
```

### 15. 迭代器模式 (Iterator Pattern)

#### 核心概念与实战要点 · 案例：音乐播放列表顺序遍历（数据存储 × 游标解耦）

- **核心意图**：提供一种统一方法顺序访问集合中的各个元素，而无需暴露集合底层的数组、链表或树形数据结构。
- **核心收益**：屏蔽底层存储差异、可为同一集合派生多种遍历顺序（正序/倒序/随机）、支持多个独立游标并发遍历。
- **高频面试坑点**：Java 集合遍历期间直接调用 list.remove() 会触发 fail-fast 抛出 ConcurrentModificationException，应改用 iterator.remove() 或 list.removeIf()。
- **经典源码落地**：JDK Iterable<T> 与 Iterator<T>（Java 增强 for-each 语法糖底层即编译为迭代器调用）。

#### UML 类图

![图 15：迭代器模式（Iterator Pattern）UML 类图](assets/15_Iterator.jpg)

*图 15：迭代器模式（Iterator Pattern）UML 类图*

#### Java 代码示例 · IteratorDemo.java

```java
import java.util.NoSuchElementException;

public class IteratorDemo {
    public static void main(String[] args) {
        MusicPlaylist playlist = new MusicPlaylist(5);
        playlist.addSong("晴天 - 周杰伦");
        playlist.addSong("海阔天空 - Beyond");
        playlist.addSong("红豆 - 王菲");

        SongIterator it = playlist.createIterator();
        while (it.hasNext()) {
            System.out.println("正在播放: " + it.next());
        }
    }
}

interface SongIterator {
    boolean hasNext();
    String next();
}

interface Playlist {
    SongIterator createIterator();
}

class MusicPlaylist implements Playlist {
    private final String[] songs;
    private int size = 0;
    public MusicPlaylist(int cap) { this.songs = new String[cap]; }
    public void addSong(String s) { if (size < songs.length) songs[size++] = s; }
    String getSongAt(int i) { return songs[i]; }
    int getSize() { return size; }
    @Override public SongIterator createIterator() { return new PlaylistIterator(this); }
}

class PlaylistIterator implements SongIterator {
    private final MusicPlaylist playlist;
    private int index = 0;
    public PlaylistIterator(MusicPlaylist p) { this.playlist = p; }
    @Override public boolean hasNext() { return index < playlist.getSize(); }
    @Override public String next() {
        if (!hasNext()) throw new NoSuchElementException();
        return playlist.getSongAt(index++);
    }
}
```

### 16. 中介者模式 (Mediator Pattern)

#### 核心概念与实战要点 · 案例：群组聊天室（多对多网状耦合 → 一对多星型中转）

- **核心意图**：定义一个中介对象封装一组平级同事对象之间的复杂交互，避免对象两两直接引用形成网状耦合。
- **对比外观模式**：外观模式单向对外（子系统不认识外观类）；中介者模式双向对内（同事类与中介者互相认识，靠中介者来回传话协调）。
- **工程权衡**：同事类变简洁的同时，交互逻辑会向中介者集中，需注意避免中介者膨胀成难以维护的“上帝类”。
- **经典源码落地**：Spring MVC DispatcherServlet（居中协调各核心组件）；GUI 表单多控件联动；MQ 消息中间件的架构级映射。

#### UML 类图

![图 16：中介者模式（Mediator Pattern）UML 类图](assets/16_Mediator.jpg)

*图 16：中介者模式（Mediator Pattern）UML 类图*

#### Java 代码示例 · MediatorDemo.java

```java
import java.util.*;

public class MediatorDemo {
    public static void main(String[] args) {
        ChatMediator room = new ChatRoom();
        User alice = new NormalUser(room, "Alice");
        User bob = new NormalUser(room, "Bob");
        User admin = new AdminUser(room, "群主老张");

        room.addUser(alice); room.addUser(bob); room.addUser(admin);
        alice.send("大家好，今晚一起复习设计模式吗？");
        admin.send("今晚 8 点会议室准时开始！");
    }
}

interface ChatMediator {
    void addUser(User user);
    void sendMessage(String msg, User sender);
}

class ChatRoom implements ChatMediator {
    private final List<User> users = new ArrayList<>();
    @Override public void addUser(User user) { users.add(user); }
    @Override public void sendMessage(String msg, User sender) {
        for (User u : users) {
            if (u != sender) u.receive(msg, sender.getName());
        }
    }
}

abstract class User {
    protected final ChatMediator mediator;
    protected final String name;
    public User(ChatMediator m, String name) { this.mediator = m; this.name = name; }
    public String getName() { return name; }
    public abstract void send(String msg);
    public abstract void receive(String msg, String from);
}

class NormalUser extends User {
    public NormalUser(ChatMediator m, String name) { super(m, name); }
    @Override public void send(String msg) { mediator.sendMessage(msg, this); }
    @Override public void receive(String msg, String from) {
        System.out.println("  -> [" + name + "] 收到来自 " + from + ": " + msg);
    }
}

class AdminUser extends User {
    public AdminUser(ChatMediator m, String name) { super(m, name); }
    @Override public void send(String msg) { mediator.sendMessage("【群公告】" + msg, this); }
    @Override public void receive(String msg, String from) {
        System.out.println("  -> [管理员 " + name + "] 收到来自 " + from + ": " + msg);
    }
}
```

### 17. 备忘录模式 (Memento Pattern)

#### 核心概念与实战要点 · 案例：文本编辑器状态快照与历史回滚

- **核心意图**：在不破坏封装性的前提下捕获并保存对象在某一时刻的内部状态，交由外部管理者保管，以便随时恢复。
- **三角色分工**：发起人 TextEditor 负责打包/还原快照；备忘录 EditorMemento 冻结不可变数据；管理者 HistoryManager 只管栈的存取不碰内部数据。
- **封装与内存优化**：可通过包级私有或窄接口隐藏快照读方法；高频率编辑场景需限制历史栈上限或结合增量 Diff 控制内存。
- **经典源码落地**：JDBC 事务保存点 Savepoint；Git Commit/Stash；游戏存档与前端时间旅行调试（Redux DevTools）。

#### UML 类图

![图 17：备忘录模式（Memento Pattern）UML 类图](assets/17_Memento.jpg)

*图 17：备忘录模式（Memento Pattern）UML 类图*

#### Java 代码示例 · MementoDemo.java

```java
import java.util.*;

public class MementoDemo {
    public static void main(String[] args) {
        TextEditor editor = new TextEditor();
        HistoryManager history = new HistoryManager();

        editor.type("第一段：设计模式笔记。");
        history.push(editor.save());

        editor.type("第二段：学习备忘录模式。");
        history.push(editor.save());

        editor.type("误输入乱码!!!");
        System.out.println("误操作后: " + editor.getContent());

        editor.restore(history.pop());
        System.out.println("撤销1次后: " + editor.getContent());
        editor.restore(history.pop());
        System.out.println("撤销2次后: " + editor.getContent());
    }
}

class TextEditor {
    private String content = "";
    public void type(String text) { this.content += text; }
    public String getContent() { return content; }
    public EditorMemento save() { return new EditorMemento(this.content); }
    public void restore(EditorMemento m) { if (m != null) this.content = m.getSavedContent(); }
}

class EditorMemento {
    private final String content;
    public EditorMemento(String content) { this.content = content; }
    public String getSavedContent() { return content; }
}

class HistoryManager {
    private final Deque<EditorMemento> history = new ArrayDeque<>();
    public void push(EditorMemento m) { history.push(m); }
    public EditorMemento pop() { return history.isEmpty() ? null : history.pop(); }
}
```

### 18. 观察者模式 (Observer Pattern)

#### 核心概念与实战要点 · 案例：电商商品降价提醒（一对多状态变更广播）

- **核心意图**：定义对象间的一对多依赖关系，每当主题状态变化时自动通知所有订阅观察者并触发各自更新。
- **推模型 vs 拉模型**：推模型直接把变化数据作为参数推送给观察者；拉模型只传主题或事件对象，由观察者按需提取字段。
- **工程三大避坑**：同步通知时需防慢观察者阻塞主流程（常结合异步线程池 + try-catch 异常隔离）、用完及时 detach 防内存泄漏、避免循环触发。
- **经典源码落地**：Spring ApplicationEventPublisher + @EventListener（后端最常用）；JDK PropertyChangeListener / Flow；Vue 响应式与 RxJava。

#### UML 类图

![图 18：观察者模式（Observer Pattern）UML 类图](assets/18_Observer.jpg)

*图 18：观察者模式（Observer Pattern）UML 类图*

#### Java 代码示例 · ObserverDemo.java

```java
import java.util.*;

public class ObserverDemo {
    public static void main(String[] args) {
        Product laptop = new Product("高性能轻薄本", 6999.0);
        Observer alice = new AppUser("Alice");
        Observer bob = new AppUser("Bob");
        Observer mail = new EmailSubscriber("buyer@example.com");

        laptop.attach(alice); laptop.attach(bob); laptop.attach(mail);
        laptop.setPrice(5999.0);

        laptop.detach(bob);
        laptop.setPrice(5499.0);
    }
}

interface Observer { void update(String product, double price); }
interface Subject {
    void attach(Observer o);
    void detach(Observer o);
    void notifyObservers();
}

class Product implements Subject {
    private final String name;
    private double price;
    private final List<Observer> observers = new ArrayList<>();
    public Product(String name, double price) { this.name = name; this.price = price; }

    public void setPrice(double newPrice) {
        double old = this.price; this.price = newPrice;
        if (newPrice < old) notifyObservers();
    }
    @Override public void attach(Observer o) { if (!observers.contains(o)) observers.add(o); }
    @Override public void detach(Observer o) { observers.remove(o); }
    @Override public void notifyObservers() {
        for (Observer o : observers) o.update(name, price);
    }
}

class AppUser implements Observer {
    private final String user;
    public AppUser(String user) { this.user = user; }
    @Override public void update(String p, double price) {
        System.out.println("[App推送] " + user + "：「" + p + "」已降至 ¥" + price);
    }
}

class EmailSubscriber implements Observer {
    private final String email;
    public EmailSubscriber(String email) { this.email = email; }
    @Override public void update(String p, double price) {
        System.out.println("[邮件提醒] " + email + "：「" + p + "」促销价 ¥" + price);
    }
}
```

### 19. 状态模式 (State Pattern)

#### 核心概念与实战要点 · 案例：文档审核流转状态机（草稿 ⇄ 审核中 → 已发布）

- **核心意图**：允许对象在内部状态改变时自动改变其行为，将各状态的行为与流转规则封装到独立状态类中消除大段 switch。
- **状态自动流转**：Document 持有当前的 DocumentState，状态接口的方法接收 Document 参数。本例中，DraftState 和 ReviewState 调用 doc.setState(...) 切换状态，PublishedState 不再切换。
- **联动享元复用**：无成员变量的具体状态类在生产高并发下通常做成单例/Spring Bean 复用，避免频繁 new 产生大量短命对象。
- **经典源码落地**：电商订单/工单审批流转；Spring Statemachine；阿里 COLA StateMachine；TCP 连接状态机。

#### UML 类图

![图 19：状态模式（State Pattern）UML 类图](assets/19_State.jpg)

*图 19：状态模式（State Pattern）UML 类图*

#### Java 代码示例 · StateDemo.java

```java
public class StateDemo {
    public static void main(String[] args) {
        Document doc = new Document();
        doc.approve(); // 草稿态拒绝
        doc.submit();  // 草稿 -> 审核中
        doc.reject();  // 审核中 -> 草稿
        doc.submit();  // 草稿 -> 审核中
        doc.approve(); // 审核中 -> 已发布
        doc.reject();  // 已发布拒绝
    }
}

class Document {
    private DocumentState state = new DraftState();
    public void setState(DocumentState state) { this.state = state; }
    public void submit() { state.submit(this); }
    public void approve() { state.approve(this); }
    public void reject() { state.reject(this); }
}

interface DocumentState {
    void submit(Document doc);
    void approve(Document doc);
    void reject(Document doc);
}

class DraftState implements DocumentState {
    @Override public void submit(Document d) {
        System.out.println("【草稿】已提交 -> 审核中"); d.setState(new ReviewState());
    }
    @Override public void approve(Document d) { System.out.println("【草稿】拒绝：尚未提交审核"); }
    @Override public void reject(Document d) { System.out.println("【草稿】拒绝：已是草稿状态"); }
}

class ReviewState implements DocumentState {
    @Override public void submit(Document d) { System.out.println("【审核中】请勿重复提交"); }
    @Override public void approve(Document d) {
        System.out.println("【审核中】审核通过 -> 已发布"); d.setState(new PublishedState());
    }
    @Override public void reject(Document d) {
        System.out.println("【审核中】审核打回 -> 草稿"); d.setState(new DraftState());
    }
}

class PublishedState implements DocumentState {
    @Override public void submit(Document d) { System.out.println("【已发布】无需再提交"); }
    @Override public void approve(Document d) { System.out.println("【已发布】已是发布状态"); }
    @Override public void reject(Document d) { System.out.println("【已发布】不能直接打回"); }
}
```

### 20. 策略模式 (Strategy Pattern)

#### 核心概念与实战要点 · 案例：电商计价优惠策略（原价 × 会员8折 × 满减）

- **核心意图**：定义一系列可平等互换的算法并各自独立封装，使算法可随场景动态切换且不修改上下文代码。
- **Spring Boot 黄金组合**：策略模式 + Map 注册表（直接注入 Map<String, DiscountStrategy>），按促销类型编码 O(1) 路由，彻底消灭业务代码里的多层 if-else。
- **轻量化写法**：单方法策略接口在 Java 8+ 中可直接用 Lambda 传入；仅当策略较复杂或依赖外部 Bean 时拆成独立类。
- **经典源码落地**：JDK Comparator<T>；线程池拒绝策略 RejectedExecutionHandler；Spring Resource 资源加载策略。

#### UML 类图

![图 20：策略模式（Strategy Pattern）UML 类图](assets/20_Strategy.jpg)

*图 20：策略模式（Strategy Pattern）UML 类图*

#### Java 代码示例 · StrategyDemo.java

```java
public class StrategyDemo {
    public static void main(String[] args) {
        double amount = 250.0;
        PriceCalculator calc = new PriceCalculator(new NoDiscountStrategy());
        System.out.println("原价: ¥" + calc.checkout(amount));

        calc.setStrategy(new VipDiscountStrategy());
        System.out.println("VIP 8折: ¥" + calc.checkout(amount));

        calc.setStrategy(new FullReductionStrategy());
        System.out.println("满200减30: ¥" + calc.checkout(amount));
    }
}

interface DiscountStrategy {
    double calculate(double amount);
}

class NoDiscountStrategy implements DiscountStrategy {
    @Override public double calculate(double amount) { return amount; }
}

class VipDiscountStrategy implements DiscountStrategy {
    @Override public double calculate(double amount) { return amount * 0.8; }
}

class FullReductionStrategy implements DiscountStrategy {
    @Override public double calculate(double amount) {
        return amount >= 200.0 ? amount - 30.0 : amount;
    }
}

class PriceCalculator {
    private DiscountStrategy strategy;
    public PriceCalculator(DiscountStrategy s) { this.strategy = s; }
    public void setStrategy(DiscountStrategy s) { this.strategy = s; }
    public double checkout(double amount) { return strategy.calculate(amount); }
}
```

### 21. 模板方法模式 (Template Method Pattern)

#### 核心概念与实战要点 · 案例：数据导出流水线（固定骨架 × 钩子扩展）

- **核心意图**：在抽象父类中用 final 方法固定算法主干流程，将可变步骤延迟给子类填空，并通过钩子方法提供可选扩展点。
- **好莱坞原则**：“别调用我们，我们会调用你”——父类掌控整体顺序，在合适节点反向回调子类的 abstract 方法和 Hook 钩子方法。
- **现代回调升级**：为避免 Java 单继承限制，Spring JdbcTemplate / TransactionTemplate / RedisTemplate 将“继承填空”演进为“传入回调 Lambda”。
- **经典源码落地**：JDK 并发基石 AbstractQueuedSynchronizer (AQS)；HttpServlet.service()；Spring AbstractApplicationContext.refresh()。

#### UML 类图

![图 21：模板方法模式（Template Method Pattern）UML 类图](assets/21_TemplateMethod.jpg)

*图 21：模板方法模式（Template Method Pattern）UML 类图*

#### Java 代码示例 · TemplateMethodDemo.java

```java
public class TemplateMethodDemo {
    public static void main(String[] args) {
        String raw = "Alice:95,Bob:88";
        new CsvExporter().export(raw);
        new JsonExporter().export(raw);
    }
}

abstract class DataExporter {
    // final 模板方法：锁定固定执行骨架
    public final void export(String raw) {
        String data = format(raw);
        if (needCompress()) {
            data = compress(data);
        }
        save(data);
    }

    protected abstract String format(String raw); // 必填差异步骤
    protected boolean needCompress() { return false; } // 可选钩子方法

    private String compress(String content) { return "GZIP(" + content + ")"; }
    private void save(String content) { System.out.println("写入磁盘 -> " + content); }
}

class CsvExporter extends DataExporter {
    @Override
    protected String format(String raw) { return raw.replace(":", ",").replace(",", " | "); }
}

class JsonExporter extends DataExporter {
    @Override
    protected String format(String raw) { return "{\"records\": \"" + raw + "\"}"; }
    @Override
    protected boolean needCompress() { return true; }
}
```

### 22. 访问者模式 (Visitor Pattern)

#### 核心概念与实战要点 · 案例：购物车商品多维结算（计税 × 算运费双分派）

- **核心意图**：将稳定的数据结构（元素）与作用于其上的多变操作（访问者）解耦，不修改元素类即可持续追加新操作。
- **双分派原理**：Java 方法重载在编译期静态绑定，因此先通过 element.accept(visitor) 运行时定位真实元素类型，再由元素内部调用 visitor.visit(this) 精准命中对应重载方法。
- **严格前提与演进**：新增操作（访问者）极易，新增元素类改动极大；Java 21+ 简单封闭结构可用 sealed interface + switch 模式匹配替代繁琐样板。
- **经典源码落地**：JDK NIO Files.walkFileTree(FileVisitor)；字节码框架 ASM（ClassVisitor / MethodVisitor）；Javac 与 Antlr AST 语法树遍历。

#### UML 类图

![图 22：访问者模式（Visitor Pattern）UML 类图](assets/22_Visitor.jpg)

*图 22：访问者模式（Visitor Pattern）UML 类图*

#### Java 代码示例 · VisitorDemo.java

```java
import java.util.List;

public class VisitorDemo {
    public static void main(String[] args) {
        List<ProductElement> cart = List.of(
                new Book("设计模式精讲", 80.0),
                new Electronics("降噪蓝牙耳机", 1200.0)
        );

        TaxVisitor taxVisitor = new TaxVisitor();
        ShippingVisitor shipVisitor = new ShippingVisitor();
        for (ProductElement item : cart) {
            item.accept(taxVisitor);
            item.accept(shipVisitor);
        }
        System.out.println("合计税费: ¥" + taxVisitor.getTotalTax()
                + " | 合计运费: ¥" + shipVisitor.getTotalShipping());
    }
}

interface ProductElement { void accept(ProductVisitor v); }

class Book implements ProductElement {
    private final String title; private final double price;
    public Book(String t, double p) { this.title = t; this.price = p; }
    public String getTitle() { return title; }
    public double getPrice() { return price; }
    @Override public void accept(ProductVisitor v) { v.visit(this); } // 双分派
}

class Electronics implements ProductElement {
    private final String name; private final double price;
    public Electronics(String n, double p) { this.name = n; this.price = p; }
    public String getName() { return name; }
    public double getPrice() { return price; }
    @Override public void accept(ProductVisitor v) { v.visit(this); } // 双分派
}

interface ProductVisitor {
    void visit(Book b);
    void visit(Electronics e);
}

class TaxVisitor implements ProductVisitor {
    private double totalTax = 0;
    @Override public void visit(Book b) { System.out.println("[计税] 图书免税: " + b.getTitle()); }
    @Override public void visit(Electronics e) {
        double tax = e.getPrice() * 0.13; totalTax += tax;
        System.out.println("[计税] 数码税费 ¥" + tax + ": " + e.getName());
    }
    public double getTotalTax() { return totalTax; }
}

class ShippingVisitor implements ProductVisitor {
    private double totalShipping = 0;
    @Override public void visit(Book b) { totalShipping += 5.0; }
    @Override public void visit(Electronics e) { totalShipping += 20.0; }
    public double getTotalShipping() { return totalShipping; }
}
```

---

## 第四部分：高频易混设计模式对比速查

以下汇总了面试与工程设计中最容易混淆的几组相似模式，抓住「核心意图」与「箭头方向」即可一眼区分：

### 1. 装饰器模式 vs. 代理模式 vs. 适配器模式 vs. 组合模式

| 模式 | 接口是否变化 | 持有对象数 | 核心意图 | 一句话联想 |
| :--- | :--- | :--- | :--- | :--- |
| 适配器模式 | 改变（A → B） | 通常 1 个 | 消除已有接口不兼容 | Type-C 转接头 |
| 装饰器模式 | 不变（A → A） | 1 个（多层套娃） | 动态叠加增强业务功能 | 咖啡加牛奶加焦糖 |
| 代理模式 | 不变（A → A） | 通常 1 个 | 控制访问、懒加载、加权限/日志/事务 | 明星的经纪人 |
| 组合模式 | 不变（A → A） | 多个（List） | 统一遍历树形“部分-整体”层级 | 文件夹套文件 |

### 2. 外观模式 vs. 中介者模式 vs. 观察者模式

| 模式 | 交互方向 | 底层是否知晓中间人 | 核心目的 | 典型例子 |
| :--- | :--- | :--- | :--- | :--- |
| 外观模式 (结构型) | 单向对外（上 → 下） | 不知道 | 给外部客户端提供极简“一键入口” | 家庭影院总控 / SLF4J |
| 中介者模式 (行为型) | 双向对内（同事 ⇄ 中介） | 知道（互相持有引用） | 解耦内部平级对象的网状互调 | 群组聊天室 / 机场塔台 |
| 观察者模式 (行为型) | 单向广播（主题 → 观察者） | 观察者被动接收通知 | 一对多状态变更自动推送 | 降价提醒 / Spring Event |

### 3. 状态模式 vs. 策略模式 vs. 模板方法模式

| 模式 | 底层机制 | 谁决定行为切换 | 子类间关系 | 核心场景 |
| :--- | :--- | :--- | :--- | :--- |
| 状态模式 | 对象组合 | 状态内部或上下文自动流转 | 互相知晓先后流转路径 | 文档审核、订单状态机 |
| 策略模式 | 对象组合 | 客户端主动挑选并传入 | 彼此完全独立、平等互换 | 促销折扣、排序、支付渠道 |
| 模板方法模式 | 类继承（或回调） | 父类锁定骨架，子类局部填空 | 复用父类固定主干流程 | 数据导出、AQS、JdbcTemplate |

### 4. 工厂方法 vs. 抽象工厂 vs. 建造者模式

| 模式 | 创建粒度 | 关注重点 | 扩展特点 | 经典案例 |
| :--- | :--- | :--- | :--- | :--- |
| 工厂方法 | 1 个工厂造 1 种产品 | 把 new 哪个具体类延迟给子类 | 新增产品符合开闭原则 | 物流调度 / Collection.iterator() |
| 抽象工厂 | 1 个工厂造 1 套产品族 | 保证同一平台/风格的一组产品配套 | 扩产品族易，扩产品等级难 | 跨平台 UI / JDBC Connection |
| 建造者模式 | 分步拼装 1 个复杂对象 | 固定工序产出不同配置或链式选配 | 避免构造方法参数爆炸 | 房屋建造 / HttpRequest.Builder |

### 5. 享元模式 vs. 单例模式 vs. 原型模式

| 模式 | 对象数量 | 返回的是否同一实例 | 核心目的 | 典型例子 |
| :--- | :--- | :--- | :--- | :--- |
| 单例模式 | 全局仅 1 个 | 是（全局唯一） | 统一控制入口，避免重复创建 | ConfigManager / Runtime |
| 享元模式 | 按内部状态缓存多个 | 同 key 返回同一共享对象 | 共享不可变数据，极致省内存 | 棋子池 / Integer(-128~127) |
| 原型模式 | 每次克隆新实例 | 否（独立深拷贝副本） | 跳过耗时构造，允许副本自由修改 | 模板注册表 / BeanUtils |

### 6. 命令模式 vs. 备忘录模式（同样做撤销 Undo 怎么选）

| 模式 | 撤销实现原理 | 适用操作类型 | 内存占用 | 工程常见配合 |
| :--- | :--- | :--- | :--- | :--- |
| 命令模式 | 执行动作的逆操作（开灯↔关灯） | 逆操作清晰、容易编写 | 较低（只存命令和少量参数） | 常在命令 execute() 前顺手调用备忘录 save() |
| 备忘录模式 | 直接用历史状态快照整体覆写还原 | 操作复杂难以逆推（如滤镜/游戏存档） | 较高（需控制栈深度或做增量） | 命令管触发与历史栈，备忘录管状态快照 |

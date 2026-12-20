---
title: "机器学习笔记"
description: 特征的量纲不同，会怎样影响模型？从归一化、标准化开始，记录交叉验证、网格搜索和回归模型的实践。
date: "2026-01-04"
updated: "2026-01-06"
categories: []
tags: ["机器学习"]
author: "Gary Byd"
license: "CC BY-NC 4.0"
---

# 特征预处理

特征预处理分为标准化和归一化

## 为什么进行归一化、标准化？

特征的**单位或者大小相差较大，或者某特征的方差相比其他的特征要大出几个数量级**，**容易影响（支配）目标结果**，使得一些模型（算法）无法学习到其它的特征。

![image-20260104194656835](assets/image-20260104194656835.png)

## 归一化

通过对原始数据进行变换把数据映射到【mi,mx】(默认为\[0,1\])之间

$$
\begin{cases}
X'=\frac{x-x_{min}}{x_{max}-x_{min}}\\
X''=X'*(m_x-m_i)+mi
\end{cases}
$$

**理解:**

X’是为了拿到x_min到x_max的长度占比

X’'是为了拿到新的区间内长度+上左区间=新的x值

**api:**

数据归一化的API实现

```python
sklearn.preprocessing.MinMaxScaler (feature_range=(0,1)… )
```

feature_range 缩放区间

- 调用 fit_transform(X) 将特征进行归一化缩放

## 标准化

通过对原始数据进行标准化，转换为均值为0标准差为1的标准正态分布的数据

$$
\frac{x-mean}{\sigma}
$$

- mean 为特征的平均值
- σ 为特征的标准差

数据标准化的API实现

```python
sklearn.preprocessing. StandardScaler()
```

调用 fit_transform(X) 将特征进行归一化缩放

------------------------------------------------------------------------

# 超参数选择

## 交叉验证

交叉验证是一种数据集的分割方法，将训练集划分为 n 份，其中一份做验证集、其他n-1份做训练集集

![image-20260104194725724](assets/image-20260104194725724.png)

**交叉验证法原理**：将数据集划分为 cv=10 份：

1.第一次：把第一份数据做验证集，其他数据做训练

2.第二次：把第二份数据做验证集，其他数据做训练

3… 以此类推，总共训练10次，评估10次。

4.使用训练集+验证集多次评估模型，取平均值做交叉验证为模型得分

5.若k=5模型得分最好，再使用全部训练集(训练集+验证集) 对k=5模型再训练一边，再使用测试集对k=5模型做评估

## 网格搜索法

假设我们有两个超参数：

1.  `n_neighbors` = \[3, 5, 7, 9\]
2.  `weights` = \[“uniform”, “distance”\]

我们就是在穷举**所有组合**，可以画成这样一个小表格：

| n_neighbors | weights  | 组合编号 |
|-------------|----------|----------|
| 3           | uniform  | 1        |
| 3           | distance | 2        |
| 5           | uniform  | 3        |
| 5           | distance | 4        |
| 7           | uniform  | 5        |
| 7           | distance | 6        |
| 9           | uniform  | 7        |
| 9           | distance | 8        |

可以看出我们的网格搜索法就是将所有的存在的超参数组合进行训练

**优点**：

- 简单直观，易于理解和实现。
- 能够系统地探索超参数空间。

**缺点**：

- 当超参数空间较大时，计算成本非常高。
- 可能无法找到全局最优解，尤其是在超参数空间不连续或存在多个局部最优解时。

交叉验证网格搜索的API:

![image-20260104194858340](assets/image-20260104194858340.png)

## 运用案例

```python
from sklearn.datasets import load_iris          # 加载鸢尾花测试集的.
from sklearn.model_selection import train_test_split, GridSearchCV    # 分割训练集和测试集的, 网格搜索的
from sklearn.preprocessing import StandardScaler        # 数据标准化的
from sklearn.neighbors import KNeighborsClassifier      # KNN算法 分类对象
from sklearn.metrics import accuracy_score              # 模型评估的, 计算模型预测的准确率


# 1. 获取数据集.
iris_data = load_iris()

# 2. 数据基本处理-划分数据集.
x_train, x_test, y_train, y_test = train_test_split(iris_data.data, iris_data.target, test_size=0.2, random_state=22)

# 3. 数据集预处理-数据标准化.
transfer = StandardScaler()
x_train = transfer.fit_transform(x_train)
x_test = transfer.transform(x_test)

# 4. 模型训练.
# 4.1 创建估计器对象.
estimator = KNeighborsClassifier()
# 4.2 使用校验验证网格搜索.  指定参数范围.
param_grid = {"n_neighbors": range(1, 10)}
# 4.3 具体的 网格搜索过程 + 交叉验证.
# 参1: 估计器对象, 参2: 参数范围, 参3: 交叉验证的折数.
estimator = GridSearchCV(estimator=estimator, param_grid=param_grid, cv=5)
# 具体的模型训练过程.
estimator.fit(x_train, y_train)


# 4.4 交叉验证, 网格搜索结果查看.
print(estimator.best_score_)       # 模型在交叉验证中, 所有参数组合中的最高平均测试得分
print(estimator.best_estimator_)   # 最优的估计器对象.
print(estimator.cv_results_)       # 模型在交叉验证中的结果.
print(estimator.best_params_)      # 模型在交叉验证中的结果.


# 5. 得到最优模型后, 对模型重新预测.
estimator = KNeighborsClassifier(n_neighbors=6)
estimator.fit(x_train, y_train)
print(f'模型评估: {estimator.score(x_test, y_test)}')   # 因为数据量和特征的问题, 该值可能小于上述的平均测试得分.
```

# KNN

## KNN算法定义：

K-近邻算法（K Nearest Neighbor，简称KNN）

KNN算法思想：如果一个样本在特征空间中的 k 个最相似的样本中的大多数属于某一个类别，则该样本也属于这个类别

(其实就是看你周围样本的特征参数进行选举或加权平均来判断你大概为什么标签)

**样本相似性**：样本都是属于一个任务数据集的。样本距离越近则越相似。

## API的介绍

KNN分类API：

```python
sklearn.neighbors.KNeighborsClassifier(n_neighbors=5) 
```

- n_neighbors：int,可选（默认= 5），k_neighbors查询默认使用的邻居数

KNN回归API:

```python
sklearn.neighbors.KNeighborsRegressor(n_neighbors=5)
```

## 距离度量方法

### 欧式距离

$$
\sqrt(x_i^2-x_y^2)
$$

![image-20260104162244244](assets/image-20260104162244244.png)

### 曼哈顿距离

为啥叫曼哈顿距离呢？其实他有个别名叫城市距离，纽约曼哈顿区城市街区比较方方正正。

$$
|x_i-y_i|
$$

![image-20260104162439098](assets/image-20260104162439098.png)

### 切比雪夫距离

曼哈顿距离的变种

![image-20260104163019077](assets/image-20260104163019077.png)

### 闵氏距离

对上面三种度量方法的一个结合

![image-20260104163047059](assets/image-20260104163047059.png)

## KNN案例之手写数字识别

```python
import matplotlib.pyplot as plt
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
import joblib
from collections import Counter


# 1. 显示图片.
def show_digit(idx):
    # 1.1 加载数据.
    data = pd.read_csv('手写数字识别.csv')
    # 1.2非法值校验.
    if idx < 0 or idx > len(data) - 1:
        return
    # 1.3 打印数据基本信息
    x = data.iloc[:, 1:]
    y = data.iloc[:, 0]
    print(f'数据基本信息: {x.shape})')
    print(f'类别数据比例: {Counter(y)}')

    # 显示图片
    # 1.4 将数据形状修改为: 28*28
    digit = x.iloc[idx].values.reshape(28, 28)
    # 1.5 关闭坐标轴标签
    plt.axis('off')
    # 1.6 显示图像
    plt.imshow(digit, cmap='gray')  # 灰色显示
    plt.show()


# 2. 训练模型.
def train_model():
    # 1. 加载数据.
    data = pd.read_csv('手写数字识别.csv')
    x = data.iloc[:, 1:]
    y = data.iloc[:, 0]

    # 2.数据预处理, 归一化.
    x = x / 255

    # 3. 分割训练集和测试集.
    # stratify: 按照y的类别比例进行分割
    x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, stratify=y, random_state=21)

    # 4. 训练模型
    estimator = KNeighborsClassifier(n_neighbors=3)
    estimator.fit(x_train, y_train)

    # 5. 模型评估
    my_score = estimator.score(x_test, y_test)
    print(f'测试集准确率为: {my_score:.2f}')

    # 6. 模型保存.
    joblib.dump(estimator, 'model/knn.pth')

# 3. 测试模型.
def use_model():
    # 1. 读取图片
    img = plt.imread('data/demo.png')   # 灰度图, 28*28像素
    plt.imshow(img, cmap='gray')
    plt.show()

    # 2. 加载模型.
    estimator = joblib.load('model/knn.pth')

    # 3. 预测图片.
    img = img.reshape(1, -1)  # 形状从: (28, 28) => (1, 784)
    # print(img.shape)
    y_test = estimator.predict(img)
    print(f'您绘制的数字是: {y_test}')

# 在main函数中测试
if __name__ == '__main__':
    # 1. 调用函数, 查看图片.
    # show_digit(0)
    # show_digit(10)
    # show_digit(100)

    # 2. 训练模型.
    # train_model()

    # 3. 测试模型
    use_model()
```

------------------------------------------------------------------------

# 线性回归

线性回归(Linear regression)是利用 **回归方程(函数)** 对 **一个或多个自变量(特征值)和因变量(目标值)之间** 关系进行建模的一种分析方式。

![image-20260104201013608](assets/image-20260104201013608.png)

## 损失函数最优解(MSE为例子)

![image-20260104201841529](assets/image-20260104201841529.png)

我们可以拟合无数条线性函数，所以我们需要一个标准来判断哪个线性函数是最好的

**误差概念**：用预测值y – 真实值y就是误差

**损失函数**：衡量每个样本预测值与真实值效果的函数

红色直线能更好的拟合所有点”也就是误差最小，误差和最小

### 一元线性方程解析解

![image-20260104202415777](assets/image-20260104202415777.png)

### 多元方程组解

![image-20260104202522095](assets/image-20260104202522095.png)

### 梯度下降法

#### 定义

• 求解函数极值还有更通用的方法就是梯度下降法。顾名思义:沿着梯度下降的方向求解极小值 • 举个例子:坡度最陡下山法

![image-20230901183007785](assets/image-20230901183007785.png)

- 输入:初始化位置S;每步距离为a 。输出:从位置S到达山底
- 步骤1:令初始化位置为山的任意位置S
- 步骤2:在当前位置环顾四周，如果四周都比S高返回S;否则执行步骤3
- 步骤3: 在当前位置环顾四周，寻找坡度最陡的方向，令其为x方向
- 步骤4:沿着x方向往下走，长度为a，到达新的位置S‘
- 步骤5:在S‘位置环顾四周，如果四周都比S‘高，则返回S‘。否则转到步骤3

小结:通过循环迭代的方法不断更新位置S (相当于不断更新权重参数w)

![image-20230901183020726](assets/image-20230901183020726.png)

最终找到最优解 这个方法可用来求损失函数最优解， 比正规方程更通用

![image-20230901183125661](assets/image-20230901183125661.png)

![image-20230912163031832](assets/image-20230912163031832.png)

![image-20230901183139728](assets/image-20230901183139728.png)

![image-20230901183152966](assets/image-20230901183152966.png)

#### 银行信贷案例

![image-20230901183222050](assets/image-20230901183222050.png)

![image-20230901183240178](assets/image-20230901183240178.png)

![image-20230901183301618](assets/image-20230901183301618.png)

![image-20230901183315009](assets/image-20230901183315009.png)

#### 梯度下降算法分类

![image-20230901183333299](assets/image-20230901183333299.png)

![image-20230901183346878](assets/image-20230901183346878.png)

#### 正规方程和梯度下降算法的对比

![image-20230901162716376](assets/image-20230901162716376.png)

## 回归评估方法

### 平均绝对误差

**Mean Absolute Error (MAE)**

$$
MAE=\frac{1}{m}\sum_{i=1}^m|y_i-\hat{y}|
$$

- 上面的公式中：n 为样本数量, y 为实际值, y_hat 为预测值
- MAE 越小模型预测约准确

Sklearn 中MAE的API

```python
from sklearn.metrics import mean_absolute_error
mean_absolute_error(y_test,y_predict)
```

### 均方误差

**Mean Squared Error (MSE)**

$$
MSE=\frac{1}{2m}\sum_{i=1}^m(y_i-\hat{y})^2
$$

Sklearn 中MSE的API

```python
from sklearn.metrics import mean_squared_error
mean_squared_error(y_test,y_predict)
```

### 均方根误差

**Root Mean Squared Error (RMSE)**

$$
RMSE=\sqrt{\frac{1}{m}\sum_{i=1}^m(y_i-\hat{y})^2}
$$

| 指标 | 对大误差态度 | 是否敏感异常值 | 单位      | 常见场景   |
|------|--------------|----------------|-----------|------------|
| MAE  | 温柔         | 不敏感         | 和 y 一样 | 数据噪声大 |
| MSE  | 很狠         | 极敏感         | y²        | 训练优化   |
| RMSE | 很狠         | 极敏感         | 和 y 一样 | 评估模型   |

## 线性回归房价预测案例

```python
# 0.导包
from sklearn.datasets import load_boston
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression,SGDRegressor
from sklearn.metrics import mean_squared_error

# 1.加载数据
boston = load_boston()
# print(boston)

# 2.数据集划分
x_train,x_test,y_train,y_test =train_test_split(boston.data,boston.target,test_size=0.2,random_state=22)

# 3.标准化
process=StandardScaler()
x_train=process.fit_transform(x_train)
x_test=process.transform(x_test)

# 4.模型训练
# 4.1 实例化(正规方程)
# model =LinearRegression(fit_intercept=True)
model = SGDRegressor(learning_rate='constant',eta0=0.01)
# 4.2 fit
model.fit(x_train,y_train)

# print(model.coef_)
# print(model.intercept_)
# 5.预测
y_predict=model.predict(x_test)

print(y_predict)

# 6.模型评估

print(mean_squared_error(y_test,y_predict))
```

# 逻辑回归

主要是应用于二分类问题

## 数学模型

### sigmoid函数

![image-20260105090907748](assets/image-20260105090907748.png)

$$
\begin{gathered}
f(x)=\frac{1}{1+e^{wx+b}}\\
f(x)'=f(x)(1-f(x))
\end{gathered}
$$

数学性质:

是单调递增函数，拐点为(0,0.5)

### 极大似然估计

核心思想：

设模型中含有待估参数w，可以取很多值。已经知道了样本观测值，从w的一切可能值中选出一个使该观察值出现的概率为最大的值，作为w参数的估计值，这就是极大似然估计。（顾名思义：就是看上去那个是最大可能的意思）

举个例子：

假设有一枚不均匀的硬币，出现正面的概率和反面的概率是不同的。假定出现正面的概率为𝜃， 抛了6次得到如下现象 D = {正面，反面，反面，正面，正面，正面}。每次投掷事件都是相互独立的。 则根据产生的现象D，来估计参数𝜃是多少?

```plaintext
P(D|𝜃) = P {正面，反面，反面，正面，正面，正面}
 = P(正面|𝜃) P(反面|𝜃) P(反面|𝜃) P(正面|𝜃) P(正面|𝜃) P(正面|𝜃)
 =𝜃 *(1-𝜃)*(1-𝜃)𝜃*𝜃*𝜃 = 𝜃^4(1 − 𝜃)^2
```

问题转换为求极大值时𝜃是多少

![image-20260105091344262](assets/image-20260105091344262.png)

### 逻辑回归原理

逻辑回归概念 Logistic Regression

• 一种分类模型，把线性回归的输出，作为逻辑回归的输入。

• 输出是(0, 1)之间的值

• 基本思想

1.  利用线性模型 f(x) = wx + b 根据特征的重要性计算出一个值
2.  再使用 sigmoid 函数将 f(x) 的输出值映射为概率值
    1.  设置阈值(eg:0.5)，输出概率值大于 0.5，则将未知样本输出为 1 类
    2.  否则输出为 0 类

3.逻辑回归的假设函数\
h(w) = sigmoid(wx + b )

线性回归的输出，作为逻辑回归的输入

![image-20260105091700535](assets/image-20260105091700535.png)

## 损失函数

$$
Loss(L)=-\sum_{i=1}^m(y_ilog(p_i)+(1-y_i)log(1-p_i))
$$

![image-20230904151300483](assets/image-20230904151300483.png)

![image-20230904151334262](assets/image-20230904151334262.png)

![image-20230904151343779](assets/image-20230904151343779.png)

## 逻辑回归电信客户流失预测案例

```python
import numpy as np
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, roc_auc_score


# 1. 定义函数, 表示: 数据基本处理
def dm01_数据基本处理():
    # 1. 读取数据, 查看数据的基本信息.
    churn_pd = pd.read_csv('data/churn.csv')
    # churn_pd.info()
    # print(f'churn_pd.describe(): {churn_pd.describe()}')
    # print(f'churn_pd: {churn_pd}')

    # 2. 处理类别型的数据, 类别型数据做 one-hot编码(热编码).
    churn_pd = pd.get_dummies(churn_pd)
    churn_pd.info()
    # print(f'churn_pd: {churn_pd}')

    # 3. 去除列 Churn_No, gender_Male
    churn_pd.drop(['Churn_No', 'gender_Male'], axis=1, inplace=True)  # 按列删除
    print(f'churn_pd: {churn_pd}')

    # 4. 列标签重命名, 打印列名
    churn_pd.rename(columns={'Churn_Yes': 'flag'}, inplace=True)
    print(f'列名: {churn_pd.columns}')

    # 5. 查看标签的分布情况 0.26用户流失
    value_counts = churn_pd.flag.value_counts()
    print(value_counts)


# 2. 定义函数, 表示: 特征筛选
def dm02_特征筛选():
    # 1. 读取数据
    churn_pd = pd.read_csv('data/churn.csv')
    # 2. 处理类别型的数据, 类别型数据做 one-hot编码(热编码).
    churn_pd = pd.get_dummies(churn_pd)
    # 3. 去除列 Churn_No, gender_Male
    churn_pd.drop(['Churn_No', 'gender_Male'], axis=1, inplace=True)
    # 4. 列标签重命名
    churn_pd.rename(columns={'Churn_Yes': 'flag'}, inplace=True)
    # 5. 查看标签的分布情况
    value_counts = churn_pd.flag.value_counts()
    print(value_counts)
    # 6. 查看Contract_Month 是否预签约流失情况
    sns.countplot(data=churn_pd, x='Contract_Month', hue='flag')
    plt.show()


# 3. 定义函数, 表示: 模型训练 和 评测
def dm03_模型训练和评测():
    # 1. 读取数据
    churn_pd = pd.read_csv('data/churn.csv')

    # 2. 数据预处理
    # 2.1 处理类别型的数据, 类别型数据做 one-hot编码(热编码).
    churn_pd = pd.get_dummies(churn_pd)
    # 2.2 去除列 Churn_No, gender_Male
    churn_pd.drop(['Churn_No', 'gender_Male'], axis=1, inplace=True)
    # 2.3 列标签重命名
    churn_pd.rename(columns={'Churn_Yes': 'flag'}, inplace=True)

    # 3. 特征处理.
    # 3.1 提取特征和标签
    x = churn_pd[['Contract_Month', 'internet_other', 'PaymentElectronic']]
    y = churn_pd['flag']
    # 3.2 训练集和测试集的分割
    x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.3, random_state=21)

    # 4. 模型训练.
    estimator = LogisticRegression()
    estimator.fit(x_train, y_train)

    # 5. 模型预测
    y_predict = estimator.predict(x_test)
    print(f'预测结果: {y_predict}')

    # 6. 模型评估
    print(f'准确率: {accuracy_score(y_test, y_predict)}')
    print(f'准确率: {estimator.score(x_test, y_test)}')

    # 计算AUC值.
    print(f'AUC值: {roc_auc_score(y_test, y_predict)}')



if __name__ == '__main__':
    # dm01_数据基本处理()
    # dm02_特征筛选()
    dm03_模型训练和评测()
```

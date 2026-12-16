---
title: 差分约束系统学习笔记
date: 2019-07-30 00:00:00
permalink: /2019/07/30/difference_constraints/
section: 算法
tags:
- ACM
- 算法
- 图论
math: true
---

数学问题转化到图论上解决，有点巧妙。

差分约束系统是一种特殊的 <span class="tex">$N$</span> 元一次不等式组。包含 <span class="tex">$N$</span> 个变量，<span class="tex">$M$</span> 个约束条件，每个约束条件都是以差分的形式给出，形如 <span class="tex">$X&#95;i - X&#95;j &#92;leq c&#95;k$</span>。

现在要求 <span class="tex">$X&#95;i$</span> 的一组解，使得所有不等式成立。

对于这样的问题，有一个统一的转化方法：

- 把不等式表示成 <span class="tex">$X&#95;i - X&#95;j &#92;leq c&#95;k$</span> 的形式，
- 把每个变量 <span class="tex">$X&#95;i$</span> 看作 **有向图** 中的一个结点 <span class="tex">$i$</span>，把每个约束条件 <span class="tex">$X&#95;i - X&#95;j &#92;leq c&#95;k$</span> 看作从 <span class="tex">$i$</span> 到 <span class="tex">$j$</span> 连一条长度为 <span class="tex">$c&#95;k$</span> 的有向边，
- 注意到此时建立的图不一定联通，需要添加一个超级源点，从 <span class="tex">$0$</span> 号结点向每个点连一条边权为<span class="tex">$0$</span> 的边。
- 用 **spfa** 求出 <span class="tex">$0$</span> 号点到各个点的最短路，如果最短路存在，那么每个点的 `dis` 值就是原不等式组的一组解。
- 如果有负环，则解不存在，为了解决负环的问题，只能用 **spfa** 来求最短路。

为什么这样是对的？看上去毫不相干的不等式怎么和最短路怎么联系起来的呢？  
~~其实不知道也没关系~~

[有空就学](https://blog.csdn.net/PleasantlY1/article/details/82775505)

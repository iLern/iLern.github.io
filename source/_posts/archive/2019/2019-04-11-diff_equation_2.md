---
title: 【数学】- 微分方程学习笔记（二）
date: 2019-04-11 00:00:00
permalink: /2019/04/11/diff_equation_2/
section: 数学
tags:
- 数学
- 微分方程
math: true
---

我们称表示**未知函数**、**未知函数的导数**、**自变量**之间的关系的方程叫做微分方程，微分方程的解是一个**函数**。下面我们讨论各种不同的微分方程的解法。

## 一阶线性微分方程

### 一阶线性齐次微分方程

形如



<div class="formula">\[\frac{dy}{dx} + P(x)y = 0\]</div>



的方程为一阶线性齐次微分方程。

通解公式为



<div class="formula">\[y = Ce^{-\int P(x) {\rm d}x}\]</div>



### 一阶线性非齐次微分方程

形如



<div class="formula">\[\frac{dy}{dx} + P(x)y = Q(x)\]</div>



的方程为一阶线性非齐次微分方程。  
通解公式为



<div class="formula">\[\begin{align}

y &amp;= Ce^{-\int P(x) {\rm d}x} \left( \int Q(x)e^{\int P(x) {\rm d}x} + C\right) \\
&amp;= Ce^{-\int P(x){\rm d}x} + e^{-\int P(x) {\rm d}x} \int Q(x)e^{\int P(x) {\rm d}x} {\rm d}x

\end{align}\]</div>



可以发现非齐次方程的通解是对应齐次方程的通解加上一个特解。

## 可降阶的高阶微分方程

### <span class="tex">$y^{(n)} = f(x)$</span> 型

两边连续进行<span class="tex">$n$</span>次积分即可

### <span class="tex">$y’’ = f(x, y’)$</span> 型

令<span class="tex">$p = y’$</span>，则原式转换为<span class="tex">$p’ = f(x, p)$</span>

### <span class="tex">$y’’ = f(y, y’)$</span> 型

## 线性微分方程解的结构

对于二阶齐次线性方程



<div class="formula">\[\]</div>

---
title: 【数学】- 微分方程学习笔记（一）
date: 2019-02-24 00:00:00
permalink: /2019/02/24/diff_equation_1/
section: 数学
tags:
- 数学
- 微分方程
math: true
---

我们称表示**未知函数**、**未知函数的导数**、**自变量**之间的关系的方程叫做微分方程，微分方程的解是一个**函数**。下面我们讨论各种不同的微分方程的解法。

### 可分离变量的微分方程

对于 <span class="tex">$&#92;frac{dy}{dx} = &#92;frac{Q(x, y)}{P(x, y)}$</span> 这种形式的微分方程，我们将变量 <span class="tex">$x$</span> 和 <span class="tex">$y$</span> 分离到等号的两端，再对两边分别积分，得到答案。

#### 例题



<div class="formula">\[xy' - y \ln y = 0\]</div>



把导数写成<span class="tex">$&#92;frac{dy}{dx}$</span>的形式



<div class="formula">\[x \frac{dy}{dx} - y \ln y  =0\]</div>



分离变量



<div class="formula">\[\frac{dy}{y \ln y} = \frac{dx}{x}\]</div>



两边分别积分



<div class="formula">\[\int \frac{dy}{y \ln y} = \int \frac{dx}{x}\]</div>





<div class="formula">\[\ln |\ln y| = \ln |x|\]</div>





<div class="formula">\[y = e^x\]</div>



### 齐次方程

如果一阶微分方程可化成



<div class="formula">\[\frac{dy}{dx} = \varphi(\frac{y}{x})\]</div>



的形式，我们称其为**齐次方程**，对于这样的微分方程，我们先将其化为上面的标准形式，再令<span class="tex">$u = &#92;frac{y}{x}$</span>，换元之后转化成可分离变量的微分方程求解。

#### 例题



<div class="formula">\[(xy-y^2)dy-(x^2-2xy)dx=0\]</div>



化简为标准的形式



<div class="formula">\[\frac{dy}{dx}=\frac{xy-y^2}{x^2-2xy}\]</div>





<div class="formula">\[\frac{dy}{dx}=\frac{\frac{y}{x}-(\frac{y}{x})^2}{1-2 \times \frac{y}{x}}\]</div>



变量代换<span class="tex">$u = &#92;frac{y}{x}$</span>，则<span class="tex">$&#92;frac{dy}{dx} = u + x &#92;frac{du}{dx}$</span>原式转化为



<div class="formula">\[u + x\frac{du}{dx} = \varphi(u)\]</div>



下面便可以分离变量进行求解。

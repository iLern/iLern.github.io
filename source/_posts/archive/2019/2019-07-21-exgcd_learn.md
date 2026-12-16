---
title: 扩展欧几里得算法学习笔记
date: 2019-07-21 00:00:00
permalink: /2019/07/21/exgcd_learn/
section: 算法
tags:
- ACM
- 算法
- 数学
math: true
---

扩展欧几里得算法能在计算<span class="tex">$&#92;gcd(a,b)$</span> 的同时求解方程<span class="tex">$ax + by = &#92;gcd(a, b)$</span>的一组特解。

是为欧几里得算法之扩展。

### Bézout’s identity（裴蜀定理）

> 对于任意整数<span class="tex">$a, b$</span>，存在一对整数 <span class="tex">$x, y$</span> 满足<span class="tex">$ax + by = &#92;gcd(a, b)$</span>

使用（类似）数学归纳法证明：

- 当 <span class="tex">$b = 0$</span> 时，有<span class="tex">$x = 1, y  = 0$</span> 使得等式成立，即有 <span class="tex">$a &#92;times 1 + b &#92;times 0 = &#92;gcd(a, 0) = a$</span>
- 当 <span class="tex">$b&gt;0$</span> 时，假设存在 <span class="tex">$x, y$</span> 使得等式成立，即



<div class="formula">\[ax + by = \gcd(a, b) = \gcd(b, a \% b) = bx + (a \% b)y\]</div>



  又由取模运算的定义



<div class="formula">\[a \% b = a - b \lfloor \frac{a}{b} \rfloor\]</div>



  可知



<div class="formula">\[\begin{equation}
\begin{aligned}

\gcd(a, b) &amp;= bx + ay - b \lfloor \frac{a}{b} \rfloor y \\
&amp;= ay + b(x - b \lfloor \frac{a}{b} \rfloor y)

\end{aligned}
\end{equation}\]</div>



  令 <span class="tex">$x’ = y, y’ = x - b &#92;lfloor &#92;frac{a}{b} &#92;rfloor y$</span> 可得 <span class="tex">$ax’ + by’ = gcd(a, b)$</span>

  即 <span class="tex">$bx + (a &#92;% b)y = &#92;gcd(a, b)$</span> 有解
- 这里的 <span class="tex">$a, b$</span> 在交换一次之后变小了，这样一直递归下去就会到达 <span class="tex">$b = 0$</span> 的边界，所以解一定存在

### 扩展欧几里德算法



~~~cpp
int exgcd(int a, int b, int &x, int &y) {
    if (b == 0) {x = 1, y = 0; return a;}
    
    int d = exgcd(b, a % b, x, y);
    int z = x; x = y; y = z - y * (a / b);
    return d;
}
~~~



上面的代码求出了<span class="tex">$ax + by = &#92;gcd(a, b)$</span>，返回了<span class="tex">$&#92;gcd(a, b)$</span>。

对于一般的线性方程<span class="tex">$ax + by = c$</span>，当且仅当<span class="tex">$&#92;gcd(a, b) &#124; c$</span> 时存在非负整数解，此时先用扩展欧几里得算法求出<span class="tex">$ax + by = &#92;gcd(a, b)$</span> 的一组特解 <span class="tex">$x&#95;0, y&#95;0$</span> 再等式两边同时乘以<span class="tex">$&#92;frac{c}{&#92;gcd(a,b)}$</span> 即可求得原方程的一组特解 <span class="tex">$x&#95;0 &#92;frac{c}{&#92;gcd(a, b)}, y&#95;0 &#92;frac{c}{&#92;gcd(a, b)}$</span>

而原方程的通解表示为



<div class="formula">\[\begin{aligned}
x &amp;= x_0 \frac{c}{\gcd(a, b)} + k \frac{b}{\gcd(a, b)} \\
y &amp;= y_0 \frac{c}{\gcd(a, b)} + k \frac{a}{\gcd(a, b)}
\end{aligned}\]</div>



其中 <span class="tex">$k$</span> 可以取遍全体整数

### 线性同余方程

线性同余方程是指形如 <span class="tex">$ax &#92;equiv b &#92;pmod m$</span> 的方程，因为未知数为的次数为一，故称之为**线性**同余方程。

扩展欧几里得算法的应用之一就是求解线性同余方程。

同余可以理解为**模等于**，也就是 <span class="tex">$ax$</span> 模 <span class="tex">$m$</span> 等于 <span class="tex">$b$</span> ，所以原方程表示 <span class="tex">$ax-b$</span> 是 <span class="tex">$m$</span> 的倍数，不妨设为 <span class="tex">$-y$</span> 倍，则原方程转化为 <span class="tex">$ax - b = -ym$</span> 即 <span class="tex">$ax + my = b$</span> 。

这样的方程我们可以用扩展欧几里得算法进行求解，当且仅当 <span class="tex">$&#92;gcd(a, m) &#124; b$</span> 时，方程有解，易得原线性同余方程方程的特解为 <span class="tex">$x = x&#95;0 &#92;frac{b}{&#92;gcd(a, m)}$</span>

### 逆元

特殊地，当 <span class="tex">$ax &#92;equiv 1 &#92;pmod m$</span> 时， <span class="tex">$x$</span> 被称为 <span class="tex">$a$</span> 在模 <span class="tex">$m$</span> 意义下的逆元，可以套用上面的方法求出，要求<span class="tex">$&#92;gcd(x, m) = 1$</span>

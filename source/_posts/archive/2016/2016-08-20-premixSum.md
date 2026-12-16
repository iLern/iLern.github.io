---
title: 前缀和与差分学习笔记
date: 2016-08-20 00:00:00
permalink: /2016/08/20/premixSum/
section: 算法
tags:
- OI
- 算法
- 前缀和
- 差分
math: true
---

### 前缀和与差分

#### 前缀和 (Prefix Sum)

对于一维数组数组a，前缀和sum[i]表示从开始到a[i]的所有数字的和(包括a[i])

#### 差分(difference）

差分，又名差分函数或差分运算，差分的结果反映了离散量之间的一种变化，是研究离散数学的一种工具。

### 【前缀和 (Prefix Sum)】

对于一维数组数组a，前缀和`sum[i]`表示从开始到`a[i]`的所有数字的和(包括<span class="tex">$a&#91;i&#93;$</span>).(数列的前<span class="tex">$i$</span>项和)

递推求前缀和：  



~~~cpp
sum[1] = a[1];

for(int i = 1; i <= len; i++) {
    sum[i] = sum[i - 1] + a[i];
}
~~~



同样，对于二维数组b，前缀和`sum[i][j]`表示所有`b[m][n]`<span class="tex">$(1 &#92;leq m &#92;leq i, i &#92;leq n &#92;leq k)$</span>的和(包括<span class="tex">$b&#91;m&#93;&#91;n&#93;$</span>).



<table>
<thead>
<tr>
<th style="text-align:center">1</th>
<th style="text-align:center">2</th>
<th style="text-align:center">3</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align:center">4</td>
<td style="text-align:center">5</td>
<td style="text-align:center">6</td>
</tr>
<tr>
<td style="text-align:center">7</td>
<td style="text-align:center">8</td>
<td style="text-align:center">9</td>
</tr>
<tr>
<td style="text-align:center">10</td>
<td style="text-align:center">11</td>
<td style="text-align:center">12</td>
</tr>
</tbody>
</table>



对于上面这个二维数组B，前缀和数组B’为



<table>
<thead>
<tr>
<th style="text-align:center">1</th>
<th style="text-align:center">3</th>
<th style="text-align:center">6</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align:center">5</td>
<td style="text-align:center">12</td>
<td style="text-align:center">21</td>
</tr>
<tr>
<td style="text-align:center">12</td>
<td style="text-align:center">27</td>
<td style="text-align:center">45</td>
</tr>
<tr>
<td style="text-align:center">22</td>
<td style="text-align:center">48</td>
<td style="text-align:center">78</td>
</tr>
</tbody>
</table>



递推求前缀和：



~~~cpp
sum[1][1] = b[1][1];

for(int i = 1; i <= len; i++) {
    for(int j = 1; j <= len; j++) {
        sum[i][j]=sum[i-1][j]+sum[i][j-1]-sum[i - 1][j - 1]+b[i][j];
    }
}
~~~



### 【差分(difference)】

> 差分，又名差分函数或差分运算，差分的结果反映了离散量之间的一种变化，是研究离散数学的一种工具。它将原函数<span class="tex">$f(x)$</span> 映射到<span class="tex">$f(x+a)-f(x+b)$</span> 。差分运算，相应于微分运算，是微积分中重要的一个概念。总而言之，差分对应离散，微分对应连续。差分又分为前向差分和逆向差分两种。

比如，在一个等差数列${ a*n }<span class="tex">$中，公差$</span>d<span class="tex">$定义为$</span>a\_i - a*{i - 1}$，这就是一种简单的差分。

对于一个一维数组，如果我们要求区间[i .. k]的和，可以用一个循环加起来，但是这样是比较耗时间的，如果我们利用前缀和，只需要用`sum[k] - sum[i-1]`就可以快速得到答案。



~~~cpp
int ans = sum[k] - sum[i - 1];
~~~



对于一个二维数组，也可以进行同样的操作。下面的代码演示了如何求一个二维数组a中从<span class="tex">$a&#91;x&#93;&#91;y&#93;$</span>到<span class="tex">$a&#91;x1&#93;&#91;y1&#93;$</span>所有数值的和



~~~cpp
int ans = sum[x1][y1] - sum[x - 1][y1] - sum[x1][y - 1] + sum[x - 1][y - 1];
~~~



### 【用差分实现区间操作】

如果我们想让我们的数据结构支持一个`add(l, r, v)`的操作，即让一个区间中的所有数都加上一个数或减去一个数，该怎么操作呢，当然可以使用强(xuan)大(xue)的线段树，但是据说在NOIp阶段不会考，实际上这个操作可以利用差分来解决

设A数组为



<div class="formula">\[A=\{2, 3, 1, 4, 5, 2, 6\}\]</div>



C数组为修改数组，表示 <span class="tex">$&#91;1..n&#93;$</span> 这些元素都加上 <span class="tex">$c&#91;i&#93;$</span> 这个数



<div class="formula">\[C=\{ 1, 4, 3, -1, -4\}\]</div>



S数组为C数组的前缀和数组



<div class="formula">\[S=\{1, 5, 8, 7, 3, 3, 3\}\]</div>



对于每一个`add(l, r, a)`我们对<span class="tex">$&#91;L,R&#93;$</span>区间进行加<span class="tex">$a$</span>操作，在<span class="tex">$C&#91;L&#93;$</span>处加上<span class="tex">$a$</span>，在<span class="tex">$C&#91;R+1&#93;$</span>处减去<span class="tex">$a$</span>

最后求序列的每个位置变成了多少，只要看一下这个位置上<span class="tex">$C$</span>数组的前缀和就可以。

对于二维数组，处理方法也是类似的

> 对于一个<span class="tex">$n &#92;times m$</span>的表格，要求支持操作`add(x1,y1,x2,y2,a)`，表示对于以<span class="tex">$(x1,y1)$</span>为左下角,<span class="tex">$(x2,y2)$</span>为右上角的矩形区域，每个元素都加上<span class="tex">$a$</span>。问最后的表格的样子

用数组<span class="tex">$C$</span>存修改信息。在<span class="tex">$C&#91;x1&#93;&#91;y1&#93;$</span>处加上<span class="tex">$a$</span>，在<span class="tex">$C&#91;x2+1&#93;&#91;y1&#93;$</span>和<span class="tex">$C&#91;x1&#93;&#91;y2+1&#93;$</span>处减<span class="tex">$a$</span>，在<span class="tex">$C&#91;x2+1&#93;&#91;y2+1&#93;$</span>再加上<span class="tex">$a$</span>。  
最后<span class="tex">$(i,k)$</span>位置上的数值就是<span class="tex">$C$</span>数组在<span class="tex">$(i,k)$</span>位置的前缀和。

~~最后贴段代码好了~~



~~~cpp
#include <cstdio>

const int MAXN = 100;

int a[MAXN][MAXN];
int sum[MAXN][MAXN];

int main() {
	int n, m;
	scanf("%d%d", &n, &m);
	for(int i = 1; i <= n; i++) {
		for(int j = 1; j <= m; j++) {
			scanf("%d", &a[i][j]);
		}
	}

	sum[1][1] = a[1][1];
	for(int i = 1; i <= n; i++) {
		for(int j = 1; j <= m; j++) {
			sum[i][j] = sum[i - 1][j] + sum[i][j - 1] - sum[i - 1][j - 1] + a[i][j];
		}
	}

	printf("----------------\n");

	for(int i = 1; i <= n; i++) {
		for(int j = 1; j <= m; j++) {
			printf("%d ", sum[i][j]);
		}
		printf("\n");
	}

	printf("---------------\n");

	int x, y;
	scanf("%d%d", &x, &y);
	int x1, y1;
	scanf("%d%d", &x1, &y1);

	printf("----------------\n");

	int ans = sum[x1][y1] - sum[x - 1][y1] - sum[x1][y - 1] + sum[x - 1][y - 1];
	printf("%d\n", ans);

	return 0;
	
}
~~~

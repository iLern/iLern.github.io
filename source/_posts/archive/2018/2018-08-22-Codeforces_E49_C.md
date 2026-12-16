---
title: '[Educational Codeforces 49 C] Minimum Value Rectangle - 贪心'
date: 2018-08-22 00:00:00
permalink: /2018/08/22/Codeforces_E49_C/
section: 算法
tags:
- OI
- 算法
- 贪心
math: true
---

### 【链接】

[Educational Codeforces 49 C Minimum Value Rectangle](https://codeforces.com/contest/1025/problem/B)

### 【题目描述】

给出一些木棍拼成矩形，求一种方案使得 <span class="tex">$&#92;frac{P^2}{S}$</span> 最小，其中<span class="tex">$P$</span>  
代表矩形的周长，<span class="tex">$S$</span>代表矩形的面积。

### 【题解】

设拼成的矩形的长和宽分别为<span class="tex">$x$</span>和<span class="tex">$y$</span> <span class="tex">$(x &gt; y)$</span>，则



<div class="formula">\[\frac{P^2}{S} = \frac{(x+y)^2}{xy} = \frac{x^2+y^2+2xy}{xy} = \frac{x}{y} + \frac{y}{x} + 2\]</div>



记<span class="tex">$a = &#92;frac{x}{y}$</span>，则<span class="tex">$a&gt;1$</span>

原式化为<span class="tex">$a + &#92;frac{1}{a} + 2$</span>，由对号函数的性质可知，上式在<span class="tex">$(1, +&#92;infty)$</span>单调增，故我们的贪心策略为使<span class="tex">$a$</span>尽量小。

我的做法是利用`std::map`有序的特点把出现超过两次的木棍存在`map`里，顺序遍历，每次只考虑相邻的两个元素，最终比较得到最小值，并将方案输出。

### 【代码】



~~~cpp
#include <cstdio>
#include <map>
#include <cfloat>
#include <algorithm>

int main() {
    int t;
    scanf("%d", &t);
    
    std::map<int, int> mp;
    while (t--) {
        mp.clear();

        int n;
        scanf("%d", &n);

        for (int i = 1; i <= n; i++) {
            int x;
            scanf("%d", &x);

            mp[x]++;
        }
        
        bool flag = false;
        for (auto it = mp.begin(); it != mp.end(); ) {
            if (it->second >= 4) {
                printf("%d %d %d %d\n", it->first, it->first, it->first, it->first);
                flag = true;
                break;
            }
            it->second == 1 ? mp.erase(it++) : it++;
        }

#ifdef DBG
        printf("--------\n");
        for (auto it = mp.begin(); it != mp.end(); it++) {
            printf("%d ", it->first);
        }
        printf("\n--------\n");
#endif

        if (flag) continue;
        else {
            double minDiff = DBL_MAX;
            int a, b;
            
            auto it1 = mp.end();
            it1--;

            for (auto it = mp.begin(); it != it1; it++) {
                auto it2 = it;
                it2++;

                double tmp = double(std::max(it2->first, it->first)) / double(std::min(it2->first, it->first));
                if (tmp <= minDiff) {
                    minDiff = tmp;
                    a = it->first;
                    b = it2->first;
                }
            }

            printf("%d %d %d %d\n", a, a, b, b);
        }
    }
    return 0;
}
~~~



### 【我还有要说的话】

- `map`中调用`erase`方法之后`iterator`失效，故不能在循环中直接用`erase`删除循环变量指向的元素，一种参考做法是这样



~~~cpp
for (auto it = mp.begin(); it != mp.end(); ) {
	//do something
          it->second == 1 ? mp.erase(it++) : it++;
}
~~~



- 浮点数的最大最小值不在`<climits>`里面而在`<cfloat>`里面
- `map`的迭代器不能`+1`，但可以`++`，上面代码中迫不得已YY出来的用法并不优美

---
title: 一起开心寒假训练 - 1
date: 2019-01-27 00:00:00
permalink: /2019/01/27/happyWinter1/
section: 算法
tags:
- 蓝桥
- 算法
- 题解
math: true
---

### 【链接】

[一起开心寒假训练 - 1](https://vjudge.net/contest/281288#overview)

### A - 矩形判断 - 几何

#### 【题目描述】

给出平面上<span class="tex">$4$</span>条线段，判断这<span class="tex">$4$</span>条线段是否恰好围成一个面积大于<span class="tex">$0$</span>的矩形。

#### 【题解】

先判断这四条线能否首尾相连形成一个封闭的四边形，再通过斜率或者向量相乘的方法判断是否垂直。

#### 【代码】



~~~cpp
#include <cstdio>
#include <utility>
#include <vector>
#include <algorithm>

int main() {
    int t;
    scanf("%d", &t);

    while (t--) {
        std::vector< std::pair<int, int> > v;
        std::vector<double> v1;
        for (int i = 1; i <= 4; i++) {
            int x1, y1, x2, y2;
            scanf("%d%d%d%d", &x1, &y1, &x2, &y2);
            v.push_back(std::make_pair(x1, y1));
            v.push_back(std::make_pair(x2, y2));

            v1.push_back((double)(y1 - y2) / (double)(x1 - x2));
        }

        std::sort(v.begin(), v.end());
        if (std::unique(v.begin(), v.end()) - v.begin() != 4) printf("NO\n");
        else {
            std::sort(v1.begin(), v1.end());
            if (std::unique(v1.begin(), v1.end()) - v1.begin() != 2) printf("NO\n");
            else if (v1[0] * v1[1] == -1) printf("YES\n");
            else printf("NO\n");
        }
    }
    return 0;
}
~~~



### B - 水陆距离 - BFS

#### 【题目描述】

给定一个<span class="tex">$N &#92;times M$</span> 的 <span class="tex">$01$</span> 矩阵，其中 <span class="tex">$1$</span> 表示陆地，<span class="tex">$0$</span> 表示水域。对于每一个位置，求出它距离最近的水域的距离是多少。

矩阵中每个位置与它上下左右相邻的格子距离为<span class="tex">$1$</span>。

#### 【题解】

一开始以所有水域为起点开始BFS，每块陆地一旦被扩展到就说明找到了离它最近的水域。可以一开始将所有陆地设置初值为<span class="tex">$-1$</span>来实现判重。

#### 【代码】



~~~cpp
#include <cstdio>
#include <cstring>
#include <algorithm>
#include <queue>
#include <utility>
#include <climits>

const int MAXN = 800 + 10;

char s[MAXN][MAXN];
int ans[MAXN][MAXN];

typedef std::pair<int, int> info;

int dx[] = {0, 0, 1, -1};
int dy[] = {1, -1, 0, 0};

int main() {
    int n, m;
    scanf("%d%d", &n, &m);

    for (int i = 0; i < n; i++) {
        scanf("%s", s[i]);
    }

    std::queue<info> q;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            ans[i][j] = -1;
            if (s[i][j] == '0') {
                ans[i][j] = 0;
                q.push(std::make_pair(i, j));
            }
        }
    }

    while (!q.empty()) {
        info v = q.front();
        q.pop();

        int x = v.first, y = v.second;

        for (int i = 0; i < 4; i++) {
            int xx = x + dx[i];
            int yy = y + dy[i];

            if (xx >= 0 && xx < n && yy >= 0 && yy < m && ans[xx][yy] == -1) {
				ans[xx][yy] = ans[x][y] + 1;
				q.push(std::make_pair(xx, yy));
			}
        }
    }

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < m; j++) {
            if (j < m - 1) printf("%d ", ans[i][j]);
            else printf("%d\n", ans[i][j]);
        }
    }
    return 0;
}
~~~



### C - 满减优惠 - 背包DP

#### 【题目描述】

#### 【题解】

#### 【代码】

### D - 出勤记录I - 模拟

#### 【题目描述】

小Hi的算法课老师每次上课都会统计小Hi的出勤记录。迟到会被记录一个`L`，缺席会被记录一个`A`，按时上课会被记录一个`O`。

一学期结束，小Hi的出勤记录可以看成是一个只包含`L` `A` `O`的字符串，例如`OOOOLOOOLALLO……`。

如果小Hi整学期缺席不超过1次，并且没有连续3次迟到，小Hi的出勤记录就算合格。

现在给出小Hi的出勤记录，你能判断他是否合格么？

#### 【题解】

按照题目说的模拟即可。

#### 【代码】



~~~cpp
#include <cstdio>
#include <iostream>
#include <string> 
#include <vector>

int main() {	
    int t;
	std::cin >> t;
	while(t--) {
		int l = 0, a = 0, o = 0;

        std::string s;
        std::cin >> s;
		for(int i = 0; i < s.size(); i++) {
			if(s[i] == 'A') a++;

			if(i + 3 < s.size() && s[i] == 'L' && s[i + 1] == 'L' && s[i + 2] == 'L' ) {
				l += 3;
				break;
			}
		}
		if(a > 1 || l >= 3) printf("NO\n");
		else printf("YES\n");
	}
	
	return 0;
}
~~~



### E - 跳石头 - 线性DP

#### 【题目描述】

有 <span class="tex">$n$</span> 个石头从左到右拍成一排，第 <span class="tex">$i$</span> 个石头的颜色为 <span class="tex">$c&#95;i$</span> 。现在小 Ho 在第一个石头，他想跳到第 <span class="tex">$n$</span> 个石头，每一步有两种跳跃方式：

- 从第 <span class="tex">$i$</span> 个石头跳到第 <span class="tex">$i + 1$</span> 个石头
- 跳到右边第一个和当前石头颜色相同的石头（如果存在的话）

现在他想知道，从第一个石头跳到第 <span class="tex">$n$</span> 个石头至少需要几步跳跃

#### 【题解】

设 <span class="tex">$f(i)$</span> 表示跳到第 <span class="tex">$i$</span> 个石头需要的最少步数，容易写出状态转移方程为：



<div class="formula">\[f(i) = \min \{ f(i - 1), f(\text{same color})\} + 1\]</div>



使用记忆化搜索来实现这个DP，代码中使用了`std::map`来预处理出每个石头之前最近的颜色相同的石头的编号。

#### 【代码】



~~~cpp
#include <cstdio>
#include <map>
#include <vector>
#include <utility>
#include <algorithm>

typedef std::pair<int, int> info;
std::map<int, int> mp;
std::vector<info> v;

const int MAXN = 1000000 + 10;

int dp[MAXN];

int solve(int x) {
    if (x == 0) return dp[x] = 0;
    else if (dp[x] != -1) return dp[x];
    else {
        if (v[x].second != -1) return dp[x] = std::min(solve(x - 1), solve(v[x].second)) + 1;
        else return dp[x] = solve(x - 1) + 1;
    }
}

int main() {
    int n;
    scanf("%d", &n);

    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        if (mp.count(x)) v.push_back(std::make_pair(x, mp[x]));
        else v.push_back(std::make_pair(x, -1));

        mp[x] = i;
        dp[i] = -1;
    }

    printf("%d\n", solve(n - 1));
    return 0;
}
~~~



### F - 机会渺茫 - 数学

#### 【题目描述】

给定两个正整数 <span class="tex">$n$</span> 和 <span class="tex">$m$</span>，随机选出 <span class="tex">$n$</span> 的一个因数 <span class="tex">$n&#95;1$</span> 和 <span class="tex">$m$</span> 的一个因数 <span class="tex">$m&#95;1$</span>，问 <span class="tex">$n&#95;1 = m&#95;1$</span> 的概率为多少。

#### 【题解】

记 <span class="tex">$x’$</span> 为 <span class="tex">$x$</span> 的因数个数，对于两个数 <span class="tex">$a$</span> 和 <span class="tex">$b$</span> ，他们共有的因数个数为<span class="tex">$&#92;gcd(a, b)’$</span>，故：



<div class="formula">\[P(n_1 = m_1) = \frac{\gcd(n, m)'}{n' \times m'}\]</div>



题目要求分子分母互质，因此最后要同除分子分母的 <span class="tex">$&#92;gcd$</span>

#### 【代码】



~~~cpp
#include <cstdio>

long long gcd(long long a, long long b) {
    return b == 0 ? a : gcd(b, a % b);
}

long long getCntX(long long x) {
    long long cntX = 0;
    for (long long i = 1; i * i <= x; i++) {
        if (x % i == 0) {
            cntX++;
            if (x / i != i) cntX++;
        }
    }
    return cntX;
}

int main() {
    long long n, m;
    scanf("%lld%lld", &n, &m);

    long long cntN = getCntX(n);
    long long cntM = getCntX(m);
    long long p = gcd(n, m);
    long long cntP = getCntX(p);

    int tmp = cntN * cntM;
    long long x = gcd(tmp, cntP);

    printf("%d %d\n", tmp / x, cntP / x);
    return 0;
}
~~~

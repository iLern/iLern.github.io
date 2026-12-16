---
title: 二分图匹配学习笔记
date: 2019-11-06 00:00:00
permalink: /2019/11/06/BipartiteGraphLearn/
section: 算法
tags:
- ACM
- 算法
- 图论
- 二分图
---

学了好几次才学会

## 二分图

- 二分图一定是一个无向图
- 若一个无向图中**不存在**长度为奇数的环，则这个图为二分图
- 二分图可以分成两个部分，每部分中的点之间没有边

## 二分图匹配

- 对于一个二分图，从它的所有边中选出一些，使得任意两条边没有公共端点，这样的边的集合被称为二分图的**匹配**
- 二分图的匹配并不是唯一的
- 在所有的匹配中含边数最多的那一个称为这个二分图的 **最大匹配**

### 增广路定理

网络流问题中也存在（类似的）**增广路**的概念。

- 对于一个二分图，如果存在一条连接两个非匹配点的路径，使得匹配边与非匹配边交替出现，则这个路径是已知匹配的 **增广路**。
- 对于一条增广路而言，如果将其中的匹配边与非匹配边身份互换，可得到一个更大的匹配。
- 由上述两条可知，找到最大匹配等价于此时二分图中不存在增广路。

### 匈牙利算法

把二分图画成左边右边两个区域（黑点白点），两个区域中间有一些边，现在要在这些边里选择出一些，使形成一个最大匹配。

不妨以左边的点从上到下的顺序考虑

- 对于左边的第`i`个点，遍历与之相邻的点`neighbor[i][j]`（一定在右侧）
  - 如果`neighbor[i][j]`还没有被匹配，那就把这两个点（暂时）匹配上，看左边的第`i+1`号点。
  - 如果`neighbor[i][j]`已经被匹配过了，那就看看之前和`neighbor[i][j]`匹配的点还能不能匹配其他点（此时视角转换成`neighbor[i][j]`之前确定的那个匹配点（左边的点），递归进去）。
    - 如果`neighbor[i][j]`之前的匹配点可以换一个匹配对象，就换，把`neighbor[i][j]`留给现在考虑的`i`号点，不能换就算了，看`j+1`号点
  - 如果能找到一个合适的匹配点，就返回`true`，反之返回`false`

这是一个类似于`dfs`的过程，被访问的点不应到再被访问一次，所以用一个`vis` 数组记录`dfs`过程中的访问情况，注意这里的**访问情况**和**匹配情况**的区别，代码中的`vis`是访问情况，`con_x` `con_y`是匹配情况。所以`vis`每看一个左边的点就要全部设置为未访问一次。

理解这个过程之后，发现真的很像相亲……

有点贪心的意思

## 模板题

### HDU-2063 过山车



~~~cpp
#include <cstdio>
#include <cstring>

const int MAXN = 500 + 10;

bool p[MAXN * 2][MAXN * 2], vis[MAXN * 2];
int con_x[MAXN * 2], con_y[MAXN * 2];

int n, m;

bool match(int x) {
    for (int i = n + 1; i <= n + m; i++) {
        if (p[x][i] && !vis[i]) {
            vis[i] = true;
            if (con_y[i] == -1 || match(con_y[i])) {
                con_x[x] = i;
                con_y[i] = x;
                return true;
            }
        }
    }
    return false;
}

int main() {
    int k;
    while (scanf("%d%d%d", &k, &n, &m) != EOF && k != 0) {
        memset(con_x, -1, sizeof(con_x));
        memset(con_y, -1, sizeof(con_y));
        memset(p, false, sizeof(p));
        
        for (int i = 0; i < k; i++) {
            int girl, boy;
            scanf("%d%d", &girl, &boy);
            p[girl][boy + n] = p[boy + n][girl] = true;
        }

        int ans = 0;
        for (int i = 1; i <= n; i++) {
            memset(vis, false, sizeof(vis));
            if (match(i)) ans++;
        }

        printf("%d\n", ans);
    }
    return 0;
}
~~~

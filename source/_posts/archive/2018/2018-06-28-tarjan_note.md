---
title: Tarjan强连通分量学习笔记
date: 2018-06-28 00:00:00
permalink: /2018/06/28/tarjan_note/
section: 算法
tags:
- OI
- 图论
- 强连通分量
- Tarjan
math: true
---

看了[这篇文章(《全网最!详!细!tarjan算法讲解》)](https://blog.csdn.net/qq_34374664/article/details/77488976)终于学会了 Tarjan 求强连通分量的算法

### 一些概念

#### 弱连通图

将 **有向图** 的所有的有向边替换为无向边，所得到的图称为原图的**基图**。如果一个有向图的基图是连通图，则有向图是 **弱连通图**。

#### 强连通

在一个 **有向图** <span class="tex">$G$</span> 中，如果两个点之间能够从一个点到达另一个点，则这两个点 **连通**，相对的，如果两个点之间能够 **相互** 到达，则这两个点 **强连通**。

#### 强连通图

在一个 **有向图** <span class="tex">$G$</span> 中，如果 **任意** 两点都是强连通的，那么这个图为 **强连通图**。

#### 强连通分量

对于一个有向 **非** 强连通图，其 **极大强连通子图** 为其 **强连通分量**。注意是指 **极大** 而非 **最大**。

### Tarjan算法

#### 复杂度

可以在 <span class="tex">$O(N + M)$</span> 的时间内求出图中所有的强连通分量。

#### 一些定义

- <span class="tex">$&#92;text{dfn&#91; &#93;}$</span> : 时间戳，表示这个点是第几个被搜索到的，每个点的 <span class="tex">$&#92;text{dfn}$</span> 都不同。
- <span class="tex">$&#92;text{low&#91; &#93;}$</span> : 这个点所能到达的点中在搜索树中为这个点的祖先且 <span class="tex">$&#92;text{dfn}$</span> 最小的点的 <span class="tex">$&#92;text{dfn}$</span> (有点拗口)。

#### 算法概述

- 这个算法的核心是一次DFS，它基于这样一个事实：强连通分量中的点一定存在于搜索树上的同一棵子树当中。
- 我们使用栈来存储强连通分量中的点。
- 算法流程如下

  - 从点 <span class="tex">$x$</span> 开始DFS。令`x->low = x->dfn = ++index`，其中 `index` 为计数器。将 <span class="tex">$x$</span> 标记为已访问。将 <span class="tex">$x$</span> 扔入栈中，记录其 *已入栈* 的状态。
  - 枚举起点连出去的每一条边。
  - 若该边的终点未被访问过，则DFS进入该点，并更新`x->low = min(x->low, e->to->low)`
  - 若该边的终点已在栈中，即找到了一条指向自己在搜索树中的祖先的边，则更新`x->low = min(x->low, e->to->dfn)`
  - 所有邻接点回溯完成后，若当前点仍满足`low == dfn`，即在搜索的过程中该点为该子树的根，则让该点之后进栈的点全部出栈，并将其标记为一个强连通分量。

- 对于一个强连通分量中的所有点，其 <span class="tex">$&#92;text{low}$</span> 都是相同的，该命题的逆命题同样成立。

#### 代码

在实际应用的过程中，整个图不一定是弱联通的，所以要对每一个未访问过的点都进行一遍该算法。  



~~~cpp
#include <cstdio>
#include <stack>
#include <vector>

const int MAXN = 10000 + 10;

struct Node;
struct Edge;
struct Connection;

struct Node {
    int dfn, low;
    Edge *edges;

    bool inStack, visited;
} nodes[MAXN];

struct Edge {
    Node *fr, *to;
    Edge *next;

    Edge(Node *fr, Node *to) : fr(fr), to(to) {
        next = fr->edges;
    }
};

struct Connection {
    int size;
};
std::vector<Connection *> connections;

void addEdge(Node *u, Node *v) {
    u->edges = new Edge(u, v);
}

int sum, index;
std::stack<Node *> s;
void tarjan(Node *x) {
    x->dfn = x->low = ++index;
    x->visited = true;
    x->inStack = true;
    s.push(x);

    for (Edge *e = x->edges; e; e = e->next) {
        if (!e->to->visited) {
            tarjan(e->to);
            x->low = std::min(x->low, e->to->low);
        } else if (e->to->inStack) {
            x->low = std::min(x->low, e->to->dfn);
        }
    }

    if (x->low == x->dfn) {
        Connection *connection = new Connection();
        Node *v;
        do {
            v = s.top();
            v->inStack = false;
            s.pop();
            connection->size++;
        } while (x != v);
        connections.push_back(connection);
    }
}

int main() {
    int n, m;
    scanf("%d%d", &n, &m);

    for (int i = 1; i <= m; i++) {
        int u, v;
        scanf("%d%d", &u, &v);
        addEdge(nodes + u, nodes + v);
    }

    for (int i = 1; i <= n; i++) {
        if (!nodes[i].visited) tarjan(nodes + i);
    }
    
    for (std::vector<Connection *>::iterator it = connections.begin(); it != connections.end(); it++) {
        if ((*it)->size > 1) sum++;
    }

    printf("%d\n", sum);
    return 0;
}
~~~

---
title: '[Codevs 3287] 货车运输 - 最大生成树 + LCA'
date: 2016-10-27 00:00:00
permalink: /2016/10/27/transport/
section: 算法
tags:
- OI
- 算法
- LCA
- 最大生成树
math: true
---

### 【题目描述】

<span class="tex">$A$</span> 国有 <span class="tex">$n$</span> 座城市，编号从 <span class="tex">$1$</span> 到 <span class="tex">$n$</span>，城市之间有 <span class="tex">$m$</span> 条双向道路。每一条道路对车辆都有重量限制，简称限重。现在有 <span class="tex">$q$</span> 辆货车在运输货物，司机们想知道每辆车在不超过车辆限重的情况下，最多能运多重的货物。

### 【输入描述】

第一行有两个用一个空格隔开的整数 <span class="tex">$n$</span>，<span class="tex">$m$</span>，表示 <span class="tex">$A$</span> 国有 <span class="tex">$n$</span> 座城市和 <span class="tex">$m$</span> 条道路。  
接下来 <span class="tex">$m$</span> 行每行 <span class="tex">$3$</span> 个整数 <span class="tex">$x$</span> 、<span class="tex">$y$</span> 、<span class="tex">$z$</span> ，每两个整数之间用一个空格隔开，表示从 <span class="tex">$x$</span> 号城市到 <span class="tex">$y$</span> 号城市有一条限重为 <span class="tex">$z$</span> 的道路。注意：<span class="tex">$x &#92;neq y$</span>，两座城市之间可能有多条道路。  
接下来一行有一个整数 <span class="tex">$q$</span>，表示有 <span class="tex">$q$</span> 辆货车需要运货。  
接下来 <span class="tex">$q$</span> 行，每行两个整数 <span class="tex">$x$</span> 、<span class="tex">$y$</span>，之间用一个空格隔开，表示一辆货车需要从 <span class="tex">$x$</span> 城市运输货物到 <span class="tex">$y$</span> 城市，注意：<span class="tex">$x &#92;neq y$</span>。

### 【输出描述】

输出共有 <span class="tex">$q$</span> 行，每行一个整数，表示对于每一辆货车，它的最大载重是多少。如果货车不能到达目的地，输出 <span class="tex">$-1$</span> 。

### 【题解】

考虑在不超过限重的情况下运输的最大重量，显然受这条道路上最小值的限制，所以我们要找到一条道路使得 <span class="tex">$x$</span> 到 <span class="tex">$y$</span> 间的最小值最大，也就是要求出这个图中的**最大生成树**，其实现方法和**最小生成树**类似，同样可以使用`Kruskal`来高效解决，只要把排序的时候变成从大到小就可以了。

在求出最大生成树之后，就要在树上求出 <span class="tex">$x$</span> , <span class="tex">$y$</span>之间的道路上的最小值，可以选择`BFS`一遍，但是多次询问这显然就不靠谱，所以考虑求`LCA`,并在求`LCA`的同时维护最小值，实现方法就是在`g`数组中把原先的求和操作变成求最小值操作。

需要注意的一点就是这个图可能会不连通，所以在`BFS`求深度的时候不能简单的从`1`号节点开始，否则会有无法到达的点，`f`数组中就会是一些奇怪的值，~~然后就`RE`了~~

### 【代码】



~~~cpp
#include <cstdio>
#include <queue>
#include <algorithm>
#include <climits>

const int MAXN = 1e4 + 5;
const int MAXM = 5e4 + 5;
const int MAXLOG = 20;

struct Node;
struct Edge;

struct Node {
	Edge *edges;
	int depth;

	Node() : edges(NULL), depth(0) {}
}nodes[MAXN], *f[MAXN][MAXLOG + 5];

struct Edge {
	Node *fr, *to;
	int w;
	Edge *next;

	Edge(Node *fr, Node *to, int w) : fr(fr), to(to), w(w) {
		next = fr->edges;
	}
};

inline void addEdge(Node *u, Node *v, int w) {
	v->edges = new Edge(v, u, w);
	u->edges = new Edge(u, v, w);
}
/*-------------------------------------------------------------------*/

int father[MAXN];

struct UEdge {
	int u, v, w;

	struct Cmp {
		bool operator() (const UEdge &a, const UEdge &b) {
			return a.w > b.w;
		}
	};
}uEdges[MAXM];

void init(int n) {
	for (int i = 1; i <= n; i++) {
		father[i] = i;
	}
}

int find(int x) {
	if (father[x] != x) {
		father[x] = find(father[x]);
	}
	return father[x];
}

void merge(int x, int y) {
	int r1 = find(x);
	int r2 = find(y);
	father[r1] = r2;
}

void kruskal(int m) {
	for (int i = 1; i <= m; i++) {
		if (find(uEdges[i].u) != find(uEdges[i].v)) {
			merge(uEdges[i].u, uEdges[i].v);
			addEdge(nodes + uEdges[i].u, nodes + uEdges[i].v, uEdges[i].w);
		}
	}
}
/*-------------------------------------------------------------------*/

int g[MAXN][MAXLOG + 5];
inline void bfs(Node *x) {
    std::queue<Node*> q;
    q.push(x);
    x->depth = 1;

    f[x - nodes][0] = x;
    g[x - nodes][0] = INT_MAX;

    while (!q.empty()) {
        Node *v = q.front();
        q.pop();

        for (Edge *e = v->edges; e; e = e->next) {
            if(e->to->depth == 0) {
                e->to->depth = v->depth + 1;
                f[(e->to) - nodes][0] = v;
                g[(e->to) - nodes][0] = e->w;
                q.push(e->to);
            }
        }
    }
}
inline void build(int n) {
    for (int j = 1; (1 << j) <= n; j++) {
        for (int i = 1; i <= n; i++) {
            f[i][j] = f[f[i][j - 1] - nodes][j - 1];
            //g[i][j] = g[i][j - 1] + g[f[i][j - 1] - nodes][j - 1];
            g[i][j] = std::min(g[i][j - 1], g[f[i][j - 1] - nodes][j - 1]);
        }
    }
}
inline int lca(Node *x, Node *y) {
    if (x->depth < y->depth) {
        std::swap(x, y);
    }

    int min = INT_MAX;
    if (x->depth > y->depth) {
        for (int i = MAXLOG; i >= 0; i--) {
            if (f[x - nodes][i] && f[x - nodes][i]->depth >= y->depth) {
                min = std::min(min, g[x - nodes][i]);
                x = f[x - nodes][i];
            }
        }
    }
    if (x != y) {
        for (int i = MAXLOG; i >= 0; i--) {
            if (f[x - nodes][i] != f[y - nodes][i]) {
                min = std::min(min, g[x - nodes][i]);
                min = std::min(min, g[y - nodes][i]);
                x = f[x - nodes][i];
                y = f[y - nodes][i];
            }
        }
        min = std::min(min, g[x - nodes][0]);
        min = std::min(min, g[y - nodes][0]);
    }

    return min;
}

/*-------------------------------------------------------------------*/

int main() {
	int n, m;
	scanf("%d%d", &n, &m);
	for (int i = 1; i <= m; i++) {
		int x, y, z;
		scanf("%d%d%d", &uEdges[i].u, &uEdges[i].v, &uEdges[i].w);
	}

	std::sort(uEdges + 1, uEdges + m + 1, UEdge::Cmp());

	init(n);
	kruskal(m);

	for(int i = 1; i <= n; i++) {
		if(nodes[i].depth == 0) bfs(nodes + i);
	}

	build(n);

	int q;
	scanf("%d", &q);
	for (int i = 1; i <= q; i++) {
		int x, y;
		scanf("%d%d", &x, &y);

		if (find(x) != find(y)) {
			printf("-1\n");
		} else {
			printf("%d\n", lca(nodes + x, nodes + y));
		}
	}
	return 0;
}
~~~



### 【写的时候犯的错误】

##### 1、邻接表写反了

本来应该是这样  



~~~cpp
inline void addEdge(Node *u, Node *v, int w) {
	v->edges = new Edge(v, u, w);
	u->edges = new Edge(u, v, w);
}
~~~



结果被写成了这样  



~~~cpp
inline void addEdge(Node *u, Node *v, int w) {
	u->edges = new Edge(v, u, w);
	v->edges = new Edge(u, v, w);
}
~~~



##### 2、`BFS`的时候没有处理好图不连通的情况，Naive的从`1`号点开始搜索了

### 【吐槽】

~~调了一个下午，我选择狗带~~

cyr太神啦，交了两次就A了！

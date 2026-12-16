---
title: '[Codevs 4543]普通平衡树 - Splay'
date: 2017-02-05 00:00:00
permalink: /2017/02/05/normalSplay/
section: 算法
tags:
- OI
- 数据结构
- 平衡树
- Splay
---

这是一个（几乎完全）从 Hellc 那里抄来的Splay模板，虽然大概领会了原理但似乎还不能很好手动实现，先挂在这里给自己看。

写完Splay学习笔记之后就删掉。



~~~cpp
#include <cstdio>
#include <cstdlib>
#include <climits>

const int MAXN = 100000;

struct Spaly {
    struct Node {
        int data;
        Node *fa, *ch[2]; //ch[0]->lc, ch[1]->rc
        int size, cnt;

        Node(int data = 0, int cnt = 1) : data(data), size(cnt), cnt(cnt) {
            fa = ch[0] = ch[1] = NULL;
        }

        void update() {
            size = cnt;
            if (ch[0]) size += ch[0]->size;
            if (ch[1]) size += ch[1]->size;
        }

        int relation() {
            return this == fa->ch[0] ? 0 : 1;
        }

        void addChild(Node *v, int d) {
            if (this) ch[d] = v;
            if (v) v->fa = this;
        }

        int getSize(int d) {
            return ch[d] ? ch[d]->size : 0;  // 0->lc, 1->rc;
        } 
    } *root, nodes[MAXN];

    Spaly() {
        root = new Node(INT_MIN, 0);
        root->addChild(new Node(INT_MAX, 0), 1);
    }

    void rotate(Node *v) {
        Node *old = v->fa;
        int d = v->relation();
        if (old->fa) old->fa->addChild(v, old->relation());
        else v->fa = NULL;

        old->addChild(v->ch[d ^ 1], d);
        v->addChild(old, d ^ 1);
        old->update();
        v->update();
    }

    void splay(Node *v, Node *target = NULL) {
        while (v->fa != target) {
            if (v->fa->fa != target) {
                rotate(v->relation() == v->fa->relation() ? v->fa : v);
            }
            rotate(v);
        }
        if (target == NULL) root = v;
    }
    
    Node *getMinOrMax(Node *v, int d) { // d == 0 ? min : max
        while (v->ch[d]) v = v->ch[d];
        return v;
    }

    Node *pre(Node *v) {
        splay(v);
        return getMinOrMax(v->ch[0], 1);
    }

    Node *succ(Node *v) {
        splay(v);
        return getMinOrMax(v->ch[1], 0);
    }

    Node *search(int x) {
        for (Node *v = root; v; v = v->ch[x > v->data]) {
            if (v->data == x) {
                splay(v);
                return v;
            }
        }
        return NULL;
    }

    Node *insert(int x) {
        Node *v = root, *father = NULL;
        while (v) {
            if (v->data == x) {
                v->cnt++, v->size++;
                splay(v);
                return v;
            } else {
                father = v;
                v = v->ch[x > v->data];
            }
        }

        Node *newNode = new Node(x);
        father->addChild(newNode, x > father->data);
        splay(newNode);
        return newNode;
    }

    void erase(Node *v) {
        Node *preTmp = pre(v);
        Node *succTmp = succ(v);
        splay(preTmp);
        splay(succTmp, preTmp);
        succTmp->ch[0] = NULL;
        succTmp->update();
        preTmp->update();
    }

    void erase(int x) {
        Node *v = search(x);
        if (v->cnt > 1) {
           v->cnt--; 
           v->size--; 
        } else {
            erase(v);
        }
    }

    int pre(int x) {
        Node *v = insert(x);
        int ans = pre(v)->data;
        erase (x);
        return ans;
    }

    int succ(int x) {
        Node *v = insert(x);
        int ans = succ(v)->data;
        erase(x);
        return ans;
    }

    int rank(int x) {
        Node *v = insert(x);
        int ans = v->getSize(0) + 1;
        erase(x);
        return ans;
    }

    int select(int k) {
        Node *v = root;
        while (true) {
            if (v->getSize(0) + 1 <= k && k <= v->getSize(0) + v->cnt) {
                splay(v);
                return v->data;
            } else if (k <= v->getSize(0)) {
                v = v->ch[0];
            } else {
                k -= v->getSize(0) + v->cnt;
                v = v->ch[1];
            }
        }
    }
};

int main() {
    Spaly *splay = new Spaly();

    int n;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) {
        int opt, x;
        scanf("%d%d", &opt, &x);
        switch (opt) {
            case 1 : {
                splay->insert(x);
                break;
            }
            case 2 : {
                splay->erase(x);
                break;
            }
            case 3 : {
                printf("%d\n", splay->rank(x));
                break;
            }
            case 4 : {
                printf("%d\n", splay->select(x));
                break;
            }
            case 5 : {
                printf("%d\n", splay->pre(x));
                break;
            }
            case 6 : {
                printf("%d\n", splay->succ(x));
                break;
            }
        }
    }
    return 0;
}
~~~

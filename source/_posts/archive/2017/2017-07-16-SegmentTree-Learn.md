---
title: 线段树学习笔记
date: 2017-07-16 00:00:00
permalink: /2017/07/16/SegmentTree-Learn/
section: 算法
tags:
- OI
- 数据结构
- 线段树
math: true
---

拖了很久的线段树学习笔记。

### 【一些练习】

[Codevs 1080 线段树练习一](http://codevs.cn/problem/1080/)

[Codevs 1081 线段树练习二](http://codevs.cn/problem/1081/)

[Codevs 1082 线段树练习三](http://codevs.cn/problem/1082/)

### 【这是什么】

线段树（SegmentTree）是一种用来维护区间信息的数据结构，可以快速的维护一些符合「区间加法」的信息，比如区间和，区间最值，而一些不符合「区间加法」的信息，比如区间众数，是不能用线段树维护的。

线段树是一棵二叉树，每一个节点看做一个区间，存储该区间的相关信息，左右子树递归的均分父节点的线段，就像这样：  
<span class="missing-image">原图暂缺 · 1</span>

### 【常见操作】

对于一棵线段树，它支持的操作通常有下面几种

- 单点修改
- 区间修改
- 单点查询
- 区间查询

### 【原理】

以下以维护区间和为例简述线段树的原理

对于一个静态的区间和查询问题，我们可以利用前缀和达到预处理<span class="tex">$O(n)$</span>，查询<span class="tex">$O(1)$</span>，但是我们考虑这个问题的动态版本，如果我们增加修改操作，前缀和就不那么靠谱了，因为我每进行一次修改，我的前缀和都要发生相应的改变，这样的复杂度显然没有变优。

这个时候，我们强大的线段树就要派上用场了。

#### 【单点修改】

之前说过，线段树每一个节点维护一个区间的信息（区间端点，区间中点，区间和等），而一个大区间中的信息又可以由若干小区间（子节点）合并得到（线段树只能维护符合「区间加法」信息），这样一来，我对于某个单点，或者说某个区间，中信息的修改，实际上只会影响到这棵树上的一部分节点，那么剩下的节点我们就不去管它。比如对于上图，如果我们要修改5这个位置上的值，那我就直接修改他，然后5的变化会引起那些节点的变化呢？只会影响他的父节点，影响父节点的父节点等等，那么这个时候我们就可以一路合并上去，因为线段树是一棵二叉树，所以最多有<span class="tex">$&#92;log n$</span>层，找到需要修改的节点需要<span class="tex">$O(&#92;log n)$</span>，把信息合并上去也需要<span class="tex">$O(&#92;log n)$</span>，那么我们说线段树单点修改的复杂度就是<span class="tex">$O(&#92;log n)$</span>的

实现起来就像这样  



~~~cpp
void modify(int index, int delta) {
	if (r - l == 1) sum += delta;
	else {
		if (index < mid) lc->modify(index, delta);
		else rc->modify(index, delta);
		
		update();
	}
}
~~~



#### 【单点查询】

单点查询非常简单，只需要一路找到你需要的点就可以了，复杂度<span class="tex">$O(&#92;log n)$</span>

实现起来就像这样  



~~~cpp
int query(int index) {
	if (r - l == 1) return sum;
       else {
       	if (index > mid) return rc->query(index);
           if (index < mid) return lc->query(index);
       }
}
~~~



如果有懒标记(下面会讲到)，记得把标记下放

实现起来就像这样  



~~~cpp
int query(int index) {
	if (r - l == 1) return sum;
       else {
       	pushDown();
       	if (index > mid) return rc->query(index);
           if (index < mid) return lc->query(index);
       }
}
~~~



#### 【区间修改】

在区间修改这个操作当中，我们引入「懒标记」的概念，所谓「懒标记」，就是说我们在找到我们要修改的区间之后，我不真的去修改它，而是在它上面打上一个标记，表示**这个区间中的信息应该被修改**，而我们只在需要用到这个区间中的节点的信息的时候，才真正的修改它，也就是说，如果这个修改过的区间中的点从来没有被查询到，那么我为什么要真的去修改它呢？我只需要保证我查询能得到正确的结果就好了。

什么叫做**需要用到这个区间中的节点的信息**呢？简单来说就是**本节点的统计信息已经根据标记更新过了，但是本节点的子节点仍需要进行更新**。

比如说，我要对<span class="tex">$&#91;1, 5&#93;$</span>这个区间中的每一个数都<span class="tex">$+1$</span>，那么我从根向下找，在代表区间<span class="tex">$&#91;1, 5&#93;$</span>的节点上打上一个<span class="tex">$+1$</span>的懒标记，表示这个区间中的每一个数都加一，然后这个节点中所维护的`sum`加五，因为下面总共有<span class="tex">$5$</span>个数，假如挨着一个个修改完再合并上来，那整个区间相当于加了<span class="tex">$5$</span>，这个时候，我的这一次区间修改就完成了，尽管我并没有真正的修改这个区间中的任何数。那么如果接下来的操作和这个区间完全没有关系的话，这个标记我就完全可以放在那里不管他，因为他不会影响我查询的结果，但是，如果说下面出现了一个操作是<span class="tex">$&#91;4, 5&#93;$</span>这个区间中所有的数<span class="tex">$-1$</span>怎么办？现在，就是我们所说的**需要用到这个区间中的子区间的信息**的时候。

现在我们还是一路向下找到<span class="tex">$&#91;1, 5&#93;$</span>这个区间，发现上面有个标记，但是我们要操作的区间在有标记的区间的下面，怎么办呢？我们把标记下放，先在他的左右子节点上同样的打上<span class="tex">$+1$</span>的标记，同样的修改子节点所维护的值，然后把这个节点的标记清空。标记下放完之后，新的标记就可以打在<span class="tex">$&#91;4, 5&#93;$</span>这个区间上了，这里注意的是像区间加某个数的标记可以叠加，但是像直接把这个区间里的数全部修改为某个数的标记，是不能叠加的，或者说是会前后覆盖的。

实现起来就像这样  



~~~cpp
void addTag(int delta) {
       lazy += delta;
       sum += (r - l) * delta;
   }
   void pushDown() {
       if (lazy) {
           lc->addTag(lazy);
           rc->addTag(lazy);
           lazy = 0;
       }
   }
   void modify(int l, int r, int delta) {
       pushDown();
       if (l == this->l && r == this->r) {
           addTag(delta);
       } else {
           if (l < mid) {
               lc->modify(l, std::min(mid, r), delta);
           }
           if (r > mid) {
               rc->modify(std::max(mid, l), r, delta);
           }
           update();
       }
   }
~~~



上述代码上有个小技巧，就是解决「我修改的区间不是正好被线段树上的某个节点完全覆盖怎么办」这个问题。只需要把这个区间分割，直到能被某个节点完全覆盖为止就可以了，打完标记之后不要忘记向上合并信息。

#### 【区间查询】

对于没有懒标记的区间查询，只需要一路向下查找查询区间，如果没有恰好被某个节点覆盖那就分割，最后合并两个区间的信息就好了。

实现起来就像这样  



~~~cpp
int query(int l, int r) {
	if (this->l == l && this->r == r) return sum;
	else {
		int ans = 0;
		if (l < mid) ans += lc->query(l, std::min(r, mid));
		if (r > mid) ans += rc->query(std::max(mid, l), r);

		return ans;
	}
}
~~~



如果有懒标记呢？我们说查询也是**需要用到这个区间中的子区间的信息**的情况，所以需要把标记下放，唯一的区别就是多了一步`pushDown()`

实现起来就像这样  



~~~cpp
long long query(long long l, long long r) {
    long long ans = 0;
    if (l == this->l && r == this->r) {
        return sum;
    } else {
        pushDown();
        if (l < mid) ans += lc->query(l, std::min(mid, r));
        if (r > mid) ans += rc->query(std::max(l, mid), r);
        
        return ans;
    }
}
~~~



### 【实现】

上面大概的讲了各个操作的实现，接下来说一下这个数据结构整体要怎么建立。

线段树就是一棵二叉树，所以我们使用经典的链表实现  



~~~cpp
struct SegmentTree {
    int l, r, mid, sum;
    SegmentTree *lc, *rc;
    
    SegmentTree(int l, int r) : l(l), r(r) {
        mid = (l + r) / 2;
        sum = 0;
        lc = rc = NULL; 
    }
    void update() {
        sum = lc->sum + rc->sum;
    }
    void build() {
        if (r - l == 1) {
            sum = a[l];
        } else {
            lc = new SegmentTree(l, mid); lc->build();
            rc = new SegmentTree(mid, r); rc->build();
            update();
        }
    }
};
~~~



- `update`函数就是前面提到的「区间信息的合并」，如果是区间和的话就相加，如果是区间最大值就`std::max()`，以此类推。
- `build`函数是在递归建树，分割区间作为左右子树。
- 构造函数传两个参数，根据这两个参数构造一个区间，其中包含左右端点和区间中点。
- 对于需要支持区间修改的线段树，需要多保存一个`lazy`变量作为标记。
- 使用的时候需要建一个代表整个区间的根节点`SegmentTree root(1, n + 1)`， 然后`root.build()`建树。

### 【代码】



~~~cpp
struct SegmentTree {
    long long l, r, mid, lazy, sum;
    SegmentTree *lc, *rc;
    SegmentTree(long long l, long long r) : l(l), r(r) {
        mid = (l + r) / 2;
        lazy = sum = 0;
        lc = rc = NULL;
    }
    void update() {
        sum = lc->sum + rc->sum;
    }
    void build() {
        if (r - l == 1) {
            sum = a[l];
        } else {
            lc = new SegmentTree(l, mid); lc->build();
            rc = new SegmentTree(mid, r); rc->build();
            update();
        }
    }
    void addTag(long long delta) {
        lazy += delta;
        sum += (r - l) * delta;
    }
    void pushDown() {
        if (lazy) {
            lc->addTag(lazy);
            rc->addTag(lazy);
            lazy = 0;
        }
    }
    void rangeModify(long long l, long long r, long long delta) {
        if (l == this->l && r == this->r) {
            addTag(delta);
        } else {
            pushDown();
            if (l < mid) lc->modify(l, std::min(mid, r), delta);
            if (r > mid) rc->modify(std::max(mid, l), r, delta);
            update();
        }
    }
    long long rangeQuery(long long l, long long r) {
        long long ans = 0;
        if (l == this->l && r == this->r) {
            return sum;
        } else {
            pushDown();
            if (l < mid) ans += lc->query(l, std::min(mid, r));
            if (r > mid) ans += rc->query(std::max(l, mid), r);
            return ans;
        }
    }
    
    void modify(int index, int delta) {
        if (r - l == 1) sum += delta;
        else {
    	    if (index < mid) lc->modify(index, delta);
    	    else rc->modify(index, delta);
			
    	    update();
        }
    }
    
    int query(int index) {
        if (r - 1 == 1) return sum;
            else {
            pushDown();
                if (index > mid) return rc->query(index);
                if (index < mid) return lc->query(index);
            }
        }
};
~~~



### 【注意】

- 线段树在使用原始数据建完树之后，所有的操作都是在线段树上进行的，不会修改原始数据。
- 所有操作都可以写在结构里面作为成员函数
- 这里线段树表示的区间是左闭右开的，这样求区间中点直接 <span class="tex">$&#92;frac{l + r}{2}$</span> 就可以了

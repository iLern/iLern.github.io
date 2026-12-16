---
title: 一起开心寒假训练 - 2
date: 2019-02-03 00:00:00
permalink: /2019/02/03/happyWinter2/
section: 算法
tags:
- 蓝桥
- 算法
- 题解
math: true
---

### 【链接】

[一起开心寒假训练 - 2](https://vjudge.net/contest/282348#overview)

这周好像都是带字符串的贪心/模拟/脑洞题

### A - Did you mean… - 模拟 + 贪心

#### 【题目描述】

给定一个由小写字母组成的单词，规定如果单词中连续出现三个或以上的辅音字母，则这是一个错误的单词。存在特例：如果这些连续的辅音字母都相同的话，则不算一个错误的单词。

现在要在个单词中间插入若干个空格，使得产生的这些由空格分隔的新单词都是合法的。

#### 【题解】

贪心，如果发现连续的三个不同辅音字母出现，就在第二个辅音字母后面加上一个空格。

具体实现上可以不用真的修改原先的字符串，而是先记录一下在哪个字母后面加空格，最后再输出。

#### 【代码】



~~~cpp
#include <cstdio>
#include <cstring>
#include <queue>

const int MAXN = 3000 + 10;

char s[MAXN];
char vowels[] = {'a', 'e', 'i', 'o', 'u'};

bool isConsonants(char c) {
    for (int i = 0; i < 5; i++) {
        if (vowels[i] == c) return false;
    }
    return true;
}

bool isSame(int i) {
    if (s[i] == s[i - 1] && s[i - 1] == s[i - 2]) return true;
    else return false;
}

std::queue<int> q;

int main() {
    scanf("%s", s);
    int len = strlen(s);

    int cnt = 0;
    for (int i = 0; i < len; i++) {
        if (isConsonants(s[i])) cnt++;
        else cnt = 0;

        if (cnt >= 3 && !isSame(i)) {
            q.push(i - 1);
            cnt = 1;
        }
    }

    for (int i = 0; i < len; i++) {
        if (i == q.front()) {
            printf("%c ", s[i]);
            q.pop();
        } else printf("%c", s[i]);
    }
    return 0;
}
~~~



### B - Alphabetic Removals - 模拟

#### 【题目描述】

给定一个由26个小写字母组成的字符串，进行如下操作<span class="tex">$k$</span>次：

- 检查字母a的数目，如果大于一，则删除最左边的哪一个，结束操作。
- 否则继续按上述规则检查字母表中每一个字母。

问最后的字符串是什么样子的，保证有解。

#### 【题解】

直接按题意模拟，在寻找最左边的某个字母的操作中，使用了26个队列。

先从左至右扫一遍原串，预处理出每个字母的位置，这样最左边的那个字母的位置就在队头，每次删除只需要直接出队就可以了。

#### 【代码】



~~~cpp
#include <cstdio>
#include <queue>

const int MAXL = 26;
const int MAXN = 400000 + 10;

std::queue<int> q[MAXL];
char s[MAXN];

int main() {
    int n, k;
    scanf("%d%d", &n, &k);

    scanf("%s", s);
    for (int i = 0; i < n; i++) {
        q[s[i] - 'a'].push(i);
    }

    while (k--) {
        for (int i = 0; i < 26; i++) {
            if (q[i].size() >= 1) {
                int index = q[i].front();
                q[i].pop();

                s[index] = ' ';

                break;
            }
        }
    }

    for (int i = 0; i < n; i++) {
        if (s[i] == ' ') continue;
        else putchar(s[i]);
    }
    return 0;
}
~~~



### C - Crusaders Quest - 脑洞 + 贪心

#### 【题目描述】

给了一个类似消消乐的游戏，一个或以上一样元素的碰在一起可以消除，三个一样的碰在一起就会是一个`powerful skill`，现在给定一个长度为 <span class="tex">$9$</span> 的字符串，问最多能有几个三消。

#### 【题解】

这个题目并不会做，但是长度为 <span class="tex">$9$</span> 好像怎么做都可以。

我用的方法是用一个栈来维护，如果栈顶三个元素相同，那就弹出来，答案加一。

发现答案只可能是 <span class="tex">$1$</span>，<span class="tex">$2$</span> 或 <span class="tex">$3$</span>，如果第一遍发现最后栈空了那就是<span class="tex">$3$</span>，如果不空，就删掉某种元素再重复压栈的操作，三种删法中取一个最好的结果，如果三种删法都不能使栈变空，那答案就是<span class="tex">$1$</span>。

#### 【代码】



~~~cpp
#include <cstdio>
#include <cstring>
#include <algorithm>

const int MAXN = 10;

char s[MAXN];

char stack[MAXN];
int top = -1;

int solve(char c, int len) {
    int ans = 0;

    for (int i = 0; i < len; i++) {
        if (s[i] == c) continue;

        if (top >= 1 && stack[top] == s[i] && stack[top - 1] == s[i]) {
            top -= 2;
            ans++;
        } else stack[++top] = s[i];
    }

    return ans;
}

int main() {
    int t;
    scanf("%d", &t);

    while (t--) {
        top = -1;

        scanf("%s", s);
        int len = strlen(s);

        for (int i = 0; i < len; i++) {
            if (top >= 1 && stack[top] == s[i] && stack[top - 1] == s[i]) top -= 2;
            else stack[++top] = s[i];
        }

        if (top == -1) printf("3\n");
        else {
            top = -1;
            int a = solve('a', len);

            top = -1;
            int b = solve('g', len);

            top = -1;
            int c = solve('o', len);

            if (a == b && b == c && a == 0) printf("1\n");
            else printf("2\n");
        }
    }
    return 0;
}
~~~



### D - Polycarp and Div 3 - 规律 + 贪心

#### 【题目描述】

给定一个数字，可以切割这个数字，问最多切割出多少三的倍数。

比如 <span class="tex">$3121$</span> 这个数字,可以切割成<span class="tex">$3$</span>，<span class="tex">$1$</span> 和 <span class="tex">$21$</span>最多有两个数是三的倍数。

#### 【题解】

我们知道如果一个数的各个位上的数的和是三的倍数，那么这个数就是三的倍数，也就是比如对于一个三位数 <span class="tex">$abc$</span> 来说，如果<span class="tex">$(a + b + c) &#92;% 3 = 0$</span>，那么  
<span class="tex">$abc &#92;% 3 = 0$</span>。

而一个数模三的结果只有 <span class="tex">$0$</span>，<span class="tex">$1$</span>，<span class="tex">$2$</span> 三种，如果某位模 <span class="tex">$3$</span> 为 <span class="tex">$0$</span> ，就直接把这位分割出去，如果为 <span class="tex">$1$</span> 或者 <span class="tex">$2$</span> 就先留着看下一位，如果是 <span class="tex">$&#91;1, 2&#93;$</span> 或 <span class="tex">$&#91;2, 1&#93;$</span> 就把这两位分出去，也就是说每三位数都至少会分割出一个数。

#### 【代码】



~~~cpp
#include <cstdio>
#include <cstring>

const int MAXN = 200000 + 10;

char s[MAXN];

int main() {
    scanf("%s", s);
    int len = strlen(s);

    int ans = 0, cnt = 0, tmpp = 0;
    for (int i = 0; i < len; i++) {
        int tmp = (s[i] - 0) % 3;

        if (tmp == 0) {
            ans++;
            cnt = 0;
            tmpp = 0;
        } else {
            cnt += tmp;
            tmpp++;
            if (cnt % 3 == 0) {
                ans++;
                cnt = 0;
                tmpp = 0;
            } else if (tmpp % 3 == 0) {
                ans++;
                cnt = 0;
                tmpp = 0;
            }
        }
    }

    printf("%d\n", ans);
    return 0;
}
~~~

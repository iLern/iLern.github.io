---
title: Python学习笔记 - 文件操作
date: 2019-10-30 00:00:00
permalink: /2019/10/30/filepython/
section: 技术
tags:
- Python
---

真是令人迷惑

### 何为文件

文件可以看作数据的抽象和集合。是数据存储的一种形式，由二进制存储。

`Linux`认为一切都是文件， 在`UNIX`系统中，一切资源都被看作是文件，包括硬件设备。`UNIX`系统把每个硬件都看成是一个文件，称之为**设备文件**。

### 文件的类型 / 展示方式

- 文本文件

  - **单一而特定**的编码组成的文件， 例如`UTF-8`编码。
  - 可以看作一个长的字符串。
- 二进制文件

  - 直接由**0和1**构成的文件，没有统一的编码格式。一般这样的文件中的0和1是由某种预定的格式组合成的，因此形成了一些特定的文件类型，例如图片的 `.png`，视频的`.avi`。
  - 这类文件的0和1之上没有统一的编码。

### 文件的打开和关闭

文件的操作通常遵循 “打开，操作，关闭” 的步骤，关系如下图所示

- 文件的打开

  - `f = open(<file_name>, <open_mode>)`
  - 文件名可以使用相对路径也可以使用绝对路径
  - Python提供七种文件打开模式，与C类似



<table>
<thead>
<tr>
<th style="text-align:center">打开模式</th>
<th style="text-align:center">描述</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align:center">r</td>
<td style="text-align:center"><strong>默认</strong>打开模式，只读，若文件不存在则抛出异常</td>
</tr>
<tr>
<td style="text-align:center">w</td>
<td style="text-align:center">覆盖写，若不存在则创建，若存在则完全覆盖</td>
</tr>
<tr>
<td style="text-align:center">x</td>
<td style="text-align:center">创建写，若不存在则创建，若存在则抛出异常</td>
</tr>
<tr>
<td style="text-align:center">a</td>
<td style="text-align:center">追加写，若不存在则创建，若存在则在文件后追加</td>
</tr>
<tr>
<td style="text-align:center">b</td>
<td style="text-align:center">二进制打开</td>
</tr>
<tr>
<td style="text-align:center">t</td>
<td style="text-align:center">文本打开，<strong>默认</strong>方式</td>
</tr>
<tr>
<td style="text-align:center">+</td>
<td style="text-align:center">与前四种模式一同使用，在原本的基础上增加读写功能</td>
</tr>
</tbody>
</table>



- 默认的文件编码格式为`UTF-8`，要打开其他编码格式的文件要在打开文件时为`read`添加参数`encoding`表示要使用的编码方式。
- 如果编码方式不规范，`open`会抛出异常，遇到这种情况可以添加`errors`参数表示如何处理，最简单的方式就是直接忽略`error = 'ignore'`。

- 文件的关闭

  - `f.close()`用来关闭文件，使文件回到存储状态。
- 处理异常

  由于在每次打开文件的时候都可能会产生异常，所以应该对异常采取适当的处理方式。



~~~python
try:
    f = open('/path/to/file', 'r')
    print(f.read())
finally:
    if f:
        f.close()
~~~



  因为每次都要`try-finally`，过于繁琐，Python提供了`with`语句来简单处理（不局限但普遍应用于文件操作）



~~~python
# using with statement 
with open('file_path', 'w') as file: 
    file.write('hello world !')
~~~



  这样的写法不需要自己手动关闭文件，也不需要手动捕获异常。

### 文件的读取

- python提供三种文件读取的方法



<table>
<thead>
<tr>
<th style="text-align:center">方法</th>
<th style="text-align:center">描述</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align:center"><code>&lt;file_object&gt;.read()</code></td>
<td style="text-align:center">直接读入整个文件，存到字符串当中，对于大文件慎用</td>
</tr>
<tr>
<td style="text-align:center"><code>&lt;file_object&gt;.read(size)</code></td>
<td style="text-align:center">读前<code>size</code>个字符的内容</td>
</tr>
<tr>
<td style="text-align:center"><code>&lt;file_object&gt;.readline()</code></td>
<td style="text-align:center">读一行</td>
</tr>
<tr>
<td style="text-align:center"><code>&lt;file_object&gt;.readline(size)</code></td>
<td style="text-align:center">读前<code>size</code>个字符的内容</td>
</tr>
<tr>
<td style="text-align:center"><code>&lt;file_object&gt;.readlines()</code></td>
<td style="text-align:center">读入所有行，组织成一个列表</td>
</tr>
<tr>
<td style="text-align:center"><code>&lt;dile_object&gt;.readlines(hint)</code></td>
<td style="text-align:center">读入前<code>hint</code> 行，组织成一个列表</td>
</tr>
</tbody>
</table>



- 逐行遍历文件



~~~python
with open('test.txt', 'r') as f:
    for lines in f.readlines():
        print(lines)
~~~





~~~python
with open('test.txt', 'r') as f:
    for lines in f:
        print(lines)
~~~



### 数据的文件写入

想要写入文件，在打开文件时应该用`w` / `wb`形式

- python提供两种写文件的方法



<table>
<thead>
<tr>
<th style="text-align:center">方法</th>
<th style="text-align:center">说明</th>
</tr>
</thead>
<tbody>
<tr>
<td style="text-align:center"><code>&lt;file_object&gt;.write(str)</code></td>
<td style="text-align:center">写字符串或文件流到文件中</td>
</tr>
<tr>
<td style="text-align:center"><code>&lt;file_object&gt;.writelines(list)</code></td>
<td style="text-align:center">把一个全为字符串的列表写到文件里，实际上是把列表中的字符串续到一起</td>
</tr>
</tbody>
</table>



- 文件指针

  - 不是C语言里的那种文件指针。
  - 就像文本编辑器里的光标一样，表示当前写入的位置。
  - 使用`<file_project>.seek()`来调整文件指针

    - `seek()`接受两个参数，第一个参数表示偏移量，第二个参数表示起点（0-从开头开始，1-从当前位置开始，2-从末尾开始）
    - 

~~~python
l = ['hihi ', 'haha ', 'hoho ']
with open('test.txt', 'w+') as f:
    f.writelines(l)
    # f.seek(0, 0)  #hihi haha hoho
    # f.seek(1, 0)  #ihi haha hoho
    # f.seek(2, 0)  #hi haha hoho

    # f.seek(0, 1)  #None

    # f.seek(0, 2)  #None
    for lines in f:
        print(lines)
~~~


- 如果写入之后接着读取是什么都读不到的，因为文件指针默认从当前位置开始读，而刚写入之后文件指针的后面什么都没有，需要移动之后再输出



~~~text
participant 存储状态 as ff
participant 占用状态 as kk
ff-->kk: a = open(, )
kk-->ff: a.close()
~~~

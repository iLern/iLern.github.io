---
title: 《计算机网络-自顶向下方法》 编程作业一 Web服务器
date: 2019-11-14 00:00:00
permalink: /2019/11/14/Computer-Networking-Lab-1/
section: 技术
tags:
- 计算机网络
- Web
- 网络
---

《计算机网络-自顶向下方法》 Socket编程作业一

本作业完整代码可在我的这个[Github仓库](https://github.com/iLern/Computer-Networking-Lab)中找到。

## 要求

实现一个最简单的Web服务器，它能够处理一个请求：

- 当客户（浏览器）联系时创建一个连接Socket
- 从这个连接接收HTTP请求
- 解释该请求以确定所请求的特定文件
- 从服务器的文件系统获取该文件
- 创建一个由请求的文件组成的HTTP响应报文，报文前面有首部行
- 经TCP连接向请求的浏览器发送响应。若服务器中不存在请求的文件是，返回一个`404 Not Found`的差错报文

## 思路

- HTTP建立在TCP之上，所以在服务端建立TCP Socket
- HTTP响应报文的首部行需要手写，感觉有点奇怪
- 如果不用浏览器，也可以写一个客户端的程序来进行HTTP请求
- 对于浏览器，用`<ip_address>:<port>/<file>`来请求某个文件

## 图示

<span class="missing-image">原图暂缺 · pic</span>

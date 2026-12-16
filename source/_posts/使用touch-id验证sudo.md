---
title: 使用touch id验证sudo
date: 2022-10-30 15:50:09
tags: MacOS
---

`sudo`权限修改文件`/etc/pam.d/sudo`，在`pam_smartcard.so`的下一行添加`auth sufficient pam_tid.so`，保存即可。

![](https://00611-1258610398.cos.ap-nanjing.myqcloud.com/img/202210301554123.png)



来源：[Use TouchID to Authenticate sudo on macOS](https://it.digitaino.com/use-touchid-to-authenticate-sudo-on-macos/)

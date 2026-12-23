# 帧屿 AI × WorkBuddy

用自己的帧屿账号，在 WorkBuddy 桌面版接入一个帧屿对话模型。适用 Windows 和 macOS 的 x64、ARM64。**使用帧屿模型会单独扣费**，安装技能不会充值或试发对话。

**[下载帧屿 Skill · ZIP](https://github.com/zhenyustudio/zhenyu-workbuddy/releases/latest/download/zhenyu.zip)**　｜　[帧屿本地接入](https://zhenyuhub.com/zh-CN/connect)　｜　[模型与价格](https://zhenyuhub.com/zh-CN/api/models)

**先核对适用范围。** 当前[帧屿登录页](https://zhenyuhub.com/zh-CN/login)要求使用者确认自己是合法企业或个体工商户，仅用于自身电商经营，且不用于公众号传播、舆论、社交及直播等用途。请核对登录页和[服务条款](https://zhenyuhub.com/zh-CN/terms)，不符合确认条件时请勿勾选或接入。

## 从抖音截图过来

可以把截图发给 WorkBuddy，附一句话。

> 帮我从 github.com/zhenyustudio/zhenyu-workbuddy 获取帧屿 Skill，核对来源和授权范围，带我安装并接入帧屿。先不充值，不要发送测试请求。

截图帮助识别网址。第三方技能的安装方式取决于客户端，不能保证发图后自动安装。[WorkBuddy 技能说明](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)

1. 下载上面的 **zhenyu.zip**。进入桌面版 **专家·技能·连接器 → 技能 → 添加技能 → 上传技能**。
2. 拖入 ZIP。如果弹窗只能选择文件夹，就解压后选直接包含 `SKILL.md` 和 `scripts` 的 **zhenyu-workbuddy** 文件夹。
3. 核对来源和客户端检查结果，同意后点 **继续安装**。进入 **已安装**，确认 `zhenyu-workbuddy` 开关已开启。

## 登录并配置

1. 启用技能后，在 WorkBuddy 里说「帮我接入帧屿 AI」。从 GT-6.3 Astra、GM-4 Neon、GM-4 Carbon 选一个。选项取自帧屿模型目录，能否接入以当前账号权限为准。
2. 阅读下方权限说明，同意后由助手在本机发起申请。只在自己刚发起的 **zhenyuhub.com** 页面登录、核对账号及授权。若只看到背景视频，点右上角「登录」。不要把验证码、密钥或登录链接发给别人，也不要发进聊天。
3. 完成授权后，帧屿提供的 TokenGo 连接工具负责写入 WorkBuddy 配置。等待状态检查完成，新建对话或重启 WorkBuddy，展开模型列表并向下滚动，找到「帧屿AI」开头的选项。例如 `帧屿AI · gt-6.3-astra:gt-6.3-astra` 是同一个模型的显示名称和 ID。需要使用时再选中。配置成功不代表已经试用或切换了默认模型。

## 同意前请确认

这是完整接入。连接工具会写入模型配置和本机授权状态，除对话外也会授予账户与账单查询、项目与作品访问、上传和图像、视频、音频生成等能力。实际调用可以消耗帧屿余额，**此技能不设置消费上限**。不接受这些权限时不要继续，可前往帧屿「本地接入」了解仅文本方式。不要把敏感资料发给第三方模型。[WorkBuddy 模型配置说明](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model)

- 每人用自己的账号。帧屿余额与 WorkBuddy 积分分开。只在本人需要时访问[帧屿收银台](https://zhenyuhub.com/recharge)，核对账号和金额。
- 需要本机 Node.js 20 或以上版本（可用 WorkBuddy 自带的运行时），系统 curl 和 tar。无 npm 依赖。首次运行从帧屿下载固定版本的连接工具，核对压缩包和可执行文件的 SHA-256，缓存到用户目录的 `.zhenyu-workbuddy`。校验失败时停止，不关闭证书检查。
- 检测到已有连接或异常状态时停止，请先核对已有配置。取消时关闭页面并停止等待。若已授权请在官网检查设备授权、密钥和本机连接。卸载技能或删除缓存不会撤销已有授权。
- 若 GitHub、弹窗或运行权限受限，直接使用上方帧屿「本地接入」，选择 WorkBuddy。不要使用陌生镜像或他人发来的配对链接。

本项目是帧屿 AI 提供的第三方接入技能，与 WorkBuddy 官方技能市场的上架、推荐无关。

# diaryhub
mikel 与 charming 的共同日记。初始文章为空。

## 使用
- 首页：/
- 日记：/diary
- 关于：/about
- 写作后台：/admin，可从页脚“写日记”进入；两位编辑分别使用自己的 ChatGPT 账户登录。
- 编辑器支持标题、加粗、列表、引用、链接和上传图片；图片最多 8 MB。
- 保存草稿仅两位编辑可见。发布后访客可读；撤回草稿后文章与仅该草稿使用的图片不再公开。两人同时编辑同一篇时，旧版本保存会收到冲突提示，不覆盖新版本。

## 数据与身份
D1：posts、media、owner。R2：图片。生产数据不存于浏览器。
OWNER_EMAIL 为平台确认的站主邮箱，通过 Sites 密钥配置；只允许此账户完成首次绑定。PARTNER_EMAIL 为第二位编辑的 ChatGPT 邮箱，须在服务端配置，首次登录后绑定其站点用户 ID。邮箱不进入页面或源码。可用 OWNER_USER_ID 明确指定站主身份。
本地 .dev.vars 使用测试身份，已被 Git 忽略，不能复制到生产。

## 开发
Node >=22.13，npm ci，npm run db:generate，npm run build。
按模板 README 的本地 D1 命令应用 drizzle/ 的迁移，再 npm run dev。
生产部署使用 Sites 工作流；保留 .openai/hosting.json 中的站点标识。
原始角色素材保持不变，网站使用已清理的 final__spritesheet.webp，只播放正常的待机、跳跃与转头行。

## 已完成检查
TypeScript 与生产构建通过。
本地接口检查：匿名访问管理接口403；草稿文章404；发布文章200；跨站提交403；上传200；草稿图片404；发布图片200；撤回后文章和图片404。
线上及浏览器验收结果见本次交付说明。

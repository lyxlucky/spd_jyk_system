# 环境部署说明

## 用一张照片制作登录背景

用 Chrome 或 Edge 打开 [登录背景生成器](scripts/login-background.html)。也可以在已安装依赖的前端项目目录执行 `npm run login:bg`。页面在本机处理图片，不会上传原图、修改项目或触发构建。

1. 选择一张 PNG 或 JPG 原图，填写医院或院区编码，例如 `stzl`。建议用横向照片，主体尽量避开右侧登录卡片。
2. 点击“打包下载两张图”，把压缩包内的 `bg-login-stzl.webp` 和 `bg-login-stzl.preview.jpg` 直接放入 `src/assets/login/`。如有同名文件，先确认要替换的院区。无需将原图或 ZIP 放进项目。
3. 在 [hospital-assets.js](src/config/hospital-assets.js) 的 `LOGIN_BG_BY_HP` 中添加或更新 `stzl: 'login/bg-login-stzl.webp',`。多个院区共用医院编码时，在优先级更高的 `LOGIN_BG_BY_ENV` 中分别配置环境名，例如 `sebb` 和 `sebbww` 可共用 `login/bg-login-sebb.webp`。只需配置主图，同名占位图会自动匹配。
4. 重启本地开发服务或重新构建对应环境。首次访问时验证背景构图、占位图和主图是否一致。未接入的新医院还需配置环境与医院编码的对应关系。

## 快速开始

现在你可以使用以下命令来快速构建不同环境的项目：

### 开发环境
```bash
npm run dev
```

### 生产环境构建

#### 测试环境
```bash
npm run build:test      # 线上测试环境
```

#### 北京环境
```bash
npm run build:bjww     # 北京外网
npm run build:bjnw     # 北京内网
npm run build:bjnwhttps # 北京内网HTTPS
```

#### 北大环境
```bash
npm run build:bdww     # 北大外网
npm run build:bdnw     # 北大内网
```

#### 龙华妇幼环境
```bash
npm run build:lhfyww   # 龙华妇幼外网
npm run build:lhfynw   # 龙华妇幼内网
```

#### 华南医院环境
```bash
npm run build:hnww     # 华南医院外网
npm run build:hnnw     # 华南医院内网
```

#### 萨米医院环境
```bash
npm run build:smww     # 萨米医院外网
npm run build:smnw     # 萨米医院内网
```

#### 汕头肿瘤环境
```bash
npm run build:stzlww   # 汕头肿瘤外网
npm run build:stzlnw   # 汕头肿瘤内网
```

#### 汕头澄海环境
```bash
npm run build:chrmyyww   # 澄海外网
npm run build:chrmyynw   # 澄海内网
```

#### 中心医院环境
```bash
npm run build:zxww     # 中心医院外网
npm run build:zxnw     # 中心医院内网
```

#### 龙岗医院环境
```bash
npm run build:lgww     # 龙岗医院外网
```

#### 市二医院环境
```bash
npm run build:sebb    # 市二本部
npm run build:sebbww  # 市二本部外网
npm run build:sedp     # 大鹏院区
npm run build:sedpww     # 大鹏院区外网
npm run build:selh     # 龙华院区
npm run build:selhww     # 龙华院区外网
```

#### 汕头市二环境
```bash
npm run build:stse    # 汕头市二内网
npm run build:stseww    # 汕头市二外网
```

#### 浙江省人民医院毕节医院环境
```bash
npm run build:gzbjww  # 外网，部署路径 /jyk/
npm run build:gzbjnw  # 内网，部署路径 /jyknw/
```

#### 深圳市深汕人民医院环境
```bash
npm run build:szssww  # 深汕外网
npm run build:szssnw  # 深汕内网
```

#### 永州市第三人民医院环境
```bash
npm run build:yzrmnw  # 永州市第三人民医院内网
npm run build:yzrmww  # 永州市第三人民医院外网
```

## 环境配置说明

每个环境都有对应的 `.env.{环境名}` 配置文件，包含：
- `VUE_APP_API_BASE_URL`: API接口地址
- `VUE_APP_BASE_URL`: 项目部署路径
- `VUE_APP_ENV`: 环境标识
- `VUE_APP_TARGET`: 代理目标地址

构建后的文件会输出到对应的目录：
- 外网环境：`jyk` 目录
- 内网环境：`jyknw` 目录
- 本地开发：`dist` 目录

## 注意事项

1. 不再需要手动修改任何配置文件
2. 每个环境的配置都是独立的
3. 开发时默认使用本地环境配置
4. 构建时会自动使用对应环境的配置

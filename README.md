# noname-hot

无名杀 3.0 的 AI 热更包。只放 4 个文件：

- `noname/get/index.js`
- `card/standard.js`
- `character/standard.js`
- `version.json`（版本号 + 每个文件的 sha256，游戏启动更新时用来校验）

游戏内「热更 → 从网络更新」会依次尝试：

1. `https://raw.githubusercontent.com/bluecross/noname-hot/main`
2. `https://cdn.jsdelivr.net/gh/bluecross/noname-hot@main`
3. `https://ghproxy.net/https://raw.githubusercontent.com/bluecross/noname-hot/main`

更新步骤：改完 3 个 js → 重新生成 `version.json` → push 到本仓库 main → 游戏里点「从网络更新」。

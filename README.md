# noname-hot

无名杀 3.2 的 AI 热更包。与 `smartHotFiles()` 对齐，包含 10 个 js 和 `version.json`（版本号 + 每个文件的 sha256/大小，外加 `aiRev` 实际代码修订号，游戏更新时逐项校验）：

- `noname/get/index.js`
- `noname/get/audio.js`
- `game/update.js`
- `card/standard.js`
- `card/jiubian.js`
- `character/shenhua.js`
- `character/tw.js`
- `character/xianding.js`
- `mode/guozhan.js`
- `mode/boss.js`
- `version.json`

游戏内「热更 → 从网络更新」会同时检查各源并选版本号最高的：

1. `https://cdn.jsdelivr.net/gh/bluecross/noname-hot@main`
2. `https://raw.githubusercontent.com/bluecross/noname-hot/main`
3. `https://ghproxy.net/https://raw.githubusercontent.com/bluecross/noname-hot/main`

更新步骤：同步上述 10 个 js → 重新生成 `version.json` → push 到本仓库 main → 游戏里点「从网络更新」。
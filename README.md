# 致小霖同学 · 3D 粒子玫瑰花束与圣诞树

纯前端 WebGL 浪漫双场景互动网站，零后端依赖，直接上传到 GitHub 开启 **GitHub Pages** 即可在电脑和手机浏览器中打开分享！

## ✨ 网站亮点
- **🌹 3D 实体粒子玫瑰花束**：52 朵多层丝绒玫瑰 + 珍珠满天星 + 鼠尾草叶环 + 白纱蝴蝶结 + 360 颗暖金微光串灯 + 4 条盘旋金色星尘流 + 飘落星雪 + 十字星芒。
- **📜 左侧金黄色行楷滚动信件**：自动平滑循环滚动，鼠标移到文字区也可用滚轮上下翻阅。
- **🎄 3D 圣诞树与小圣诞老人**：14 层覆雪松针 + 暖金/七彩追光灯串 + 香槟金丝带 + 亮面/金属/闪粉挂球 + 树顶五角星 + 礼物盒 + 挥手提灯小圣诞老人。
- **🪄 交互体验**：
  - 光标划过玫瑰或圣诞树，粒子会在三维空间轻柔散开，移开后平滑复原。
  - 左键拖拽 360° 旋转观赏；滚轮缩放视角；双击全屏。
  - 快捷键：`1` 玫瑰花束 · `2` 圣诞树 · `G` 重播凝聚 · `L` 切换彩灯 · `B` 线框盒 · `C` 显示/隐藏信件 · `空格` 暂停旋转。

## 🚀 2 分钟免费部署到 GitHub Pages

### 方式一：网页直接上传（最简单，无需命令行）
1. 登录 [GitHub](https://github.com/)，点击右上角 **`+` → `New repository`**。
2. 仓库名填一个喜欢的名字（例如 `for-xiaolin`），选择 **Public**，点击 **Create repository**。
3. 点击页面中的 **`uploading an existing file`**，把本文件夹里的全部文件（`index.html`、`style.css`、`app.js`、`engine.js`、`rose-scene.js`、`tree-scene.js`、`.nojekyll`、`README.md`）拖进去，点击 **Commit changes**。
4. 进入仓库顶部的 **`Settings` → 左侧 `Pages`**。
5. 在 **Build and deployment → Branch** 里选择 **`main`** 和 **`/ (root)`**，点击 **Save**。
6. 等待约 1 分钟，刷新页面即可看到专属网址：
   `https://你的GitHub用户名.github.io/for-xiaolin/`

### 方式二：Git 命令行推送
```bash
git init
git add .
git commit -m "3D rose bouquet & christmas tree"
git branch -M main
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```
然后再按上面的第 4~6 步开启 GitHub Pages 即可。

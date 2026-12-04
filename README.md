# NashNest · 纳什维尔租房目录

[打开 Nashville 租房网站](https://yilin2024.github.io/nashville-housing/)

中文租房目录，供计划于 2027 年 3 月搬到 Nashville 的租客查看公开挂牌。可以自行筛选城市、预算、卧卫、住宅类型、3 月档期、公开租期、Google 评价、优惠和 Downtown 高峰车程。收藏保存在当前浏览器。

2026 年 12 月 4 日的快照包含 11,491 条挂牌或房型记录，归并为 6,096 处地点。其中 6,088 处有可用标点，2,630 处有可溯源的挂牌或同址图片，199 处有可核对的 Google 星级及评论数。

## 地图与评分榜

[房源价格地图](https://yilin2024.github.io/nashville-housing/?view=map)按公开位置展示挂牌月价。一个标签含有多个地点时，金额是组内最低月租。点标签可查看各地址的报价和图片。右侧房源随地图范围更新，手机可点地图上方的房源数量直接查看照片。门牌未知或坐标有冲突的房源仍收录在目录中。

[Google Maps 评分榜](https://yilin2024.github.io/nashville-housing/?view=rank&limit=0)按星级降序，星级相同优先列出评论较多的地点。每个地址列一次。同址有多个来源时，优先采用 Google 地点直接核查或注明 Google 采集时间的记录，其他出处可在详情对照。榜单可以继续按卧卫、预算、2027 年 3 月档期和通勤筛选。卡片提供对应地点的评分快照、评论数与原始出处。

[按预算、卧卫、3 月档期及早晚 50 分钟筛选](https://yilin2024.github.io/nashville-housing/?view=map&lo=1500&hi=2300&beds=2-3&baths=1-2&march=1&strict=1)

## 两个通勤目的地

- [Downtown 目录](https://yilin2024.github.io/nashville-housing/)使用 Bridgestone Arena 的 501 Broadway。默认显示已有门牌预测在 50 分钟内的记录及车程待核的候选。「门牌 ≤50 分钟」要求同一工作日早上三个去程和傍晚三个返程时刻齐全，并检查全部已收录时刻的上限。
- [Music Row 专页](https://yilin2024.github.io/nashville-housing/music-row.html)使用 1025 16th Ave S，并保留先前逐房号核对的租期报价、费用和通勤样本。

房源与户型记录核查于 2026 年 12 月 4 日。每条可回到公开来源，确认当前的空置日期、价格和优惠资格。地区地图的车程对应写明地址的公共参考点；预测所用的日期和时刻可以展开查看。完整覆盖范围、实时挂牌入口和费用口径在页面的「数据说明」中。

## 本地打开

直接打开 `index.html`，或使用 Node.js 运行以下命令并打开终端显示的本地网址。

```sh
npm start
```

GitHub Pages 从 `main` 分支根目录提供静态文件。相对链接支持项目子路径。目录数据随公开版本提供，筛选、排序、地图与收藏使用浏览器本地运算。

## 署名

城市封面为 King of Hearts 拍摄的 Nashville 天际线。站点提供 WebP 转码，并在页面中裁切与叠色。原照片与此图像改作沿用 CC BY-SA 4.0。[摄影原图](https://commons.wikimedia.org/wiki/File:Nashville_from_Cumberland_River_September_2026_005.jpg) · [许可](https://creativecommons.org/licenses/by-sa/4.0/)

地图依据美国人口普查局的道路、水域、县界和地名数据绘制。[TIGER/Line 2025](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.2025.html) · [Cartographic Boundary Files](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html)

房源图片通过挂牌、房东、物业或同址房源的原始网址展示。标签区分挂牌图片、社区实景、相似户型和历史挂牌。每条记录都配有本地 USGS 航拍，原图无法加载时可立即查看。少数房源只公开街区或使用共用标点，其航拍说明写明参考地点。USGS 底图在美国本土主要采用 USDA 的 NAIP 影像。[USGS National Map 影像说明](https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer)

DM Sans 依据 SIL Open Font License 提供。[字体许可](assets/DM-Sans-license.txt)

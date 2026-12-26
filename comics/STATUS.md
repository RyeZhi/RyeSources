# Comic Sources Sync & Health Status

- **Last Sync**: `2026-12-26 22:18 UTC+8`
- **Total Deduplicated Sources**: `81`
- **Health Summary**: ✅ OK `51` · ⚠️ WAF/限流 `9` · ❌ FAIL `14` · ⏭️ SKIP `7`
- **Upstream Counts**: `venera-configs` (33), `handahao` (64)
- **CopyManga Live API Host**: `api.copy202601.com`

## Self-Healing Patches Applied
- `copy_manga`: defaultApiUrl: api.copy2000.online -> api.copy202601.com; refreshAppApi probe -> api.mangacopy.com; version: 1.7.2 -> 1.7.3
- `copy_manga_multi_accounts`: defaultApiUrl: api.copy2000.online -> api.copy202601.com; refreshAppApi probe -> api.mangacopy.com; version: 1.4.1 -> 1.4.2

## Failed / Needs Attention
- **古风漫画** (`GfmhApp` v1.3.0): 连接失败 (gfmh.app): _ssl.c:1112: The handshake operation timed out
- **GlobalComix 中文** (`globalcomix` v1.0.0): 连接失败 (globalcomix.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert 
- **嗨皮漫画** (`happy` v1.0.0): 连接失败 (m.happymh.com): EOF occurred in violation of protocol (_ssl.c:11
- **爱看漫** (`ikmmh` v1.0.6): 连接失败 (www.ikmmh.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert 
- **爱看漫** (`ikmmh_v2` v3.0.1): 连接失败 (www.ikmmh.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert 
- **栗子漫画** (`lizimh` v1.2.5): HTTP 404 (mh.lizimh.net)
- **51漫画** (`manga51` v1.2.0): 连接失败 (m.51manga.com): EOF occurred in violation of protocol (_ssl.c:11
- **MangaDex** (`manga_dex` v1.2.0): 连接失败 (forums.mangadex.org): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert 
- **漫网** (`manwang` v1.2.0): 连接失败 (www.manwang.net): EOF occurred in violation of protocol (_ssl.c:11
- **漫画160** (`mh160` v1.0.0): HTTP 404 (www.mh160mh.com)
- **NamiComi 中文** (`namicomi` v1.0.0): 连接失败 (namicomi.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert 
- **Picacg** (`picacg` v1.0.6): HTTP 400 (picaapi.picacomic.com)
- **熱辣漫畫** (`relamanhua` v1.0.0): HTTP 404 (m.2024manga.com)
- **六漫画** (`sixmh` v1.0.1): 连接失败 (www.liumanhua.com): EOF occurred in violation of protocol (_ssl.c:11

## Full Source Index

| Name | Key | Version | Health | Probe Detail | Upstream | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 古风漫画 | `GfmhApp` | `1.3.0` | ❌ FAIL | 连接失败 (gfmh.app): _ssl.c:1112: The handshake operation timed out | `handahao` | - |
| Komiic | `Komiic` | `1.0.8` | ✅ OK | HTTP 200 (komiic.cc) | `handahao` | - |
| 漫画柜 | `ManHuaGui` | `1.2.1` | ✅ OK | HTTP 200 (www.manhuagui.com) | `handahao` | - |
| 百合会 | `baihehui` | `1.0.0` | ✅ OK | HTTP 200 (www.yamibo.com) | `handahao` | - |
| 包子漫画 | `baozi` | `1.2.2` | ⚠️ WAF | HTTP 403 防护/限流 (www.baozimh.com) | `handahao` | - |
| 《崩坏3》IP站 | `bh3` | `1.0.2` | ✅ OK | HTTP 200 (comic.bh3.com) | `handahao` | - |
| 嗶哩漫畫 | `bilimanga` | `1.3.1` | ✅ OK | HTTP 200 (www.bilimanga.net) | `handahao` | - |
| CCC追漫台 | `ccc` | `1.0.1` | ⚠️ WAF | HTTP 403 防护/限流 (api.creative-comic.tw) | `handahao` | - |
| カドコミ | `comic_walker` | `1.0.1` | ⚠️ WAF | HTTP 403 防护/限流 (mobileapp.comic-walker.com) | `handahao` | - |
| 無限動漫 | `comicabc` | `1.0.0` | ⚠️ WAF | HTTP 403 防护/限流 (www.8comic.com) | `handahao` | - |
| Comic Fury 中文 | `comicfury` | `1.0.0` | ✅ OK | HTTP 200 (comicfury.com) | `handahao` | - |
| comick | `comick` | `1.2.0` | ✅ OK | HTTP 200 (comick.art) | `handahao` | - |
| 拷贝漫画 | `copy_manga` | `1.7.3` | ✅ OK | HTTP 200 (api.copy202601.com) | `handahao` | defaultApiUrl: api.copy2000.online -> api.copy202601.com / refreshAppApi probe -> api.mangacopy.com / version: 1.7.2 -> 1.7.3 |
| 拷贝漫画(多账号) | `copy_manga_multi_accounts` | `1.4.2` | ✅ OK | HTTP 200 (api.copy202601.com) | `venera-configs` | defaultApiUrl: api.copy2000.online -> api.copy202601.com / refreshAppApi probe -> api.mangacopy.com / version: 1.4.1 -> 1.4.2 |
| CxC | `cxc` | `1.0.3` | ✅ OK | HTTP 200 (cxc.today) | `handahao` | - |
| 动漫屋 | `dm5` | `7.0.3` | ⏭️ SKIP | 未提取到固定主域名 | `handahao` | - |
| 动漫啦 | `dongman_la` | `1.0.5` | ✅ OK | HTTP 200 (www.dongman.la) | `handahao` | - |
| 咚漫 | `dongmanmanhua` | `1.0.6` | ✅ OK | HTTP 200 (www.dongmanmanhua.cn) | `handahao` | - |
| ehentai | `ehentai` | `1.1.8` | ✅ OK | HTTP 200 (e-hentai.org) | `venera-configs` | - |
| 喜漫漫画 | `favcomic` | `1.0.0` | ✅ OK | HTTP 200 (www.favcomic.com) | `handahao` | - |
| 飞翔漫画 | `ffppt` | `1.0.8` | ✅ OK | HTTP 200 (ffppt.com) | `handahao` | - |
| GlobalComix 中文 | `globalcomix` | `1.0.0` | ❌ FAIL | 连接失败 (globalcomix.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert  | `handahao` | - |
| GoDa漫画 | `goda` | `1.2.1` | ⏭️ SKIP | 未提取到固定主域名 | `handahao` | - |
| 瓜子漫画 | `guazimanhua` | `1.0.4` | ✅ OK | HTTP 200 (www.guazimanhua.com) | `handahao` | - |
| 嗨皮漫画 | `happy` | `1.0.0` | ❌ FAIL | 连接失败 (m.happymh.com): EOF occurred in violation of protocol (_ssl.c:11 | `venera-configs` | - |
| H-Comic | `hcomic` | `1.0.0` | ✅ OK | HTTP 200 (h-comic.com) | `venera-configs` | - |
| 嬉皮漫畫 | `hipmh` | `1.0.1` | ✅ OK | HTTP 200 (m.hipmh.com) | `handahao` | - |
| hitomi.la | `hitomi` | `1.1.2` | ✅ OK | HTTP 200 (hitomi.la) | `venera-configs` | - |
| 热辣漫画 | `hot_manga` | `1.0.0` | ✅ OK | HTTP 200 (www.manga2026.com) | `venera-configs` | - |
| 爱看漫 | `ikmmh` | `1.0.6` | ❌ FAIL | 连接失败 (www.ikmmh.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert  | `venera-configs` | - |
| 爱看漫 | `ikmmh_v2` | `3.0.1` | ❌ FAIL | 连接失败 (www.ikmmh.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert  | `handahao` | - |
| jcomic.net | `jcomic` | `1.0.0` | ✅ OK | HTTP 200 (jcomic.net) | `venera-configs` | - |
| 极速漫画 | `jisumanhua` | `1.0.0` | ✅ OK | HTTP 200 (www.1kkk.com) | `handahao` | - |
| 禁漫天堂 | `jm` | `1.4.0` | ✅ OK | HTTP 200 (cdn-msp.jmapinodeudzn.net) | `venera-configs` | - |
| Kavita | `kavita` | `1.0.0` | ⏭️ SKIP | 自建服务（需用户填内网/私有地址） | `venera-configs` | - |
| Komga | `komga` | `1.0.0` | ⏭️ SKIP | 自建服务（需用户填内网/私有地址） | `venera-configs` | - |
| 快看漫画 | `kuaikanmanhua` | `1.0.0` | ✅ OK | HTTP 200 (www.kuaikanmanhua.com) | `handahao` | - |
| 来漫画（分流） | `laimanhua_split` | `1.2.1` | ✅ OK | HTTP 200 (www.laimanhua88.com) | `handahao` | - |
| Lanraragi | `lanraragi` | `1.1.0` | ⏭️ SKIP | 自建服务（需用户填内网/私有地址） | `venera-configs` | - |
| 栗子漫画 | `lizimh` | `1.2.5` | ❌ FAIL | HTTP 404 (mh.lizimh.net) | `handahao` | - |
| 漫本 | `manben` | `1.0.1` | ✅ OK | HTTP 200 (www.manben.com) | `handahao` | - |
| 51漫画 | `manga51` | `1.2.0` | ❌ FAIL | 连接失败 (m.51manga.com): EOF occurred in violation of protocol (_ssl.c:11 | `handahao` | - |
| MangaDex | `manga_dex` | `1.2.0` | ❌ FAIL | 连接失败 (forums.mangadex.org): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert  | `venera-configs` | - |
| Mangabz | `mangabz` | `1.0.0` | ✅ OK | HTTP 200 (www.mangabz.com) | `handahao` | - |
| 漫画人 | `manhuaren` | `1.0.1` | ✅ OK | HTTP 200 (www.manhuaren.com) | `handahao` | - |
| 漫画社 | `manhuashe` | `1.0.2` | ✅ OK | HTTP 200 (www.311s.com) | `handahao` | - |
| 香蕉漫画 | `manhuauo_banana_v2` | `1.0.3` | ⚠️ WAF | HTTP 403 防护/限流 (www.manhuauo.com) | `handahao` | - |
| 漫画屋 | `manhuawu` | `1.0.1` | ✅ OK | HTTP 200 (www.mhua5.com) | `handahao` | - |
| 漫蛙吧 | `manwaba` | `1.1.3` | ✅ OK | HTTP 200 (manwali.cc) | `handahao` | - |
| 漫网 | `manwang` | `1.2.0` | ❌ FAIL | 连接失败 (www.manwang.net): EOF occurred in violation of protocol (_ssl.c:11 | `handahao` | - |
| 漫画1234 | `mh1234` | `1.0.0` | ✅ OK | HTTP 200 (m.wmh1234.com) | `handahao` | - |
| 漫画160 | `mh160` | `1.0.0` | ❌ FAIL | HTTP 404 (www.mh160mh.com) | `handahao` | - |
| 18漫画 | `mh18` | `1.0.0` | ⏭️ SKIP | 未提取到固定主域名 | `venera-configs` | - |
| 4399漫画网 | `mh4399` | `1.0.3` | ✅ OK | HTTP 200 (www.4399manhua.com) | `handahao` | - |
| 米卡插画 | `mikagogo` | `1.0.0` | ✅ OK | HTTP 200 (mikagogo.com) | `handahao` | - |
| MOJOIN | `mojoin_v2` | `1.0.7` | ✅ OK | HTTP 200 (mojoin.com) | `handahao` | - |
| 漫小肆 | `mxs` | `1.0.0` | ✅ OK | HTTP 200 (www.mxshm.top) | `venera-configs` | - |
| MYCOMIC | `mycomic` | `1.1.0` | ⚠️ WAF | HTTP 403 防护/限流 (mycomic.com) | `handahao` | - |
| NamiComi 中文 | `namicomi` | `1.0.0` | ❌ FAIL | 连接失败 (namicomi.com): [SSL: TLSV1_ALERT_PROTOCOL_VERSION] tlsv1 alert  | `handahao` | - |
| nhentai | `nhentai` | `1.1.0` | ⚠️ WAF | HTTP 403 防护/限流 (nhentai.net) | `venera-configs` | - |
| NoyManga | `noymanga` | `1.1.5` | ✅ OK | HTTP 200 (noymanga.com) | `handahao` | - |
| Picacg | `picacg` | `1.0.6` | ❌ FAIL | HTTP 400 (picaapi.picacomic.com) | `venera-configs` | - |
| 腾讯动漫（正版） | `qq_comic_official_v1` | `1.0.3` | ✅ OK | HTTP 200 (m.ac.qq.com) | `handahao` | - |
| Rawkuma | `rawkuma` | `1.1.0` | ⏭️ SKIP | 未提取到固定主域名 | `handahao` | - |
| 熱辣漫畫 | `relamanhua` | `1.0.0` | ❌ FAIL | HTTP 404 (m.2024manga.com) | `handahao` | - |
| 如漫画 | `rumanhua_fixed_v15` | `1.2.8` | ✅ OK | HTTP 200 (www.rumanhua2.com) | `handahao` | - |
| SF漫画 | `sfacg_manhua` | `1.0.0` | ✅ OK | HTTP 200 (manhua.sfacg.com) | `handahao` | - |
| 少年ジャンプ＋ | `shonen_jump_plus` | `1.2.0` | ✅ OK | HTTP 200 (shonenjumpplus.com) | `handahao` | - |
| 六漫画 | `sixmh` | `1.0.1` | ❌ FAIL | 连接失败 (www.liumanhua.com): EOF occurred in violation of protocol (_ssl.c:11 | `handahao` | - |
| サンデーうぇぶり | `sunday_webry` | `1.0.0` | ✅ OK | HTTP 200 (www.sunday-webry.com) | `handahao` | - |
| 泰拉记事社 | `terrahistoricus` | `1.0.1` | ✅ OK | HTTP 200 (comic.hypergryph.com) | `handahao` | - |
| Toomics 玩漫（繁中） | `toomics` | `1.0.0` | ✅ OK | HTTP 200 (global.toomics.com) | `handahao` | - |
| 图库漫画 | `tuku_cc` | `1.0.1` | ⚠️ WAF | HTTP 403 防护/限流 (www.tuku.cc) | `handahao` | - |
| LINE WEBTOON | `webtoons_zh_hant` | `1.0.0` | ✅ OK | HTTP 200 (www.webtoons.com) | `handahao` | - |
| W漫画 | `wmanhua` | `1.0.3` | ✅ OK | HTTP 200 (www.wmanhua.com) | `handahao` | - |
| 紳士漫畫 | `wnacg` | `1.0.6` | ✅ OK | HTTP 200 (wn01.link) | `venera-configs` | - |
| xkcd 中文 | `xkcd` | `1.0.2` | ✅ OK | HTTP 200 (xkcd.tw) | `handahao` | - |
| 优酷漫画 (修复版) | `ykmh` | `1.0.7` | ⚠️ WAF | HTTP 403 防护/限流 (www.ykmh.net) | `handahao` | - |
| 再漫画 | `zaimanhua` | `1.0.2` | ✅ OK | HTTP 200 (i.zaimanhua.com) | `handahao` | - |
| 杂志迷 | `zazhimi` | `1.0.2` | ✅ OK | HTTP 200 (www.zazhimi.net) | `handahao` | - |
| zero搬运网 | `zerobyw33` | `1.2.0` | ✅ OK | HTTP 200 (zerobyw.github.io) | `handahao` | - |

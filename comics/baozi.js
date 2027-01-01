// 1.2.6：公开页面超时或源站故障时切换备用线路，修正搜索编码并按原站目录链接取章节。
// 回放覆盖 522、并发超时和目录编号。真网首页取得 7 个分区，三部作品各抽查 3 张正文图。
// 未完成 Venera 界面点击、手机端及真实账号验证。原站要求通行票的最新话仍受限制。
// 1.2.5：遇到通行提示时检查同一话的公开网页，仍不可读时提供原站入口。
const baoziStandardReadPages = async function baoziStandardReadPages(startUrl, expected, loadPage, formatImage, initialBody) {
  const seenPages = new Set(), images = [], keys = [];
  let seriesPath = null;
  function limited(reason) {
    const err = new Error('包子：' + reason + '。可在源设置中点“原站阅读”。原站公开后，点“重试”重新检查。');
    err.baoziLimited = true;
    throw err;
  }
  // 网页分页会再次给出上一页末尾的几张图。线路域名和缩放前缀可能变动。
  // 只在判断分页重叠时使用路径，实际请求保留原 URL 和参数。
  const imageKey = url => url.match(/^https:\/\/(?:s[12]\.(?:baozicdn\.com|bzcdn\.net)|as\.baozimh\.com)(?:\/w\d+)?(\/scomic\/[^?#]+)(?:[?#].*)?$/i)?.[1] || url;
  function appendPage(doc) {
    const slot = doc.querySelector('input#chapter_slot')?.attributes.value;
    if (/^\d+$/.test(slot) && Number(slot) !== expected.chapter) {
      throw new Error('包子：原站返回了其他章节，请刷新目录。');
    }
    // 普通章节也带有默认隐藏的免广告弹窗。只识别实际生效的最新话限制。
    const gate = doc.querySelector('[data-latest-chapter-gate], [data-ad-ticket="latest"]');
    const hidden = node => node && (node.attributes.hidden != null ||
      /(?:^|;)\s*display\s*:\s*none\b/i.test(node.attributes.style || ''));
    if (hidden(doc.querySelector('[data-latest-chapter-content]')) ||
        (gate && !hidden(gate) && gate.attributes['aria-hidden'] !== 'true')) {
      limited('本话需要原站通行票');
    }
    const rows = [];
    for (const node of doc.querySelectorAll('.comic-contain .comic-contain__item')) {
      const attr = node.attributes;
      let url = String(attr['data-src'] || attr.src || '').trim();
      if (url.startsWith('//')) url = 'https:' + url;
      if (!/^https:\/\/[^\s]+$/i.test(url)) throw new Error('包子：正文图片地址缺失或无效。');
      const index = attr['data-index'];
      const number = /^\d+$/.test(index) ? Number(index) + 1 : Number(String(attr.alt || '').match(/\s+-\s+(\d+)\s*$/)?.[1]);
      const caption = node.parent?.querySelector('.comic-text em')?.text?.trim();
      rows.push({url, key: imageKey(url), number, visible: /^\d+$/.test(caption) ? Number(caption) : null});
    }
    if (!rows.length) throw new Error('包子：正文分页为空，请重试。');
    // 多部作品的网页最新话有时仅返回这同一张图，不能作为正文缓存。
    if (!keys.length && rows.length === 1 &&
        /\/scomic\/meishaonianbangjiashijian-aojianyixi2\/0\/2-df6a\/1\.jpg(?:[?#]|$)/i.test(rows[0].url) &&
        !/^meishaonianbangjiashijian-aojianyixi2(?:_|$)/i.test(expected.comic)) {
      limited('网页仅返回占位图片');
    }
    for (const row of rows) {
      const series = row.key.match(/^\/scomic\/([^/]+)\//)?.[1];
      if (!series) continue;
      if (seriesPath && series !== seriesPath) throw new Error('包子：正文混入其他作品，请刷新本话。');
      seriesPath = series;
    }
    // 整页都有唯一且连续的可见页码时，以读者看到的页码为准。
    // 否则用 App 的 data-index 或网页 alt，避免不同编号方式混排。
    const labels = rows.map(r => r.visible);
    if (labels.every(n => Number.isSafeInteger(n) && n > 0) &&
        new Set(labels).size === labels.length && Math.max(...labels) - Math.min(...labels) === labels.length - 1) {
      for (const row of rows) row.number = row.visible;
    }
    // 无可靠页码时保留文档顺序，不按文件名排序。
    const numbered = rows.every(r => Number.isSafeInteger(r.number) && r.number > 0);
    if (numbered && new Set(rows.map(r => r.number)).size !== rows.length) {
      throw new Error('包子：正文页码重复，无法确认顺序，请刷新本话。');
    }
    let skip = 0;
    if (numbered) {
      rows.sort((a, b) => a.number - b.number);
      const first = rows[0].number;
      if (rows.some((r, i) => r.number !== first + i) || first > keys.length + 1) {
        throw new Error('包子：正文页码不连续，请重新打开章节。');
      }
      if (!keys.length || first !== 1) {
        skip = keys.length + 1 - first;
        for (let i = 0; i < skip; i++) {
          if (rows[i]?.key !== keys[first - 1 + i]) throw new Error('包子：分页交界图片不一致，请重试。');
        }
      }
    }
    if (keys.length && (!numbered || rows[0].number === 1)) {
      // 无全章编号或每页从头计数时，只匹配上一页末尾和本页开头。
      skip = Math.min(keys.length, rows.length);
      while (skip && !rows.slice(0, skip).every((r, i) => r.key === keys[keys.length - skip + i])) skip--;
    }
    if (skip >= rows.length) throw new Error('包子：章节分页重复，请重试。');
    for (let i = skip; i < rows.length; i++) {
      keys.push(rows[i].key);
      images.push(formatImage(rows[i].url));
    }
  }
  let current = startUrl, body = initialBody, page = 1, total = null, identity = null;
  const resolve = (value, base) => {
    const text = String(value || '').trim();
    if (/^https:\/\//i.test(text)) return text;
    if (text.startsWith('//')) return 'https:' + text;
    const origin = String(base).match(/^https:\/\/[^/]+/i)?.[0];
    if (!origin || !text || /^(?:[a-z]+:|#)/i.test(text)) throw new Error('包子：分页链接格式异常。');
    return text.startsWith('/') ? origin + text : String(base).replace(/[^/]*$/, '') + text;
  };
  const ref = url => {
    const m = String(url).match(/^https:\/\/([^/?#]+)\/(?:baozimhapp\/)?comic\/chapter\/([^/?#]+)\/(\d+)_(\d+)(?:_(\d+))?\.html(?:[?#].*)?$/i);
    if (!m) return null;
    const host = m[1].toLowerCase();
    if (!/(?:^|\.)(?:baozimh\.com|baozimhcn\.com|bzmgcn\.com|webmota\.com|kukuc\.co|twmanga\.com|dinnerku\.com|dzmanga\.com|cnbzmg\.com|twbzmg\.com)$/.test(host)) throw new Error('包子：分页跳到了未知阅读域名。');
    return { comic: m[2], section: Number(m[3]), chapter: Number(m[4]), page: Number(m[5] || 1) };
  };
  while (true) {
    if (page > 200 || seenPages.has(current)) throw new Error('包子：章节分页异常或循环，未返回不完整章节。');
    seenPages.add(current);
    if (body === undefined) body = await loadPage(current);
    if (typeof body !== 'string' || !/<\/html\s*>/i.test(body) || /<title[^>]*>\s*(?:Just a moment|Attention Required)/i.test(body)) throw new Error('包子：阅读页为空、验证页或传输不完整，请重试。');
    const doc = new HtmlDocument(body);
    let next = null;
    try {
      const canonical = doc.querySelector('link[rel="canonical"]')?.attributes?.href;
      const base = canonical ? resolve(canonical, current) : current;
      const currentRef = ref(base) || ref(current);
      if (expected.checkPublicPage && (!currentRef || currentRef.comic !== expected.comic)) {
        throw new Error('包子：未能核实公开网页的作品和章节。');
      }
      if (currentRef) {
        if (currentRef.section !== expected.section || currentRef.chapter !== expected.chapter || currentRef.page !== page) throw new Error('包子：阅读页不是所选章节或页码。');
        if (!identity) identity = currentRef.comic;
        if (identity !== currentRef.comic) throw new Error('包子：章节分页跨作品。');
      }
      const counter = String(doc.querySelector('title')?.text || '').match(/[（(](\d+)\s*\/\s*(\d+)[)）]/);
      if (counter) {
        const count = Number(counter[2]);
        if (Number(counter[1]) !== page || count < page || count > 200 || (total !== null && total !== count)) throw new Error('包子：分页总数正在变化或格式异常，请重开章节。');
        total = count;
      }
      appendPage(doc);
      for (const a of doc.querySelectorAll('a[href]')) {
        if (!/^(?:点击进入|點擊進入)?(?:下一页|下一頁|下页|下頁)$/.test(a.text.trim())) continue;
        const candidate = resolve(a.attributes.href, base), r = ref(candidate);
        if (!r || r.section !== expected.section || r.chapter !== expected.chapter || r.page !== page + 1 || (identity && r.comic !== identity)) throw new Error('包子：下一页链接跨章节、跨作品或页码不连续。');
        if (next && candidate !== next) throw new Error('包子：出现冲突的下一页链接。');
        if (!identity) identity = r.comic;
        next = candidate;
      }
      if (total !== null && (page < total) !== !!next) throw new Error('包子：章节分页未完整返回，请刷新重试。');
    } finally { doc.dispose(); }
    if (!next) return { images };
    current = next; page++; body = undefined;
  }
};

class Baozi extends ComicSource {
  // 此漫画源的名称
  name = "包子漫画";

  // 唯一标识符
  key = "baozi";

  version = "1.2.6";

  // 阅读入口与图片使用完整 UA；简写 Mozilla/5.0 会使 App 阅读入口返回验证页。
  userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36";

  minAppVersion = "1.0.0";

  // 更新链接
  url = "https://raw.githubusercontent.com/RyeZhi/RyeSources/main/comics/baozi.js";

  settings = {
    language: {
      title: "简繁切换",
      type: "select",
      options: [
        { value: "cn", text: "简体" },
        { value: "tw", text: "繁體" },
      ],
      default: "cn",
    },
    domains: {
      title: "主域名",
      type: "select",
      options: [
        { value: "webmota.com", text: "webmota.com（默认）" },
        { value: "baozimhcn.com", text: "baozimhcn.com（繁体线路，简体使用默认）" },
        { value: "kukuc.co" },
        { value: "twmanga.com" },
        { value: "dinnerku.com" },
        { value: "bzmgcn.com", text: "bzmgcn.com（繁体线路，简体使用默认）" },
      ],
      default: "webmota.com",
    },
    public_route: {
      title: "公开页面线路",
      type: "select",
      options: [
        { value: "auto", text: "主域名优先，故障时可使用繁体备用站" },
        { value: "manual", text: "仅使用主域名" },
      ],
      default: "auto",
    },
    cdn_domains: {
      title: "图片资源站域名",
      type: "select",
      options: [
        { value: "as-rsa1-usla.baozicdn.com" },
        { value: "ascn-a3.bzcdn.net" },
        { value: "asgb-a3.bzcdn.net" },
        { value: "as.baozimh.com" },
        { value: "s1.baozicdn.com" },
        { value: "", text: "默认" },
      ],
      default: "",
    },
    image_quality: {
      title: "图片质量",
      type: "select",
      options: [
        {
          value: "/w640",
          text: "640p"
        },
        {
          value: "",
          text: "原图"
        }
      ],
      default: "/w640",
    },
    limited_notice: {
      title: "最新话需要原站操作时",
      type: "select",
      options: [
        { value: "ask", text: "提示原站入口" },
        { value: "silent", text: "不弹窗（批量下载时推荐）" },
      ],
      default: "ask",
    },
    original_reader: {
      title: "原站阅读",
      type: "callback",
      buttonText: "打开最近受限的一话",
      callback: () => {
        const match = String(this.loadData("lastLimitedChapter") || "").match(/^([a-z0-9_-]+)\/(\d+)_(\d+)$/i);
        if (!match) return UI.showMessage("暂无记录，请先在阅读器中打开需要阅读的一话。");
        const [, id, section, chapter] = match;
        this.showOriginalReader(id, section, chapter);
      },
    },
    open_site: {
      title: "原站网页验证",
      type: "callback",
      buttonText: "在浏览器打开",
      callback: () => UI.launchUrl("https://www.baozimh.com/"),
    },
  };

  // 动态生成完整域名
  get lang() {
    return this.loadSetting("language") || this.settings.language.default;
  }
  get domain() {
    const fallback = this.settings.domains.default;
    const selected = this.loadSetting("domains") || fallback;
    // 这两条简体线路会跳转到需要浏览器验证的原站。
    if (this.lang === "cn" && (selected === "baozimhcn.com" || selected === "bzmgcn.com")) {
      return fallback;
    }
    return selected;
  }
  get baseUrl() {
    return `https://${this.lang}.${this.domain}`;
  }

  appChapter(id, section, chapter) {
    return "https://appcn.baozimh.com/baozimhapp/comic/chapter/" + id + "/" + section + "_" + chapter + ".html";
  }

  showOriginalReader(id, section, chapter) {
    UI.showDialog("包子漫画 · 原站阅读",
      "本话暂未取得可读正文。如需互动广告，请按原站提示完成并在原站阅读。浏览器无法操作时，可使用官方客户端。通行状态不一定同步到 Venera，返回后可点“重试”。", [
        { text: "关闭", style: "text", callback: () => {} },
        { text: "官方客户端", style: "text", callback: () => UI.launchUrl("https://www.baozimhapp.com/") },
        { text: "原站章节", style: "filled", callback: () => UI.launchUrl(this.appChapter(id, section, chapter)) },
      ]);
  }

  /// 账号
  /// 设置为null禁用账号功能
  account = {
    /// 登录
    /// 返回任意值表示登录成功
    login: async (account, pwd) => {
      const origin = this.baseUrl;
      const domain = this.domain;
      let res = await Network.post(
        `${origin}/api/bui/signin`,
        {
          "content-type":
            "multipart/form-data; boundary=----WebKitFormBoundaryFUNUxpOwyUaDop8s",
        },
        '------WebKitFormBoundaryFUNUxpOwyUaDop8s\r\nContent-Disposition: form-data; name="username"\r\n\r\n' +
        account +
        '\r\n------WebKitFormBoundaryFUNUxpOwyUaDop8s\r\nContent-Disposition: form-data; name="password"\r\n\r\n' +
        pwd +
        "\r\n------WebKitFormBoundaryFUNUxpOwyUaDop8s--\r\n"
      );
      if (res.status !== 200) {
        throw "Invalid status code: " + res.status;
      }
      let json = JSON.parse(res.body);
      let token = json.data;
      Network.setCookies(origin, [
        new Cookie({
          name: "TSID",
          value: token,
          domain: domain,
        }),
      ]);
      return "ok";
    },

    // 退出登录时将会调用此函数
    logout: () => Network.deleteCookies(this.baseUrl),

    get registerWebsite() {
      return `${this.baseUrl}/user/signup`;
    },
  };

  // 只切换公开的浏览页面。账号、收藏以及有权限要求的操作仍使用原主域名。
  publicRetryAt = {};

  async publicPage(kind, pathFor, parse) {
    const primary = this.baseUrl;
    const auto = this.loadSetting("public_route") !== "manual";
    const traditional = ["https://tw.baozimhcn.com", "https://tw.bzmgcn.com"];
    const routes = auto ? [...new Set([primary, ...traditional])] : [primary];
    const key = origin => kind + ":" + origin;
    // 单个页面失败只影响该入口。两个入口都在冷却时，避免更多请求挤占同一慢站的连接。
    if (auto) {
      const now = Date.now();
      const ready = origin => {
        const failed = Object.keys(this.publicRetryAt).filter(k =>
          k.endsWith(":" + origin) && this.publicRetryAt[k] > now);
        return failed.length < 2 && !failed.includes(key(origin));
      };
      routes.sort((a, b) => Number(ready(b)) - Number(ready(a)));
    }
    const pending = new Map();
    let failure, deadline;
    while (routes.length || pending.size) {
      if (!deadline && routes.length) {
        const host = routes.shift();
        const path = typeof pathFor === "function" ? pathFor(host) : pathFor;
        const request = Promise.resolve().then(() => Network.get(host + path, {"User-Agent": this.userAgent}));
        pending.set(host, request.then(res => ({origin: host, res}), error => ({origin: host, error})));
        if (auto) {
          const wait = routes.length === 0 ? 10500 : host === primary ? 4500 : 7500;
          deadline = new Promise(resolve => setTimeout(() => resolve({origin: host, timeout: true}), wait));
        }
      }
      // 切换线路不能取消 Venera 已发出的请求。等待备用站时，仍接收先返回的有效页面。
      const tasks = [...pending.values()];
      if (deadline) tasks.push(deadline);
      const {origin, res, error: requestError, timeout} = await Promise.race(tasks);
      if (timeout) {
        if (pending.has(origin)) this.publicRetryAt[key(origin)] = Date.now() + 60000;
        failure = "包子漫画：" + kind + "连接超时";
        if (!routes.length) break;
        deadline = null;
        continue;
      }
      pending.delete(origin);
      try {
        if (requestError) throw requestError;
        const status = Number(res.status);
        if (status !== 200) {
          const error = new Error("HTTP " + status);
          if (status >= 400 && status < 500 && status !== 408) error.stop = true;
          throw error;
        }
        const body = String(res.body || "");
        if (/<title[^>]*>\s*(?:Just a moment|Attention Required)/i.test(body) ||
            /^\s*\{[^{}]*"error"\s*:\s*"challenge_required"/.test(body)) {
          const error = new Error("原站需要网页验证");
          error.stop = true;
          throw error;
        }
        let value;
        if (kind === "分类") {
          value = parse(JSON.parse(body));
        } else {
          if (!/<\/html\s*>/i.test(body)) throw new Error("网页传输不完整");
          const doc = new HtmlDocument(body);
          try { value = parse(doc); } finally { doc.dispose(); }
        }
        delete this.publicRetryAt[key(origin)];
        return value;
      } catch (error) {
        const message = error?.message || String(error);
        failure = "包子漫画：" + kind + "加载失败（" + origin + "，" + message + "）";
        if (error?.stop || /certificate|证书|證書|HTTP (?:401|403|429)/i.test(message)) break;
        if (auto) this.publicRetryAt[key(origin)] = Date.now() + 60000;
        if (!pending.size) deadline = null;
      }
    }
    throw new Error(failure + "，请稍后重试或检查主域名设置。");
  }

  parseComic(e) {
    const link = e.querySelector('a[href*="/comic/"]');
    const id = link?.attributes.href?.match(/\/comic\/([a-z0-9_-]+)(?:[/?#]|$)/i)?.[1];
    const title = e.querySelector("h3")?.text.trim() || link?.attributes.title;
    if (!id || !title) return null;
    const img = e.querySelector("a > amp-img, a > img");
    return {
      id, title,
      cover: img?.attributes.src || img?.attributes["data-src"] || "",
      tags: e.querySelectorAll("div.tabs > span").map(e => e.text.trim()),
      description: e.querySelector("small")?.text.trim() || "",
    };
  }


  parseJsonComic(e) {
    return {
      id: e.comic_id,
      title: e.name,
      subTitle: e.author,
      cover: `https://static-tw.baozimh.com/cover/${e.topic_img}?w=285&h=375&q=100`,
      tags: e.type_names,
    };
  }

  /// 探索页面
  /// 一个漫画源可以有多个探索页面
  explore = [
    {
      /// 标题
      /// 标题同时用作标识符, 不能重复
      title: "包子漫画",

      /// singlePageWithMultiPart 或者 multiPageComicList
      type: "singlePageWithMultiPart",

      load: async () => this.publicPage("首页", "/", document => {
        const result = {};
        for (const part of document.querySelectorAll(".index-recommend-items")) {
          const title = part.querySelector(".catalog-title")?.text.trim();
          if (!title) continue;
          const comics = part.querySelectorAll("div.comics-card").map(card => this.parseComic(card)).filter(Boolean);
          if (comics.length) result[title] = comics;
        }
        if (!Object.keys(result).length) throw new Error("未返回首页漫画列表");
        return result;
      }),
    },
  ];

  /// 分类页面
  /// 一个漫画源只能有一个分类页面, 也可以没有, 设置为null禁用分类页面
  category = {
    /// 标题, 同时为标识符, 不能与其他漫画源的分类页面重复
    title: "包子漫画",
    parts: [
      {
        name: "类型",

        // fixed 或者 random
        // random用于分类数量相当多时, 随机显示其中一部分
        type: "fixed",

        // 如果类型为random, 需要提供此字段, 表示同时显示的数量
        // randomNumber: 5,

        categories: [
          "全部",
          "恋爱",
          "纯爱",
          "古风",
          "异能",
          "悬疑",
          "剧情",
          "科幻",
          "奇幻",
          "玄幻",
          "穿越",
          "冒险",
          "推理",
          "武侠",
          "格斗",
          "战争",
          "热血",
          "搞笑",
          "大女主",
          "都市",
          "总裁",
          "后宫",
          "日常",
          "韩漫",
          "少年",
          "其它",
        ],

        // category或者search
        // 如果为category, 点击后将进入分类漫画页面, 使用下方的`categoryComics`加载漫画
        // 如果为search, 将进入搜索页面
        itemType: "category",

        // 若提供, 数量需要和`categories`一致, `categoryComics.load`方法将会收到此参数
        categoryParams: [
          "all",
          "lianai",
          "chunai",
          "gufeng",
          "yineng",
          "xuanyi",
          "juqing",
          "kehuan",
          "qihuan",
          "xuanhuan",
          "chuanyue",
          "mouxian",
          "tuili",
          "wuxia",
          "gedou",
          "zhanzheng",
          "rexie",
          "gaoxiao",
          "danuzhu",
          "dushi",
          "zongcai",
          "hougong",
          "richang",
          "hanman",
          "shaonian",
          "qita",
        ],
      },
    ],
    enableRankingPage: false,
  };

  /// 分类漫画页面, 即点击分类标签后进入的页面
  categoryComics = {
    load: async (category, param, options, page) => this.publicPage("分类", origin =>
      "/api/bzmhq/amp_comic_list?type=" + encodeURIComponent(param || "all") +
      "&region=" + encodeURIComponent(options[0] || "all") + "&state=" + encodeURIComponent(options[1] || "all") +
      "&filter=%2a&page=" + page + "&limit=36&language=" + this.lang + "&__amp_source_origin=" + origin,
      json => {
        if (!Array.isArray(json?.items)) throw new Error("分类数据异常");
        return {comics: json.items.map(e => this.parseJsonComic(e)), maxPage: json.next ? null : page};
      }),
    // 提供选项
    optionList: [
      {
        options: ["all-全部", "cn-国漫", "jp-日本", "kr-韩国", "en-欧美"],
      },
      {
        options: ["all-全部", "serial-连载中", "pub-已完结"],
      },
    ],
  };

  /// 搜索
  search = {
    load: async (keyword, options, page) => {
      const term = String(keyword || "").trim();
      if (!term) return {comics: [], maxPage: 1};
      return this.publicPage("搜索", "/search?q=" + encodeURIComponent(term), document => {
        const cards = document.querySelectorAll("div.comics-card");
        const comics = cards.map(e => this.parseComic(e)).filter(Boolean);
        if (!comics.length && (cards.length || !/搜索|檢索|搜尋|检索/.test(document.querySelector("title")?.text || ""))) {
          throw new Error("未返回搜索结果页面");
        }
        return {comics, maxPage: 1};
      });
    },

    // 提供选项
    optionList: [],
  };

  /// 收藏
  favorites = {
    /// 是否为多收藏夹
    multiFolder: false,
    /// 添加或者删除收藏
    addOrDelFavorite: async (comicId, folderId, isAdding) => {
      if (!isAdding) {
        let res = await Network.post(
          `${this.baseUrl}/user/operation_v2?op=del_bookmark&comic_id=${comicId}`
        );
        if (!res.status || res.status >= 400) {
          throw "Invalid status code: " + res.status;
        }
        return "ok";
      } else {
        let res = await Network.post(
          `${this.baseUrl}/user/operation_v2?op=set_bookmark&comic_id=${comicId}&chapter_slot=0`
        );
        if (!res.status || res.status >= 400) {
          throw "Invalid status code: " + res.status;
        }
        return "ok";
      }
    },
    // 加载收藏夹, 仅当multiFolder为true时有效
    // 当comicId不为null时, 需要同时返回包含该漫画的收藏夹
    loadFolders: null,
    /// 加载漫画
    loadComics: async (page, folder) => {
      let res = await Network.get(`${this.baseUrl}/user/my_bookshelf`);
      if (res.status !== 200) {
        throw "Invalid status code: " + res.status;
      }
      let document = new HtmlDocument(res.body);
      function parseComic(e) {
        let title = e.querySelector("h4 > a").text.trim();
        let url = e.querySelector("h4 > a").attributes["href"];
        let id = url.split("/").pop();
        let author = e
          .querySelector("div.info > ul")
          .children[1].text.split("：")[1]
          .trim();
        let description = e
          .querySelector("div.info > ul")
          .children[4].children[0].text.trim();

        return {
          id: id,
          title: title,
          subTitle: author,
          description: description,
          cover: e.querySelector("amp-img").attributes["src"],
        };
      }
      let comics = document
        .querySelectorAll("div.bookshelf-items")
        .map((e) => parseComic(e));
      return {
        comics: comics,
        maxPage: 1,
      };
    },
  };

  parseDetails(document, id) {
    const title = document.querySelector("h1.comics-detail__title")?.text.trim();
    if (!title) throw new Error("未返回漫画详情");
    const cover = document.querySelector("div.l-content > div > div > amp-img")?.attributes.src || "";
    const author = document.querySelector(".comics-detail__author")?.text.trim();
    const tags = document.querySelectorAll("div.tag-list > span").map(e => e.text.trim()).filter(Boolean);
    const description = document.querySelector("p.comics-detail__desc")?.text.trim() || "";

    // 使用原站目录链接的槽位。第 0 分卷沿用数字 ID，保留旧版阅读进度。
    let links = document.querySelectorAll("#chapter-items .comics-chapters > a, #chapters_other_list .comics-chapters > a");
    if (!links.length) links = Array.from(document.querySelectorAll("div.comics-chapters > a")).reverse();
    const chapters = new Map();
    let latest = "";
    for (const link of links) {
      const href = link.attributes.href || "";
      const comic = href.match(/[?&]comic_id=([^&#]+)/)?.[1];
      const section = href.match(/[?&]section_slot=(\d+)(?=&|$)/)?.[1] || "0";
      const chapter = href.match(/[?&]chapter_slot=(\d+)(?=&|$)/)?.[1];
      const name = link.querySelector("div > span")?.text.trim() || link.text.trim();
      if (!name || chapter == null || (comic && comic !== id)) continue;
      const key = section === "0" ? chapter : section + "_" + chapter;
      chapters.set(key, name);
      latest = name;
    }
    if (!chapters.size) throw new Error("未返回可识别的章节目录");
    const date = document.querySelector("div.supporting-text > div > span > em")?.text.trim().replace(/[()]/g, "");
    const recommend = [];
    for (const item of document.querySelectorAll("div.recommend--item")) {
      if (!item.querySelector("div.tag-comic")) continue;
      const otherId = item.querySelector("a")?.attributes.href?.match(/\/comic\/([a-z0-9_-]+)/i)?.[1];
      const name = item.querySelector("span")?.text.trim();
      if (otherId && name) recommend.push({id: otherId, title: name, cover: item.querySelector("amp-img")?.attributes.src || ""});
    }
    return new ComicDetails({
      title, cover, description, tags: {作者: author ? [author] : [], 标签: tags},
      chapters, recommend, updateTime: (date || latest).replace(/年|月/g, "-").replace(/日/g, ""),
    });
  }


  comic = {
    loadInfo: async id => {
      if (!/^[a-z0-9_-]+$/i.test(String(id))) throw new Error("包子：作品标识无效。");
      return this.publicPage("详情", "/comic/" + id, doc => this.parseDetails(doc, String(id)));
    },
    loadEp: async (comicId, epId) => {
      const match = String(epId).match(/^(?:(\d+)[_:/-])?(\d+)$/);
      if (!match || !/^[a-z0-9_-]+$/i.test(String(comicId))) throw new Error("包子：章节标识无效，请刷新目录。");
      const section = Number(match[1] || 0), chapter = Number(match[2]);
      const app = this.appChapter(comicId, section, chapter);
      const load = async url => {
        const r = await Network.get(url, { "User-Agent": this.userAgent, Referer: this.baseUrl + "/", "cache-time": "no" });
        if (r.status !== 200) throw new Error("包子：阅读页请求失败（HTTP " + r.status + "）。");
        return String(r.body || "");
      };
      const formatImage = url => {
        const parts = url.match(/^(https:\/\/)([^/]+)(\/.*)$/i);
        if (!parts) throw new Error("包子：图片地址异常。");
        // Signed or parameterized URLs must be sent as supplied by the reader.
        if (/[?#]/.test(url)) return url;
        const path = parts[3].replace(/^\/w\d+(?=\/)/, "");
        const rotatingCdn = /^s[12]\.(?:baozicdn\.com|bzcdn\.net)$/i.test(parts[2]);
        // These aliases can redirect to an unreachable node. Use the site's
        // existing direct image CDN for their unsigned comic image paths.
        const defaultDomain = rotatingCdn && path.startsWith("/scomic/") ? "as.baozimh.com" : parts[2];
        const domain = this.loadSetting("cdn_domains") || defaultDomain;
        const setting = this.loadSetting("image_quality");
        const quality = setting == null ? this.settings.image_quality.default : setting;
        return parts[1] + domain + quality + path;
      };
      const parse = (url, body, checkPublicPage = false) => baoziStandardReadPages(
        url, { comic: comicId, section, chapter, checkPublicPage }, load, formatImage, body);
      const key = comicId + "/" + section + "_" + chapter;
      let first, limited, failure;
      try { first = await load(app); }
      catch (error) {
        failure = error;
        if (!/HTTP [1-4]\d\d/.test(String(error))) {
          try { first = await load(app); } catch (retryError) { failure = retryError; }
        }
      }
      if (first !== undefined) {
        try { return await parse(app, first); }
        catch (error) {
          if (!error?.baoziLimited) throw error;
          limited = error;
        }
      }
      // 从公开目录入口重新请求整话，不拼接通行提示中的隐藏内容。
      const hosts = limited ? [this.baseUrl] : [...new Set([this.baseUrl, "https://" + this.lang + ".webmota.com"])];
      for (const host of hosts) {
        const url = host + "/user/page_direct?comic_id=" + encodeURIComponent(comicId) +
          "&section_slot=" + section + "&chapter_slot=" + chapter;
        let body;
        try { body = await load(url); }
        catch (error) { failure = error; continue; }
        try { return await parse(url, body, !!limited); }
        catch (error) {
          if (error?.baoziLimited) limited = limited || error;
          else if (!limited) throw error;
          break;
        }
      }
      if (!limited) throw failure || new Error("包子：没有可用阅读入口。");
      this.saveData("lastLimitedChapter", key);
      // loadEp 也可能来自下载队列。弹窗不阻塞请求，不自动打开外部程序。
      const now = Date.now();
      if (this.loadSetting("limited_notice") !== "silent" && now >= (this.nextNotice || 0)) {
        this.nextNotice = now + 60000;
        try { this.showOriginalReader(comicId, section, chapter); } catch (_) {}
      }
      throw limited.message;
    },
    onImageLoad: url => ({ url, headers: { "User-Agent": this.userAgent, Referer: this.baseUrl + "/", Accept: "image/avif,image/webp,image/*,*/*;q=0.8" } }),
  };
}

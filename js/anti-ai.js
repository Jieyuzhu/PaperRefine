/**
 * anti-ai.js - 降AI率算法模块
 * 通过打破 AI 生成文本的规律性特征来降低 AI 检测率
 */

const AntiAIRewriter = (() => {

  // AI 高频词汇替换（中文）
  const aiWordsCN = {
    '至关重要': ['很关键', '非常重要', '极为关键', '不可忽视'],
    '不可或缺': ['必不可少', '不能少的', '缺一不可', '必须要有的'],
    '与此同时': ['同时', '这时候', '另外', '除此之外'],
    '值得注意的是': ['要说的是', '有意思的是', '这里要提一下', '另外一点'],
    '总而言之': ['总的来说', '说到底', '归根到底', '最后总结一下'],
    '综上所述': ['从上面分析来看', '根据以上讨论', '总结一下前面的内容'],
    '深入探讨': ['仔细聊聊', '好好分析下', '详细看看'],
    '具有重要意义': ['意义重大', '很有价值', '相当重要', '影响深远'],
    '发挥着重要作用': ['很重要', '作用很大', '影响不小', '有着关键作用'],
    '然而': ['但是', '不过', '可实际上', '话说回来'],
    '此外': ['另外', '还有就是', '除了这个', '补充一点'],
    '因此': ['所以说', '这样一来', '也就是说', '正因如此'],
    '显而易见': ['很明显', '一看就知道', '不难发现', '大家都能看到'],
    '毋庸置疑': ['毫无疑问', '这是肯定的', '没什么好说的', '这是显然的'],
    '不言而喻': ['不用多说', '大家都知道', '这很好理解', '自然不必多说'],
    '举足轻重': ['很重要', '分量很重', '影响很大', '不可小觑'],
    '深远影响': ['很大的影响', '长远的作用', '重要影响'],
    '息息相关': ['密切相关', '有很大关系', '联系紧密', '分不开'],
    '日益': ['越来越', '逐渐', '慢慢', '一天比一天'],
    '势必': ['肯定会', '一定会', '必然', '难免'],
    '亟需': ['急需', '迫切需要', '很需要', '赶紧得'],
  };

  // AI 高频词汇替换（英文）
  const aiWordsEN = {
    'delve': ['explore', 'look into', 'dig into', 'examine'],
    'crucial': ['key', 'really important', 'essential', 'central'],
    'tapestry': ['mix', 'blend', 'combination', 'collection'],
    'multifaceted': ['complex', 'varied', 'diverse', 'wide-ranging'],
    'landscape': ['field', 'area', 'scene', 'domain'],
    'paradigm': ['model', 'approach', 'framework', 'way of thinking'],
    'leverage': ['use', 'take advantage of', 'make use of', 'draw on'],
    'robust': ['strong', 'solid', 'reliable', 'well-built'],
    'foster': ['encourage', 'support', 'promote', 'help develop'],
    'nuanced': ['subtle', 'detailed', 'complex', 'fine-grained'],
    'comprehensive': ['thorough', 'complete', 'full', 'in-depth'],
    'pivotal': ['key', 'central', 'critical', 'deciding'],
    'intricate': ['complex', 'detailed', 'complicated', 'elaborate'],
    'underpinning': ['basis', 'foundation', 'core', 'root'],
    'realm': ['area', 'field', 'domain', 'sphere'],
    'moreover': ['also', 'on top of that', 'plus', 'and'],
    'furthermore': ['also', 'besides', 'and', 'what\'s more'],
    'consequently': ['so', 'as a result', 'because of this', 'that\'s why'],
    'nevertheless': ['still', 'even so', 'but', 'that said'],
    'utilize': ['use', 'work with', 'apply', 'put to use'],
    'facilitate': ['help', 'make easier', 'enable', 'support'],
    'enhance': ['improve', 'boost', 'strengthen', 'build on'],
    'subsequently': ['then', 'after that', 'later', 'next'],
    'demonstrate': ['show', 'prove', 'make clear', 'display'],
    'encompasses': ['includes', 'covers', 'takes in', 'involves'],
    'inherently': ['naturally', 'by nature', 'at its core', 'basically'],
    'noteworthy': ['worth mentioning', 'interesting', 'notable', 'significant'],
  };

  // 中文口语化/个人化表达
  const personalMarkersCN = [
    '笔者认为', '据笔者了解', '在笔者看来', '笔者注意到',
    '通过笔者的研究发现', '笔者在实践中观察到', '就笔者的经验而言',
    '从笔者的角度来看', '经笔者分析', '笔者倾向于认为'
  ];

  // 英文个人化表达
  const personalMarkersEN = [
    'In my view,', 'From my perspective,', 'Based on my analysis,',
    'I would argue that', 'In my assessment,', 'As I see it,',
    'My observation is that', 'I believe', 'From what I have found,',
    'It seems to me that'
  ];

  /**
   * 替换 AI 高频词汇
   */
  function replaceAIWords(text, lang, intensity) {
    let result = text;
    const dict = lang === 'zh' ? aiWordsCN : aiWordsEN;
    const probability = intensity === 1 ? 0.4 : intensity === 2 ? 0.65 : 0.85;

    const keys = Object.keys(dict).sort((a, b) => b.length - a.length);
    for (const word of keys) {
      if (lang === 'en') {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        if (regex.test(result) && Math.random() < probability) {
          regex.lastIndex = 0;
          const syns = dict[word];
          const rep = syns[Math.floor(Math.random() * syns.length)];
          result = result.replace(regex, (m) => {
            return m[0] === m[0].toUpperCase() ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
          });
        }
      } else {
        if (result.includes(word) && Math.random() < probability) {
          const syns = dict[word];
          const rep = syns[Math.floor(Math.random() * syns.length)];
          result = result.replace(word, rep);
        }
      }
    }
    return result;
  }

  /**
   * 打破句式规律性 —— 随机化句子长度
   */
  function breakPatterns(text, lang, intensity) {
    if (intensity < 2) return text;
    const splitter = lang === 'zh' ? /(?<=[。！？])/g : /(?<=[.!?])\s+/;
    const sentences = text.split(splitter).filter(s => s.trim());
    const result = [];

    for (let i = 0; i < sentences.length; i++) {
      let s = sentences[i].trim();
      if (!s) continue;

      // Occasionally merge two short sentences
      if (i + 1 < sentences.length) {
        const next = sentences[i + 1]?.trim();
        if (s.length < 25 && next && next.length < 25 && Math.random() < 0.25) {
          if (lang === 'zh') {
            s = s.replace(/[。]$/, '，') + next;
          } else {
            s = s.replace(/\.$/, ',') + ' ' + next.charAt(0).toLowerCase() + next.slice(1);
          }
          i++;
        }
      }

      // Randomly add sentence-initial variation
      if (Math.random() < 0.1 && intensity >= 3) {
        if (lang === 'zh') {
          const prefixes = ['事实上，', '实际上，', '客观来说，', '从实际出发，'];
          s = prefixes[Math.floor(Math.random() * prefixes.length)] + s;
        } else {
          const prefixes = ['In fact, ', 'Actually, ', 'Interestingly, ', 'To be specific, '];
          s = prefixes[Math.floor(Math.random() * prefixes.length)] +
              s.charAt(0).toLowerCase() + s.slice(1);
        }
      }

      result.push(s);
    }
    return lang === 'zh' ? result.join('') : result.join(' ');
  }

  /**
   * 添加个人化标记
   */
  function addPersonalMarkers(text, lang, intensity) {
    if (intensity < 2) return text;
    const splitter = lang === 'zh' ? /(?<=[。！？])/g : /(?<=[.!?])\s+/;
    const sentences = text.split(splitter).filter(s => s.trim());
    const markers = lang === 'zh' ? personalMarkersCN : personalMarkersEN;

    // Insert personal markers at strategic positions
    const insertCount = Math.max(1, Math.floor(sentences.length * 0.08 * intensity));
    const positions = new Set();
    while (positions.size < Math.min(insertCount, sentences.length)) {
      const pos = Math.floor(Math.random() * sentences.length);
      if (pos > 0) positions.add(pos); // Don't insert at the very beginning
    }

    const result = sentences.map((s, i) => {
      if (positions.has(i) && s.trim()) {
        const marker = markers[Math.floor(Math.random() * markers.length)];
        if (lang === 'zh') {
          return marker + '，' + s.trim();
        } else {
          return marker + ' ' + s.trim().charAt(0).toLowerCase() + s.trim().slice(1);
        }
      }
      return s;
    });

    return lang === 'zh' ? result.join('') : result.join(' ');
  }

  /**
   * 自动检测语言
   */
  function detectLanguage(text) {
    const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
    const totalChars = text.replace(/\s/g, '').length;
    return chineseChars / totalChars > 0.3 ? 'zh' : 'en';
  }

  /**
   * 主入口：降AI率
   */
  function rewrite(text, intensity = 2) {
    if (!text || !text.trim()) return '';
    const lang = detectLanguage(text);
    let result = text;
    result = replaceAIWords(result, lang, intensity);
    result = breakPatterns(result, lang, intensity);
    result = addPersonalMarkers(result, lang, intensity);
    return result;
  }

  return { rewrite, detectLanguage };
})();

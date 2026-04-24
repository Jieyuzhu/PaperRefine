/**
 * chinese.js - 中文论文降重算法模块
 * 提供同义词替换、句式变换、语序调整等功能
 */

const ChineseRewriter = (() => {
  // 学术同义词词典
  const synonymDict = {
    '研究': ['探究', '探讨', '分析', '考察', '剖析', '调研'],
    '表明': ['显示', '说明', '证明', '揭示', '呈现', '表示'],
    '重要': ['关键', '核心', '至关重要', '不可或缺', '举足轻重'],
    '影响': ['作用', '效应', '冲击', '波及', '牵动'],
    '提高': ['提升', '增强', '促进', '改善', '优化', '强化'],
    '降低': ['减少', '削弱', '缩减', '下降', '减小'],
    '分析': ['解析', '剖析', '研判', '审视', '探析'],
    '方法': ['途径', '方式', '手段', '措施', '策略', '路径'],
    '问题': ['议题', '课题', '难题', '困境', '挑战'],
    '发展': ['演进', '推进', '拓展', '进步', '变革'],
    '建立': ['构建', '搭建', '创建', '设立', '打造'],
    '实现': ['达成', '完成', '落实', '达到', '做到'],
    '认为': ['指出', '主张', '提出', '强调', '论述'],
    '目前': ['当前', '现阶段', '如今', '当下', '现今'],
    '因此': ['由此', '所以', '故而', '从而', '据此'],
    '但是': ['然而', '不过', '可是', '但', '尽管如此'],
    '同时': ['与此同时', '此外', '另外', '并且', '兼之'],
    '通过': ['借助', '经由', '利用', '凭借', '依靠'],
    '进行': ['开展', '实施', '推行', '执行', '施行'],
    '结果': ['成果', '结论', '发现', '产出', '成效'],
    '基于': ['依据', '根据', '立足于', '以...为基础'],
    '具有': ['拥有', '兼具', '带有', '含有', '存在'],
    '导致': ['引发', '造成', '促使', '致使', '引起'],
    '显著': ['明显', '突出', '卓著', '显而易见', '可观'],
    '有效': ['有力', '切实', '行之有效', '富有成效'],
    '利用': ['运用', '采用', '使用', '应用', '借助'],
    '探讨': ['讨论', '商讨', '研讨', '论述', '辨析'],
    '需要': ['有必要', '亟需', '需', '须', '有待'],
    '加强': ['强化', '增进', '深化', '巩固', '夯实'],
    '关注': ['重视', '聚焦', '留意', '着眼于', '瞩目'],
    '特点': ['特征', '特性', '属性', '要素', '亮点'],
    '推动': ['促进', '带动', '驱动', '助推', '催化'],
    '体现': ['反映', '展现', '呈现', '彰显', '折射'],
    '解决': ['化解', '应对', '处理', '攻克', '破解'],
    '相关': ['有关', '关联', '对应', '涉及的'],
    '大量': ['众多', '诸多', '丰富', '海量', '广泛'],
    '不同': ['差异', '各异', '迥异', '有别', '区别'],
    '主要': ['首要', '核心', '关键', '重点', '突出'],
    '根据': ['依据', '按照', '遵循', '基于', '参照'],
    '存在': ['出现', '产生', '面临', '涌现', '浮现'],
    '使用': ['采用', '运用', '借助', '应用', '动用'],
    '可以': ['能够', '可', '得以', '有能力'],
    '已经': ['业已', '早已', '已然', '目前已'],
    '对于': ['关于', '针对', '就...而言', '涉及'],
    '然而': ['但是', '不过', '可是', '尽管如此', '然'],
    '虽然': ['尽管', '固然', '即便', '纵然', '即使'],
    '越来越': ['日益', '愈发', '逐渐', '不断', '日趋'],
    '充分': ['全面', '深入', '切实', '透彻', '广泛'],
    '以及': ['以及', '和', '与', '同', '暨'],
    '不断': ['持续', '日益', '逐步', '渐进', '稳步'],
    '过程': ['进程', '历程', '环节', '阶段', '流程'],
    '意义': ['价值', '作用', '内涵', '重要性'],
    '条件': ['前提', '要素', '基础', '保障', '环境'],
    '观点': ['见解', '看法', '论点', '立场', '视角'],
    '领域': ['范畴', '方面', '层面', '维度', '领域'],
    '水平': ['程度', '层次', '标准', '素质', '能力'],
    '功能': ['作用', '效用', '职能', '能力', '效能'],
    '结构': ['体系', '架构', '框架', '格局', '组织'],
    '因素': ['要素', '原因', '条件', '变量', '成因'],
    '情况': ['状况', '态势', '局面', '现状', '形势'],
    '内容': ['要素', '成分', '项目', '部分', '要点'],
    '环境': ['背景', '氛围', '条件', '生态', '语境'],
    '特别': ['尤其', '格外', '特殊', '尤为', '特别是'],
    '保持': ['维持', '保有', '延续', '持续', '留存'],
    '增加': ['增长', '提升', '扩大', '攀升', '上升'],
    '减少': ['降低', '缩减', '削减', '下降', '缩小'],
    '适应': ['适合', '匹配', '契合', '顺应', '吻合'],
    '引起': ['引发', '导致', '造成', '产生', '招致'],
    '包括': ['涵盖', '囊括', '涉及', '含有', '覆盖'],
    '作为': ['身为', '作为', '充当', '担任', '扮演'],
    '采取': ['采用', '实施', '推行', '施行', '推出'],
    '产生': ['形成', '催生', '孕育', '衍生', '引发'],
    '促进': ['推动', '助力', '推进', '带动', '催化'],
    '反映': ['体现', '折射', '展现', '呈现', '揭示'],
    '提供': ['给予', '供给', '输出', '贡献', '呈现'],
    '获得': ['取得', '赢得', '收获', '获取', '斩获'],
    '满足': ['达成', '符合', '迎合', '契合', '适应'],
    '缺乏': ['匮乏', '不足', '欠缺', '短缺', '稀缺'],
    '形成': ['构成', '造就', '塑造', '铸就', '凝聚'],
  };

  // 学术句式模板替换
  const phrasePatterns = [
    { pattern: /在(.+?)方面/g, replacements: ['就$1而言', '从$1角度来看', '在$1层面上'] },
    { pattern: /对(.+?)进行了(.+)/g, replacements: ['就$1展开了$2', '围绕$1开展了$2', '针对$1实施了$2'] },
    { pattern: /随着(.+?)的发展/g, replacements: ['伴随$1的演进', '在$1不断推进的背景下', '在$1持续发展的过程中'] },
    { pattern: /具有(.+?)的特点/g, replacements: ['呈现出$1的特征', '展现了$1的属性', '表现为$1的特性'] },
    { pattern: /起到了(.+?)的作用/g, replacements: ['发挥了$1的效用', '扮演了$1的角色', '承担了$1的功能'] },
    { pattern: /由于(.+?)的原因/g, replacements: ['鉴于$1的缘故', '受$1因素的影响', '源于$1方面的原因'] },
    { pattern: /为了(.+?)目的/g, replacements: ['旨在$1', '以$1为目标', '着眼于$1'] },
    { pattern: /不仅(.+?)而且(.+)/g, replacements: ['既$1又$2', '一方面$1，另一方面$2', '$1的同时，也$2'] },
    { pattern: /首先(.+?)其次(.+)/g, replacements: ['第一，$1第二，$2', '一方面$1另一方面$2', '其一$1其二$2'] },
    { pattern: /与此同时/g, replacements: ['在此期间', '在这一过程中', '伴随着这一进程'] },
    { pattern: /值得注意的是/g, replacements: ['需要指出的是', '不容忽视的是', '引人关注的是'] },
    { pattern: /综上所述/g, replacements: ['总而言之', '概括来说', '归纳以上分析', '汇总上述讨论'] },
    { pattern: /从(.+?)来看/g, replacements: ['就$1而言', '以$1为视角', '站在$1的角度'] },
    { pattern: /在一定程度上/g, replacements: ['从某种意义上说', '在某种层面上', '一定范围内'] },
    { pattern: /取得了(.+?)的成效/g, replacements: ['收获了$1的成果', '实现了$1的突破', '达到了$1的效果'] },
  ];

  /**
   * 同义词替换
   */
  function synonymReplace(text, intensity) {
    let result = text;
    const probability = intensity === 1 ? 0.3 : intensity === 2 ? 0.55 : 0.8;
    const keys = Object.keys(synonymDict).sort((a, b) => b.length - a.length);

    for (const word of keys) {
      if (result.includes(word) && Math.random() < probability) {
        const syns = synonymDict[word];
        const replacement = syns[Math.floor(Math.random() * syns.length)];
        // Replace only one occurrence at a time for natural result
        result = result.replace(word, replacement);
      }
    }
    return result;
  }

  /**
   * 句式模板替换
   */
  function phraseRewrite(text, intensity) {
    let result = text;
    const probability = intensity === 1 ? 0.3 : intensity === 2 ? 0.5 : 0.75;

    for (const { pattern, replacements } of phrasePatterns) {
      if (pattern.test(result) && Math.random() < probability) {
        const rep = replacements[Math.floor(Math.random() * replacements.length)];
        pattern.lastIndex = 0;
        result = result.replace(pattern, rep);
      }
    }
    return result;
  }

  /**
   * 句子拆分和合并
   */
  function sentenceRestructure(text, intensity) {
    if (intensity < 2) return text;
    const sentences = text.split(/(?<=[。！？；])/);
    const result = [];

    for (let i = 0; i < sentences.length; i++) {
      const s = sentences[i].trim();
      if (!s) continue;

      // Randomly merge short sentences
      if (s.length < 20 && i + 1 < sentences.length && sentences[i + 1].trim().length < 20 && Math.random() < 0.3) {
        const merged = s.replace(/[。]/g, '，') + sentences[i + 1].trim();
        result.push(merged);
        i++;
      }
      // Randomly split long sentences
      else if (s.length > 40 && Math.random() < 0.3) {
        const commaIdx = s.indexOf('，', Math.floor(s.length * 0.3));
        if (commaIdx > 0) {
          result.push(s.substring(0, commaIdx) + '。');
          result.push(s.substring(commaIdx + 1));
        } else {
          result.push(s);
        }
      } else {
        result.push(s);
      }
    }
    return result.join('');
  }

  /**
   * 主入口：中文降重
   */
  function rewrite(text, intensity = 2) {
    if (!text || !text.trim()) return '';
    let result = text;
    result = phraseRewrite(result, intensity);
    result = synonymReplace(result, intensity);
    result = sentenceRestructure(result, intensity);
    return result;
  }

  return { rewrite };
})();

/**
 * english.js - 英文论文降重算法模块
 * 提供同义词替换、句式变换、学术表达改写
 */

const EnglishRewriter = (() => {
  const synonymDict = {
    'important': ['significant', 'crucial', 'essential', 'vital', 'pivotal', 'critical'],
    'show': ['demonstrate', 'indicate', 'illustrate', 'reveal', 'exhibit'],
    'study': ['investigation', 'research', 'examination', 'analysis', 'inquiry'],
    'use': ['utilize', 'employ', 'adopt', 'apply', 'leverage'],
    'result': ['outcome', 'finding', 'consequence', 'effect', 'implication'],
    'method': ['approach', 'technique', 'strategy', 'methodology', 'procedure'],
    'increase': ['enhance', 'elevate', 'augment', 'boost', 'amplify'],
    'decrease': ['reduce', 'diminish', 'decline', 'lower', 'lessen'],
    'problem': ['issue', 'challenge', 'concern', 'difficulty', 'obstacle'],
    'develop': ['formulate', 'devise', 'establish', 'construct', 'create'],
    'however': ['nevertheless', 'nonetheless', 'yet', 'on the other hand', 'conversely'],
    'therefore': ['consequently', 'thus', 'hence', 'as a result', 'accordingly'],
    'although': ['even though', 'despite the fact that', 'while', 'notwithstanding'],
    'because': ['since', 'as', 'given that', 'owing to the fact that', 'due to the fact that'],
    'also': ['additionally', 'furthermore', 'moreover', 'in addition', 'besides'],
    'help': ['assist', 'facilitate', 'aid', 'support', 'contribute to'],
    'change': ['modify', 'alter', 'adjust', 'transform', 'revise'],
    'provide': ['offer', 'supply', 'furnish', 'deliver', 'present'],
    'obtain': ['acquire', 'gain', 'secure', 'attain', 'procure'],
    'consider': ['examine', 'evaluate', 'assess', 'contemplate', 'review'],
    'suggest': ['propose', 'recommend', 'advocate', 'posit', 'put forward'],
    'indicate': ['suggest', 'imply', 'demonstrate', 'point to', 'signal'],
    'significant': ['substantial', 'considerable', 'notable', 'meaningful', 'remarkable'],
    'different': ['distinct', 'diverse', 'varied', 'disparate', 'dissimilar'],
    'various': ['diverse', 'multiple', 'numerous', 'several', 'assorted'],
    'appropriate': ['suitable', 'fitting', 'proper', 'relevant', 'apt'],
    'specific': ['particular', 'precise', 'explicit', 'definite', 'exact'],
    'focus': ['concentrate', 'center', 'emphasize', 'highlight', 'target'],
    'determine': ['ascertain', 'establish', 'identify', 'discover', 'discern'],
    'effect': ['impact', 'influence', 'consequence', 'outcome', 'ramification'],
    'affect': ['influence', 'impact', 'alter', 'shape', 'modify'],
    'achieve': ['accomplish', 'attain', 'realize', 'fulfill', 'reach'],
    'maintain': ['sustain', 'preserve', 'uphold', 'retain', 'keep'],
    'require': ['necessitate', 'demand', 'call for', 'entail', 'warrant'],
    'involve': ['entail', 'encompass', 'include', 'comprise', 'incorporate'],
    'clearly': ['evidently', 'apparently', 'obviously', 'distinctly', 'manifestly'],
    'often': ['frequently', 'regularly', 'commonly', 'routinely', 'typically'],
    'large': ['substantial', 'considerable', 'extensive', 'sizable', 'immense'],
    'small': ['minor', 'slight', 'minimal', 'modest', 'marginal'],
    'improve': ['enhance', 'refine', 'advance', 'optimize', 'ameliorate'],
    'ensure': ['guarantee', 'verify', 'confirm', 'ascertain', 'safeguard'],
    'discuss': ['examine', 'explore', 'address', 'elaborate on', 'analyze'],
    'describe': ['depict', 'outline', 'characterize', 'portray', 'delineate'],
    'begin': ['commence', 'initiate', 'start', 'embark on', 'launch'],
    'end': ['conclude', 'terminate', 'finish', 'complete', 'finalize'],
    'create': ['generate', 'produce', 'construct', 'establish', 'formulate'],
    'need': ['require', 'necessitate', 'demand', 'call for'],
    'find': ['discover', 'identify', 'detect', 'observe', 'uncover'],
    'make': ['construct', 'produce', 'generate', 'establish', 'form'],
    'give': ['provide', 'offer', 'present', 'deliver', 'grant'],
    'take': ['adopt', 'undertake', 'assume', 'embrace', 'pursue'],
    'many': ['numerous', 'multiple', 'a considerable number of', 'several', 'a range of'],
    'very': ['highly', 'extremely', 'remarkably', 'exceptionally', 'notably'],
    'good': ['favorable', 'beneficial', 'advantageous', 'promising', 'positive'],
    'bad': ['adverse', 'detrimental', 'unfavorable', 'negative', 'harmful'],
    'big': ['substantial', 'considerable', 'extensive', 'significant', 'major'],
    'mainly': ['primarily', 'predominantly', 'principally', 'chiefly', 'largely'],
    'basically': ['fundamentally', 'essentially', 'in essence', 'at its core'],
    'especially': ['particularly', 'notably', 'specifically', 'in particular'],
  };

  const phrasePatterns = [
    { pattern: /it is important to note that/gi, replacements: ['notably', 'it should be highlighted that', 'it is worth noting that', 'importantly'] },
    { pattern: /in conclusion/gi, replacements: ['to summarize', 'in summary', 'to conclude', 'overall'] },
    { pattern: /on the other hand/gi, replacements: ['conversely', 'in contrast', 'alternatively', 'by comparison'] },
    { pattern: /in order to/gi, replacements: ['to', 'so as to', 'with the aim of', 'for the purpose of'] },
    { pattern: /a large number of/gi, replacements: ['numerous', 'a multitude of', 'a considerable number of', 'an abundance of'] },
    { pattern: /as a result/gi, replacements: ['consequently', 'therefore', 'thus', 'as a consequence'] },
    { pattern: /in addition/gi, replacements: ['furthermore', 'moreover', 'additionally', 'besides'] },
    { pattern: /for example/gi, replacements: ['for instance', 'as an illustration', 'to illustrate', 'such as'] },
    { pattern: /it can be seen that/gi, replacements: ['evidently', 'it is apparent that', 'clearly', 'it is observable that'] },
    { pattern: /due to the fact that/gi, replacements: ['because', 'since', 'given that', 'owing to'] },
    { pattern: /in terms of/gi, replacements: ['regarding', 'with respect to', 'concerning', 'as for'] },
    { pattern: /according to/gi, replacements: ['as stated by', 'based on', 'as reported by', 'as noted by'] },
    { pattern: /has been shown to/gi, replacements: ['was demonstrated to', 'has been proven to', 'has been found to'] },
    { pattern: /plays an important role/gi, replacements: ['serves a crucial function', 'is of great significance', 'holds considerable importance'] },
    { pattern: /it should be noted that/gi, replacements: ['notably', 'importantly', 'it is noteworthy that', 'one should recognize that'] },
    { pattern: /the fact that/gi, replacements: ['the observation that', 'the notion that', 'the finding that'] },
    { pattern: /at the same time/gi, replacements: ['simultaneously', 'concurrently', 'meanwhile', 'in parallel'] },
    { pattern: /based on/gi, replacements: ['grounded in', 'drawing from', 'building upon', 'rooted in'] },
    { pattern: /with regard to/gi, replacements: ['concerning', 'regarding', 'pertaining to', 'in relation to'] },
    { pattern: /on the basis of/gi, replacements: ['based on', 'grounded in', 'founded upon', 'relying on'] },
  ];

  function synonymReplace(text, intensity) {
    let result = text;
    const probability = intensity === 1 ? 0.3 : intensity === 2 ? 0.5 : 0.75;
    const keys = Object.keys(synonymDict).sort((a, b) => b.length - a.length);

    for (const word of keys) {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      if (regex.test(result) && Math.random() < probability) {
        regex.lastIndex = 0;
        const syns = synonymDict[word];
        const replacement = syns[Math.floor(Math.random() * syns.length)];
        // Preserve case
        result = result.replace(regex, (match) => {
          if (match[0] === match[0].toUpperCase()) {
            return replacement.charAt(0).toUpperCase() + replacement.slice(1);
          }
          return replacement;
        });
      }
    }
    return result;
  }

  function phraseRewrite(text, intensity) {
    let result = text;
    const probability = intensity === 1 ? 0.35 : intensity === 2 ? 0.55 : 0.8;

    for (const { pattern, replacements } of phrasePatterns) {
      if (pattern.test(result) && Math.random() < probability) {
        pattern.lastIndex = 0;
        const rep = replacements[Math.floor(Math.random() * replacements.length)];
        result = result.replace(pattern, rep);
      }
    }
    return result;
  }

  function sentenceRestructure(text, intensity) {
    if (intensity < 2) return text;
    const sentences = text.split(/(?<=[.!?])\s+/);
    const result = [];

    for (let i = 0; i < sentences.length; i++) {
      let s = sentences[i];
      if (!s.trim()) continue;

      // Occasionally add transitional phrases
      if (i > 0 && Math.random() < 0.15 && intensity >= 2) {
        const transitions = ['Moreover, ', 'Additionally, ', 'Furthermore, ', 'In this context, ', 'Correspondingly, '];
        const first = s.charAt(0).toLowerCase() + s.slice(1);
        s = transitions[Math.floor(Math.random() * transitions.length)] + first;
      }

      result.push(s);
    }
    return result.join(' ');
  }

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

/* cur-cn.cjs — 중국식 표기·한어 과밀 검사.
   ① 중국어 간체자·중국어 단어·중국식 문장부호: 고쳐야 하는 것.
   ② 연속 한자 4자 이상(숫자 제외) / 한자 비율 과밀: 스타일 검토.
   출력: build/curriculum/cn-report.txt
   사용: node tools/cur-cn.cjs
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CUR = path.join(ROOT, 'j/2b10e90aebe237af55/data/curriculum');
const OUT = path.join(ROOT, 'build/curriculum');
const reg = JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8'));
const JP_KANJI = new Set(reg.items.filter(x => x.kind === '한자').map(x => x.key));

const plain = s => String(s || '').replace(/\{|\}/g, '')
  .replace(/\[([^\]|]+)\|([^\]]+)\]/g, '$1').replace(/\[([^\]]+)\]/g, '$1');

/* 중국어 간체자 → 일본 한자/대안. 일본어에도 있는 글자(叶·后 등)는 넣지 않는다. */
const SIMPLIFIED = {
  '门': '門', '这': 'この', '时': '時', '语': '語', '汉': '漢', '说': '説', '话': '話', '读': '読', '书': '書',
  '车': '車', '东': '東', '马': '馬', '龙': '竜', '见': '見', '问': '問', '题': '題', '谁': '誰', '谢': '謝',
  '对': '対', '头': '頭', '电': '電', '铁': '鉄', '银': '銀', '钱': '銭', '买': '買', '卖': '売', '贝': '貝',
  '页': '頁', '风': '風', '飞': '飛', '饭': '飯', '饮': '飲', '汤': '湯', '鸡': '鶏', '鸟': '鳥', '鱼': '魚',
  '热': '熱', '爱': '愛', '义': '義', '议': '議', '计': '計', '记': '記', '认': '認', '识': '識', '让': '譲',
  '边': '辺', '过': '過', '还': '還', '进': '進', '运': '運', '动': '動', '员': '員', '团': '団', '经': '経',
  '济': '済', '业': '業', '产': '産', '场': '場', '长': '長', '关': '関', '开': '開', '发': '発', '变': '変',
  '处': '処', '务': '務', '岁': '歳', '专': '専', '亚': '亜', '亲': '親', '仅': '僅', '从': '従', '仓': '倉',
  '仪': '儀', '价': '価', '众': '衆', '优': '優', '伟': '偉', '传': '伝', '伤': '傷', '伦': '倫', '侧': '側',
  '债': '債', '军': '軍', '农': '農', '冲': '沖', '决': '決', '况': '況', '净': '浄', '凉': '涼', '减': '減',
  '凤': '鳳', '凭': '憑', '凯': '凱', '击': '撃', '刘': '劉', '则': '則', '刚': '剛', '创': '創', '剂': '剤',
  '勋': '勲', '势': '勢', '劳': '労', '胜': '勝', '华': '華', '协': '協', '单': '単', '卫': '衛', '双': '双',
  '叹': '嘆', '听': '聴', '启': '啓', '吴': '呉', '咏': '詠', '响': '響', '哑': '唖', '唤': '喚', '园': '園',
  '围': '囲', '图': '図', '圆': '円', '圣': '聖', '坏': '壊', '块': '塊', '坚': '堅', '坛': '壇', '坟': '墳',
  '垒': '塁', '垦': '墾', '壮': '壮', '壳': '殻', '壶': '壺', '备': '備', '复': '復', '够': '夠', '夹': '挟',
  '夺': '奪', '奖': '賞', '妆': '粧', '妇': '婦', '妈': '母', '孙': '孫', '宁': '寧', '宝': '宝', '实': '実',
  '宠': '寵', '审': '審', '宪': '憲', '宽': '寛', '宾': '賓', '寻': '尋', '导': '導', '寿': '寿', '尔': '爾',
  '尘': '塵', '尝': '嘗', '层': '層', '属': '属', '屿': '嶼', '岂': '豈', '岗': '岡', '岛': '島', '岭': '嶺',
  '峡': '峡', '项': '項', '顺': '順', '须': '須', '顾': '顧', '顿': '頓', '预': '予', '领': '領', '频': '頻',
  '颜': '顔', '额': '額', '飘': '飄', '饿': '餓', '驰': '馳', '驱': '駆', '验': '験', '骑': '騎', '骗': '騙',
  '骤': '驟', '闹': '騒', '鲁': '魯', '鲜': '鮮', '鸣': '鳴', '鸭': '鴨', '鹰': '鷹',
  '们': 'たち', '儿': '児', '俩': '二人', '吗': 'か', '呢': 'ね', '吧': 'だろう'
};
/* 중국어 단어 → 일본어 대안. 일본어와 표기가 같은 말은 넣지 않는다. */
const CN_WORDS = {
  '这个': 'この', '那个': 'あの', '哪个': 'どの', '这里': 'ここ', '那里': 'そこ', '哪里': 'どこ',
  '什么': '何', '怎么': 'どう', '为什么': 'なぜ', '我们': '私たち', '你们': 'あなたたち', '他们': '彼ら',
  '时间': '時間', '现在': '今', '已经': 'もう', '可以': 'できる', '应该': 'べき', '因为': 'なぜなら',
  '所以': 'だから', '但是': 'しかし', '如果': 'もし', '还是': 'それとも', '不过': 'しかし',
  '知道': '知っている', '喜欢': '好き', '东西': 'もの', '朋友': '友達', '一起': '一緒に',
  '没有': 'ない', '不是': 'ではない', '好吃': 'おいしい', '漂亮': 'きれい', '谢谢': 'ありがとう',
  '再见': 'さようなら', '请问': 'すみません', '对不起': 'ごめんなさい', '汉语': '中国語', '中文': '中国語',
  '汉字': '漢字', '日语': '日本語', '日本语': '日本語', '电话': '電話'
};
const CN_PUNCT = { '，': '、', '；': '、', '“': '「', '”': '」', '‘': '『', '’': '』' };
const NUMERAL = /^[一二三四五六七八九十百千万億〇零]+$/;

let files = fs.readdirSync(CUR).filter(f => f.endsWith('.js'));
files.sort((a, b) => a === '00-manifest.js' ? -1 : b === '00-manifest.js' ? 1 : a.localeCompare(b));
new Function(files.map(f => fs.readFileSync(path.join(CUR, f), 'utf8')).join('\n;\n') + '\n;globalThis.__D=CURRICULUM;')();
const D = globalThis.__D;

const cnChr = [], unknown = [], cnWord = [], cnPunct = [], heavy = [], dense = [];
D.forEach(d => (d.lines || []).forEach((l, i) => {
  const t = plain(l.s);
  const at = d.id + ':' + (i + 1);
  const simp = [...new Set([...t].filter(ch => SIMPLIFIED[ch] && SIMPLIFIED[ch] !== ch))];
  if (simp.length) cnChr.push({ at, chars: simp.map(c => c + '→' + SIMPLIFIED[c]).join(' '), s: l.s });
  const unk = [...new Set([...t].filter(ch => /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(ch) && !JP_KANJI.has(ch) && !SIMPLIFIED[ch]))];
  if (unk.length) unknown.push({ at, chars: unk.join(''), s: l.s });
  for (const w of Object.keys(CN_WORDS)) if (t.includes(w)) cnWord.push({ at, w, alt: CN_WORDS[w], s: l.s });
  const punct = [...new Set([...t].filter(ch => CN_PUNCT[ch]))];
  if (punct.length) cnPunct.push({ at, punct: punct.join(''), s: l.s });
  const runs = (t.match(/[\u4E00-\u9FFF\u3400-\u4DBF々〆ヶ]{4,}/g) || []).filter(r => !NUMERAL.test(r));
  if (runs.length) heavy.push({ at, runs: runs.join(' / ') });
  const kanji = [...t].filter(ch => /[\u4E00-\u9FFF\u3400-\u4DBF々〆ヶ]/.test(ch)).length;
  const ratio = kanji / Math.max(1, t.replace(/\s/g, '').length);
  if (t.length >= 8 && ratio >= 0.55) dense.push({ at, ratio: ratio.toFixed(2), s: t });
}));

const out = [];
const p = (...a) => out.push(a.join(' '));
p('=== 커리큘럼 중국식 표기 / 한어 과밀 ===');
p('대화 ' + D.length + '편 · 줄 ' + D.reduce((a, d) => a + d.lines.length, 0));
p('');
p('## ① 중국식 표기 (고칠 것)');
p('간체자: ' + cnChr.length);
cnChr.slice(0, 40).forEach(x => p('  ' + x.at + ' [' + x.chars + '] → ' + x.s));
p('중국어 단어: ' + cnWord.length);
cnWord.slice(0, 40).forEach(x => p('  ' + x.at + ' ' + x.w + ' → ' + x.alt + '   ' + x.s));
p('중국식 문장부호: ' + cnPunct.length);
cnPunct.slice(0, 20).forEach(x => p('  ' + x.at + ' [' + x.punct + '] → ' + x.s));
p('');
p('## ①-b 레지스트리에 없는 한자 (일본어일 수 있음 — 검토)');
p('  ' + unknown.length);
unknown.slice(0, 40).forEach(x => p('  ' + x.at + ' [' + x.chars + '] → ' + x.s));
p('');
p('## ② 스타일 검토 (한어 과밀)');
p('연속 한자 4자 이상(숫자 제외): ' + heavy.length);
heavy.slice(0, 40).forEach(x => p('  ' + x.at + ' ' + x.runs));
p('한자 비율 55% 이상: ' + dense.length);
dense.slice(0, 40).forEach(x => p('  ' + x.at + ' (' + x.ratio + ') ' + x.s));
fs.writeFileSync(path.join(OUT, 'cn-report.txt'), out.join('\n'), 'utf8');
console.log('written build/curriculum/cn-report.txt');
console.log('simp=' + cnChr.length + ' cnWords=' + cnWord.length + ' cnPunct=' + cnPunct.length + ' unknownJP=' + unknown.length + ' heavy=' + heavy.length + ' dense=' + dense.length);

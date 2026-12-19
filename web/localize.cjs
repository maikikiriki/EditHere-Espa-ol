// Bundle-time UI only. Never run this on user data, projects or serialized events.
const messages = require('./src/es_ES.json');
const sentences = require('./src/es_ES.phrases.json');
for (const [key, value] of Object.entries(sentences)) {
  if (!value || /["'<>$`\\\r\n]/u.test(value)) throw new Error('Invalid Spanish phrase: ' + key);
}
const phrases = new Map([
  [' 页：', ': '],
  ['从组图中删除「', '¿Quitar del conjunto «'],
  ['」？', '»?'],
  ['：', ': '],
  ...Object.entries(sentences),
  ['原图选项', 'Opciones de imagen original'],
  ['让 AI 看懂，<br>你想怎么改。', 'Muestra a la IA<br>qué cambiar'],
  ['复制 JSON 内容', 'Copiar contenido JSON'],
  ['查看 JSON 文件', 'Ver archivo JSON'],
  ['复制 JSON 与图片', 'Copiar JSON e imagen'],
  ['复制 JSON 文本（默认不携带原图信息）', 'Copiar texto JSON (sin la imagen original de forma predeterminada)'],
  ['复制 JSON 文本（携带原图信息）', 'Copiar texto JSON (con la imagen original)'],
  ['原图嵌入 JSON', 'Incrustar imagen original en el JSON'],
  ['完成并返回 AI', 'Finalizar y volver a la IA'],
  ['复制反馈路径', 'Copiar ruta de los comentarios'],
  ['示例仪表盘.png', '示例仪表盘.png'], // Stable demo capture filename.
]);
// The host receives this instruction with the JSON receipt. It is not a UI label.
const instruction = 'EditHere 批注已保存。请读取下面的结构化反馈，结合本次对话的用户要求继续处理。';
phrases.set(instruction, instruction);
const fragment = /[\u3400-\u9fff]+(?:[，。、：！？；（）“”·\d ]+[\u3400-\u9fff]+)*[。！？]?/u;
const pattern = new RegExp([...phrases.keys()].sort((a,b) => b.length-a.length).map(s => s.replace(/[^a-zA-Z0-9一-鿿 ]/gu, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4,"0"))).join('|') + '|' + fragment.source, 'gu');
function translated(key) {
  const value = messages[key];
  if (!value || /["'<>$`\\\r\n]/u.test(value)) throw new Error('Invalid Spanish translation: ' + key);
  return value;
}
module.exports = function localize(source) {
  if (process.env.EDITHERE_WEB_LOCALE === 'zh_CN') return source;
  return source.replace('lang="zh-CN"', 'lang="es-ES"')
    .replace(pattern, key => phrases.get(key) ?? translated(key));
};

// Restrict shared layout and feedback code to literal validation errors.
// Detector labels, fallback project names and JSON keys are identifiers.
module.exports.messagesOnly = function messagesOnly(source) {
  if (process.env.EDITHERE_WEB_LOCALE === 'zh_CN') return source;
  return source.replace('图片编码已折叠', translated('图片编码已折叠'))
    .replace(/(require\([^\n]*?,\s*|throw new Error\(|content:\s*)'([^'\n]*[\u3400-\u9fff][^'\n]*)'/gu,
      (_, prefix, key) => prefix + "'" + translated(key) + "'");
};

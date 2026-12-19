// Translate only static UI sources during bundling. Never process imported data.
const messages = require('./src/es_ES.json');
module.exports = function localize(source) {
  if (process.env.EDITHERE_WEB_LOCALE === 'zh_CN') return source;
  return source.replace('lang="zh-CN"', 'lang="es-ES"')
    .replace(/[\u3400-\u9fff]+(?:[，。、：！？；（）“”·\d ]+[\u3400-\u9fff]+)*[。！？]?/gu, key => {
      const value = messages[key];
      if (!value || /["'<>$`\\\r\n]/u.test(value)) throw new Error('Invalid Spanish translation: ' + key);
      return value;
    });
};

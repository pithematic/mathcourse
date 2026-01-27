/**
 * 解析docx文件，提取文本、公式和图片
 * 用法: node parse-docx.js <docx文件路径>
 */

const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const { DOMParser } = require('@xmldom/xmldom');

// 命名空间
const NS = {
  w: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  m: 'http://schemas.openxmlformats.org/officeDocument/2006/math',
};

// 辅助函数：将NodeList转为数组
function toArray(nodeList) {
  const arr = [];
  for (let i = 0; i < nodeList.length; i++) {
    arr.push(nodeList[i]);
  }
  return arr;
}

/**
 * 解析OMML公式为文本（简化版，复杂公式需要进一步处理）
 */
function ommlToText(mathNode) {
  let result = '';

  function processNode(node) {
    if (!node) return '';

    const nodeName = node.localName || (node.nodeName ? node.nodeName.split(':').pop() : '');
    let text = '';

    switch (nodeName) {
      case 'f':
        // 分数
        const numNode = node.getElementsByTagNameNS(NS.m, 'num')[0];
        const denNode = node.getElementsByTagNameNS(NS.m, 'den')[0];
        const num = numNode ? processChildren(numNode) : '';
        const den = denNode ? processChildren(denNode) : '';
        text = `\\frac{${num}}{${den}}`;
        break;

      case 'rad':
        // 根号
        const eNode = node.getElementsByTagNameNS(NS.m, 'e')[0];
        const e = eNode ? processChildren(eNode) : '';
        text = `\\sqrt{${e}}`;
        break;

      case 'sSup':
        // 上标
        const baseSupNode = node.getElementsByTagNameNS(NS.m, 'e')[0];
        const supNode = node.getElementsByTagNameNS(NS.m, 'sup')[0];
        const baseSup = baseSupNode ? processChildren(baseSupNode) : '';
        const sup = supNode ? processChildren(supNode) : '';
        text = `${baseSup}^{${sup}}`;
        break;

      case 'sSub':
        // 下标
        const baseSubNode = node.getElementsByTagNameNS(NS.m, 'e')[0];
        const subNode = node.getElementsByTagNameNS(NS.m, 'sub')[0];
        const baseSub = baseSubNode ? processChildren(baseSubNode) : '';
        const sub = subNode ? processChildren(subNode) : '';
        text = `${baseSub}_{${sub}}`;
        break;

      case 't':
        // 文本
        text = node.textContent || '';
        break;

      default:
        text = processChildren(node);
    }

    return text;
  }

  function processChildren(node) {
    if (!node || !node.childNodes) return '';
    let result = '';
    const children = toArray(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 1) { // Element node
        result += processNode(child);
      }
    }
    return result;
  }

  return processNode(mathNode);
}

/**
 * 解析docx文件
 */
function parseDocx(docxPath) {
  const zip = new AdmZip(docxPath);
  const documentXml = zip.readAsText('word/document.xml');

  const parser = new DOMParser();
  const doc = parser.parseFromString(documentXml, 'text/xml');

  // 提取图片
  const images = [];
  const entries = zip.getEntries();
  for (const entry of entries) {
    if (entry.entryName.startsWith('word/media/')) {
      const filename = path.basename(entry.entryName);
      images.push({
        name: filename,
        data: entry.getData()
      });
    }
  }

  // 解析文档内容
  const body = doc.getElementsByTagNameNS(NS.w, 'body')[0];
  const paragraphs = toArray(body.getElementsByTagNameNS(NS.w, 'p'));

  const content = [];
  let imageIndex = 0;

  for (const para of paragraphs) {
    let paraText = '';

    // 递归处理段落
    function processParagraph(node) {
      if (!node || !node.childNodes) return;

      const children = toArray(node.childNodes);
      for (const child of children) {
        if (child.nodeType !== 1) continue; // 只处理元素节点

        const nodeName = child.localName || (child.nodeName ? child.nodeName.split(':').pop() : '');

        if (nodeName === 'r') {
          // 文本运行
          const textNodes = toArray(child.getElementsByTagNameNS(NS.w, 't'));
          for (const t of textNodes) {
            paraText += t.textContent || '';
          }

          // 检查是否有图片
          const drawings = child.getElementsByTagNameNS(NS.w, 'drawing');
          if (drawings.length > 0) {
            imageIndex++;
            paraText += ` ![图${imageIndex}](fig${imageIndex}) `;
          }
        } else if (nodeName === 'oMath' || nodeName === 'oMathPara') {
          // 公式
          const latex = ommlToText(child);
          if (latex.trim()) {
            paraText += `$${latex.trim()}$`;
          }
        } else {
          processParagraph(child);
        }
      }
    }

    processParagraph(para);

    if (paraText.trim()) {
      content.push(paraText.trim());
    }
  }

  return {
    content: content.join('\n\n'),
    images: images
  };
}

// 主程序
const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('用法: node parse-docx.js <docx文件路径>');
  process.exit(1);
}

const docxPath = args[0];
if (!fs.existsSync(docxPath)) {
  console.error(`文件不存在: ${docxPath}`);
  process.exit(1);
}

try {
  const result = parseDocx(docxPath);

  console.log('=== 文档内容 ===\n');
  console.log(result.content);

  console.log('\n\n=== 图片列表 ===\n');
  for (const img of result.images) {
    console.log(`- ${img.name} (${img.data.length} bytes)`);
  }
} catch (err) {
  console.error('解析错误:', err);
  process.exit(1);
}

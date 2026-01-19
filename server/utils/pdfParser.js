const pdfParse = require('pdf-parse');
const fs = require('fs-extra');

/**
 * 从文件名提取发票信息
 */
function extractInfoFromFilename(filename) {
  const info = {
    amount: null,
    company_name: null,
    invoice_date: null
  };

  // 匹配模式: 其他-{金额}元-{公司名称}-{日期}-发票.pdf
  const pattern = /其他-([\d.]+)元-(.+?)-(\d{4}\.\d{2}\.\d{2})-发票/;
  const match = filename.match(pattern);

  if (match) {
    info.amount = parseFloat(match[1]);
    info.company_name = match[2].trim();
    info.invoice_date = match[3].replace(/\./g, '-');
  } else {
    // 尝试其他模式，比如只有数字的文件名
    const numberMatch = filename.match(/^(\d+(?:\.\d+)?)/);
    if (numberMatch) {
      info.amount = parseFloat(numberMatch[1]);
    }
  }

  return info;
}

/**
 * 从PDF内容提取文本
 */
async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF解析错误:', error);
    return '';
  }
}

/**
 * 从PDF文本中提取发票信息
 */
function extractInfoFromText(text) {
  const info = {
    amount: null,
    company_name: null,
    invoice_date: null
  };

  // 提取金额（匹配各种金额格式）
  const amountPatterns = [
    /(?:金额|总计|合计|价税合计)[：:]\s*[¥￥]?\s*([\d,]+\.?\d*)/,
    /[¥￥]\s*([\d,]+\.?\d*)/,
    /(\d+\.\d{2})\s*元/
  ];

  for (const pattern of amountPatterns) {
    const match = text.match(pattern);
    if (match) {
      const amountStr = match[1].replace(/,/g, '');
      info.amount = parseFloat(amountStr);
      if (!isNaN(info.amount)) break;
    }
  }

  // 提取公司名称（匹配发票抬头）
  const companyPatterns = [
    /(?:购买方|销售方|开票方)[：:]\s*(.+?)(?:\n|$)/,
    /(?:单位名称|名称)[：:]\s*(.+?)(?:\n|$)/
  ];

  for (const pattern of companyPatterns) {
    const match = text.match(pattern);
    if (match) {
      info.company_name = match[1].trim();
      if (info.company_name && info.company_name.length > 2) break;
    }
  }

  // 提取日期
  const datePatterns = [
    /(?:开票日期|日期)[：:]\s*(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?)/,
    /(\d{4}[-年]\d{1,2}[-月]\d{1,2}[日]?)/
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      let dateStr = match[1]
        .replace(/年/g, '-')
        .replace(/月/g, '-')
        .replace(/日/g, '');
      // 标准化日期格式
      dateStr = dateStr.replace(/-(\d)-/g, '-0$1-').replace(/-(\d)$/g, '-0$1');
      info.invoice_date = dateStr;
      if (info.invoice_date) break;
    }
  }

  return info;
}

/**
 * 综合提取发票信息
 */
async function extractInvoiceInfo(filePath, filename) {
  // 首先从文件名提取
  let info = extractInfoFromFilename(filename);

  // 如果文件名没有完整信息，尝试从PDF内容提取
  if (!info.amount || !info.company_name || !info.invoice_date) {
    try {
      const text = await extractTextFromPDF(filePath);
      const textInfo = extractInfoFromText(text);

      // 合并信息，优先使用文件名中的信息
      if (!info.amount && textInfo.amount) info.amount = textInfo.amount;
      if (!info.company_name && textInfo.company_name) info.company_name = textInfo.company_name;
      if (!info.invoice_date && textInfo.invoice_date) info.invoice_date = textInfo.invoice_date;

      info.extracted_text = text.substring(0, 1000); // 保存前1000字符
    } catch (error) {
      console.error('提取PDF信息失败:', error);
    }
  }

  return info;
}

module.exports = {
  extractInvoiceInfo,
  extractTextFromPDF
};

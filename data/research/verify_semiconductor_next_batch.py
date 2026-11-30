from pathlib import Path
import json
import re
import requests
from pypdf import PdfReader

ROOT = Path.cwd()
RESEARCH_DIR = ROOT / 'data/research'
REPORT_DIR = RESEARCH_DIR / 'semiconductor_reports'
REPORT_DIR.mkdir(parents=True, exist_ok=True)
DATA_PATH = RESEARCH_DIR / 'semiconductor-next-batch.research.json'
INDEX_PATH = RESEARCH_DIR / 'semiconductor-official-reports-index.json'
data = json.loads(DATA_PATH.read_text(encoding='utf-8'))
index = json.loads(INDEX_PATH.read_text(encoding='utf-8'))
session = requests.Session()
session.headers.update({
    'User-Agent': 'Mozilla/5.0',
    'Referer': 'https://www.cninfo.com.cn/new/commonUrl?url=disclosure/list/notice',
})

def compact(value: str) -> str:
    return re.sub(r'\s+', '', value).replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'")

for company in data['aShareCompanies']:
    for source in company['sources']:
        period = '2026H1' if '半年度报告' in source['title'] else '2025FY'
        stem = f"{company['name']}-{period}"
        text_path = REPORT_DIR / f'{stem}.txt'
        pdf_path = REPORT_DIR / f'{stem}.pdf'
        if not text_path.exists():
            response = session.get(source['url'], timeout=90)
            response.raise_for_status()
            pdf_path.write_bytes(response.content)
            reader = PdfReader(pdf_path)
            text = '\n'.join(page.extract_text() or '' for page in reader.pages)
            text_path.write_text(text, encoding='utf-8')
        text = text_path.read_text(encoding='utf-8')
        if compact(source['quote']) not in compact(text):
            raise ValueError(f"引文未通过原文校验：{company['name']} {period}\n{source['quote']}")
        record = {
            'name': company['name'],
            'code': company['code'].split('.')[0],
            'period': period,
            'title': source['title'],
            'date': source['date'],
            'url': source['url'],
            'textPath': str(text_path.relative_to(ROOT)),
            'characters': text_path.stat().st_size,
        }
        index = [item for item in index if not (item['name'] == company['name'] and item['period'] == period)]
        index.append(record)
        print(f"通过：{company['name']} {period}，{len(text)} 字符", flush=True)

INDEX_PATH.write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding='utf-8')
print(f"已校验 {len(data['aShareCompanies']) * 2} 份正式报告及引文", flush=True)

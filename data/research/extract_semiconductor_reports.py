from pathlib import Path
import json
import time
import requests
from pypdf import PdfReader

companies = [
    ('兆易创新', '603986', 'sse'), ('豪威集团', '603501', 'sse'), ('卓胜微', '300782', 'szse'),
    ('圣邦股份', '300661', 'szse'), ('纳芯微', '688052', 'sse'), ('斯达半导', '603290', 'sse'),
    ('士兰微', '600460', 'sse'), ('北京君正', '300223', 'szse'), ('新莱应材', '300260', 'szse'),
    ('正帆科技', '688596', 'sse'), ('富创精密', '688409', 'sse'), ('茂莱光学', '688502', 'sse'),
]
root = Path('data/research/semiconductor_reports')
root.mkdir(parents=True, exist_ok=True)
session = requests.Session()
session.headers.update({'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.cninfo.com.cn/new/commonUrl?url=disclosure/list/notice'})
index_path = Path('data/research/semiconductor-official-reports-index.json')
index = json.loads(index_path.read_text(encoding='utf-8')) if index_path.exists() else []
for name, code, column in companies:
    for period, category, dates, keyword in [
        ('2025FY', 'category_ndbg_szsh', '2026-02-01~2026-05-15', '2025年年度报告'),
        ('2026H1', 'category_bndbg_szsh', '2026-08-01~2026-09-30', '2026年半年度报告'),
    ]:
        txt_path = root / f'{name}-{period}.txt'
        pdf_path = root / f'{name}-{period}.pdf'
        existing = next((item for item in index if item['name'] == name and item['period'] == period), None)
        if existing:
            continue
        payload = {'pageNum': 1, 'pageSize': 30, 'column': column, 'tabName': 'fulltext', 'searchkey': code,
                   'category': category, 'seDate': dates, 'sortName': '', 'sortType': '', 'isHLtitle': 'true'}
        response = session.post('https://www.cninfo.com.cn/new/hisAnnouncement/query', data=payload, timeout=30)
        response.raise_for_status()
        announcements = response.json().get('announcements') or []
        matches = [a for a in announcements if a['secCode'] == code and keyword in a['announcementTitle']
                   and '摘要' not in a['announcementTitle'] and '英文' not in a['announcementTitle']
                   and '提示' not in a['announcementTitle'] and '取消' not in a['announcementTitle']]
        if not matches:
            print('MISSING', name, period, [(a['secCode'], a['announcementTitle']) for a in announcements], flush=True)
            continue
        item = sorted(matches, key=lambda a: a['announcementTime'])[-1]
        url = 'https://static.cninfo.com.cn/' + item['adjunctUrl']
        if not txt_path.exists():
            pdf = session.get(url, timeout=90)
            pdf.raise_for_status()
            pdf_path.write_bytes(pdf.content)
            reader = PdfReader(pdf_path)
            text = '\n'.join(page.extract_text() or '' for page in reader.pages)
            txt_path.write_text(text, encoding='utf-8')
        record = {'name': name, 'code': code, 'period': period, 'title': item['announcementTitle'],
                  'date': time.strftime('%Y-%m-%d', time.localtime(item['announcementTime'] / 1000)),
                  'url': url, 'textPath': str(txt_path), 'characters': txt_path.stat().st_size}
        index.append(record)
        print(name, period, record['date'], record['characters'], url, flush=True)
        time.sleep(0.2)
Path('data/research/semiconductor-official-reports-index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'已处理 {len(index)} 份正式报告', flush=True)

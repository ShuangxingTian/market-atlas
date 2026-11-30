from pathlib import Path
import json
import time
import requests
from pypdf import PdfReader

companies = [
    ('金海通', '603061', 'sse'), ('东山精密', '002384', 'szse'), ('景旺电子', '603228', 'sse'),
    ('华工科技', '000988', 'szse'), ('光库科技', '300620', 'szse'), ('剑桥科技', '603083', 'sse'),
    ('首都在线', '300846', 'szse'), ('海天瑞声', '688787', 'sse'), ('拓尔思', '300229', 'szse'),
    ('昆仑万维', '300418', 'szse'), ('万兴科技', '300624', 'szse'), ('奥比中光', '688322', 'sse'),
    ('机器人', '300024', 'szse'), ('汇川技术', '300124', 'szse'), ('双环传动', '002472', 'szse'),
]
root = Path('data/research/expansion_reports')
root.mkdir(parents=True, exist_ok=True)
session = requests.Session()
session.headers.update({'User-Agent': 'Mozilla/5.0', 'Referer': 'https://www.cninfo.com.cn/new/commonUrl?url=disclosure/list/notice'})
index = []
for name, code, column in companies:
    for period, category, dates, keyword in [
        ('2025FY', 'category_ndbg_szsh', '2026-03-01~2026-05-15', '2025年年度报告'),
        ('2026H1', 'category_bndbg_szsh', '2026-08-01~2026-09-15', '2026年半年度报告'),
    ]:
        payload = {'pageNum': 1, 'pageSize': 30, 'column': column, 'tabName': 'fulltext', 'searchkey': name,
                   'category': category, 'seDate': dates, 'sortName': '', 'sortType': '', 'isHLtitle': 'true'}
        response = session.post('https://www.cninfo.com.cn/new/hisAnnouncement/query', data=payload, timeout=30)
        response.raise_for_status()
        announcements = response.json().get('announcements') or []
        matches = [a for a in announcements if a['secCode'] == code and keyword in a['announcementTitle']
                   and '摘要' not in a['announcementTitle'] and '英文' not in a['announcementTitle']
                   and '提示' not in a['announcementTitle'] and '取消' not in a['announcementTitle']]
        if not matches:
            print('MISSING', name, period, [(a['secCode'], a['announcementTitle']) for a in announcements])
            continue
        item = sorted(matches, key=lambda a: a['announcementTime'])[-1]
        url = 'https://static.cninfo.com.cn/' + item['adjunctUrl']
        stem = f'{name}-{period}'
        pdf_path = root / f'{stem}.pdf'
        txt_path = root / f'{stem}.txt'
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
        print(name, period, record['date'], record['characters'], url)
        time.sleep(0.2)
Path('data/research/expansion-official-reports-index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding='utf-8')

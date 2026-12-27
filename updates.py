"""Daily check of official pages for new documents. First run only records what already exists."""
import email.utils, xml.etree.ElementTree as ET
import json, re, datetime, urllib.request, urllib.parse, html
from html.parser import HTMLParser

SOURCES = [
    ('Nelson County', 'wp', 'https://nelsoncountyky.gov/wp-json/wp/v2/media?per_page=100&orderby=date&media_type=application'),
    ('Bardstown', 'page', 'https://www.cityofbardstown.org/government/city_council/index.php'),
]
WANT = re.compile(r'ethic|financ|treasur|agenda|minute|ordinance|resolution|budget|audit|\d{1,2}[.\-_]\d{1,2}[.\-_]\d{2,4}', re.I)

class Links(HTMLParser):
    def __init__(self, base):
        super().__init__(); self.base, self.href, self.text, self.out = base, None, '', []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'base' and a.get('href'): self.base = urllib.parse.urljoin(self.base, a['href'])
        if tag == 'a': self.href, self.text = a.get('href'), ''
    def handle_data(self, d):
        if self.href: self.text += d
    def handle_endtag(self, tag):
        if tag == 'a' and self.href:
            if re.search(r'\.(pdf|docx?)($|\?)', self.href, re.I):
                url = urllib.parse.urljoin(self.base, self.href.strip()).replace(' ', '%20')
                self.out.append((self.text.strip(), url))
            self.href = None

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'OpenNelson-updates (opennelson@proton.me)'})
    return urllib.request.urlopen(req, timeout=60).read().decode('utf-8', 'replace')

def find(kind, url):
    body = get(url)
    if kind == 'wp':
        return [(html.unescape(x['title']['rendered']), x['source_url']) for x in json.loads(body)]
    p = Links(url); p.feed(body); return p.out

OUTLETS = '(site:pmg-ky1.com OR site:wdrb.com OR site:wave3.com OR site:whas11.com OR site:wlky.com OR site:courier-journal.com OR site:nelsoncountygazette.com)'
NEWS = [('Nelson County', '"Nelson County" Kentucky ("fiscal court" OR "judge-executive" OR magistrate) ' + OUTLETS),
        ('Bardstown', 'Bardstown (mayor OR council OR "city hall") ' + OUTLETS)]

def news(old):
    """Headlines and links only, from the Google News RSS search. Keeps the old list if a search fails."""
    out, failed = list(old), []
    for place, q in NEWS:
        try:
            url = 'https://news.google.com/rss/search?' + urllib.parse.urlencode({'q': q + ' when:90d', 'hl': 'en-US', 'gl': 'US', 'ceid': 'US:en'})
            for x in ET.fromstring(get(url)).iter('item'):
                link, source = x.findtext('link'), x.findtext('source') or 'News'
                title = x.findtext('title').removesuffix(' - ' + source)
                date = email.utils.parsedate_to_datetime(x.findtext('pubDate')).date().isoformat()
                if all(i['title'] != title for i in out):
                    out.append({'place': place, 'title': title, 'url': link, 'source': source, 'date': date})
            print('OK news', place)
        except Exception as e:
            print('FAILED news', place, e); failed.append(place)
    cut = (datetime.date.today() - datetime.timedelta(days=90)).isoformat()
    out = sorted((i for i in out if i['date'] >= cut), key=lambda i: i['date'], reverse=True)
    return [i for p, _ in NEWS for i in [x for x in out if x['place'] == p][:30]], failed

def main():
    try: data = json.load(open('updates.json'))
    except FileNotFoundError: data = {'seen': [], 'items': [], 'started': [], 'checked': {}}
    today = datetime.date.today().isoformat()
    ok = 0
    for place, kind, url in SOURCES:
        try:
            docs = [(t, u) for t, u in find(kind, url) if WANT.search(t + ' ' + u)]
            if not docs: raise ValueError('no documents found; the page may have changed')
        except Exception as e:
            print('FAILED', place, e); continue
        ok += 1
        for title, u in docs:
            have = data.setdefault('docs', {}).setdefault(place, [])
            if all(d['url'] != u for d in have):
                have.append({'title': title or urllib.parse.unquote(u.split('/')[-1]), 'url': u, 'found': today})
            if u in data['seen']: continue
            data['seen'].append(u)
            if place in data['started']:
                data['items'].insert(0, {'place': place, 'title': title or urllib.parse.unquote(u.split('/')[-1]), 'url': u, 'found': today})
        if place not in data['started']: data['started'].append(place)
        data['checked'][place] = today
        print('OK', place, len(docs))
    data['items'] = data['items'][:200]
    data['news'], failed = news(data.get('news', []))
    data['news'].sort(key=lambda i: i['date'], reverse=True)
    json.dump(data, open('updates.json', 'w'), indent=1)
    if ok < len(SOURCES) or failed: raise SystemExit(1)

if __name__ == '__main__': main()

"""Text import and WordprocessingML export. No office installation required."""
from io import BytesIO
from pathlib import Path
import logging, re, sys, zipfile
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

sys.path.insert(0, str(Path(__file__).resolve().parent / "pdf-reader.zip"))
logging.getLogger('pypdf').setLevel(logging.CRITICAL)
NS = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
BULLET = re.compile(r'^\s*(?:[\u2022\u25cf\u25aa\u25e6\u25ba\u2023\uf0b7\uf0a7\u2219*▪◦●➢]|[-–—]\s+)')

def clean(s):
    s = s.translate(str.maketrans({'ﬁ':'fi','ﬂ':'fl','ﬃ':'ffi','ﬄ':'ffl','ﬀ':'ff'}))
    s = s.replace('\r\n','\n').replace('\r','\n').replace('\u00ad','').replace('\u200b','')
    s = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', s)
    lines = []
    for line in s.split('\n'):
        line = re.sub(r'\s+', ' ', line.strip())
        if line:
            lines.append(BULLET.sub('- ', line).replace('-  ', '- '))
    return '\n'.join(lines)

def word_text(raw):
    with zipfile.ZipFile(BytesIO(raw)) as z:
        n = z.getinfo('word/document.xml')
        if n.file_size > 8000000:
            raise ValueError('Word document is too large. Paste the text instead.')
        data = z.read(n)
        if re.search(br'<!DOCTYPE|<!ENTITY', data, re.I):
            raise ValueError('Unsupported document. Paste the text instead.')
        root = ET.fromstring(data)
    result = []
    for p in root.iter(NS+'p'):
        parts = []
        for el in p.iter():
            if el.tag == NS+'t': parts.append(el.text or '')
            if el.tag == NS+'tab': parts.append('  ')
            if el.tag in [NS+'br', NS+'cr']: parts.append('\n')
        s = ''.join(parts).strip()
        sty = p.find('.//'+NS+'pStyle')
        if (p.find('.//'+NS+'numPr') is not None or
            (sty is not None and 'listbullet' in sty.get(NS+'val','').lower())) and not BULLET.match(s):
            s = '- ' + s
        result.append(s)
    return '\n'.join(result)

def extract(data, kind):
    note = ''
    if kind == 'docx':
        s = word_text(data)
        note = 'Check links, list items and the order of any columns. Word headers and footers are skipped.'
    elif kind == 'pdf':
        from pypdf import PdfReader
        pdf = PdfReader(BytesIO(data), strict=False)
        if pdf.is_encrypted:
            raise ValueError('Open the PDF and paste its text, or use a PDF without a password.')
        if len(pdf.pages) > 15:
            raise ValueError('Import up to 15 pages. Paste only the relevant pages for longer files.')
        pages = [page.extract_text() or '' for page in pdf.pages]
        s = '\n'.join(pages)
        # Join common soft wraps while keeping dates and headings on their own lines.
        out=[]
        for rawline in s.splitlines():
            line=rawline.strip()
            if not line:continue
            if (out and len(out[-1])>=55 and not re.search(r'[.!?:;|]$',out[-1])
                and re.match(r'[a-z]',line) and not re.search(r'[@|]|(?:19|20)\d\d|https?:|\.com/',line)
                and not re.match(r'^(?:education|experience|certifications|skills|projects|awards|summary)$',line,re.I)):
                out[-1]+=' '+line
            else:out.append(line)
        s='\n'.join(out)
        if not s.strip():
            raise ValueError('No readable text. Use an OCR text export or paste the original résumé.')
        note = 'Review line breaks, bullets, links and reading order before tailoring.'
        if any(not p.strip() for p in pages): note = 'Some pages had no selectable text. ' + note
    elif kind in ('txt','md'):
        try:
            s = data.decode('utf-16' if data.startswith((b'\xff\xfe',b'\xfe\xff')) else 'utf-8-sig')
        except UnicodeDecodeError:
            s = data.decode('cp1252',errors='replace')
    else: raise ValueError('Choose PDF, DOCX, TXT or Markdown.')
    s = clean(s)
    if not s or len(s)>60000:
        raise ValueError('Use a résumé with 1 to 60,000 text characters.')
    return {'text':s, 'note':note}

def docx(payload):
    rows = payload['rows']
    if not isinstance(rows,list) or len(rows)>4000: raise ValueError('Check the résumé length.')
    fmt = payload['format']
    accent = fmt.get('color','172E40').strip('#')
    if not re.fullmatch('[A-Fa-f0-9]{6}',accent): accent='172E40'
    font = fmt.get('font')
    if font not in ['Georgia','Cambria','Times New Roman','Arial','Calibri','Verdana','Trebuchet MS','Segoe UI','Garamond']: font='Arial'
    center = fmt.get('center',False)
    fs = min(24,max(20,int(float(fmt.get('size',11))*2)))
    packed = fmt.get('tight',False)
    parts = []
    for r in rows:
        kind = r['kind']
        text = escape(re.sub(r'[\x00-\x1f]', ' ', str(r['text'])))
        first = kind=='name'
        head = kind=='head'
        contact = kind=='contact'
        bullet = kind=='bullet'
        title = kind=='title'
        if head and fmt.get('upper'): text=text.upper().replace('&AMP;','&amp;').replace('&LT;','&lt;').replace('&GT;','&gt;')
        if bullet: text='•  '+text
        side = 'center' if (first or contact) and center else 'left'
        size = int(fmt.get('name',23)*2) if first else fs+2 if head else max(19,fs-2) if contact else fs
        color = accent if head or first else '1c2933'
        bold = '<w:b/>' if first or head or title else ''
        keep = '<w:keepNext/>' if head or title or first else ''
        indent = '<w:ind w:left="265" w:hanging="265"/>' if bullet else ''
        border=''
        if head and fmt.get('rule'):
            border=f'<w:pBdr><w:bottom w:val="single" w:sz="5" w:space="2" w:color="{accent}"/></w:pBdr>'
        gap = (110 if packed else 170) if head else (50 if packed else 85) if title else 0
        after = (42 if packed else 70) if head else 22 if packed else 38
        parts.append(f'''<w:p><w:pPr>{keep}<w:keepLines/>{border}<w:spacing w:before="{gap}" w:after="{after}" w:line="{249 if packed else 270}" w:lineRule="auto"/>{indent}<w:jc w:val="{side}"/></w:pPr>
        <w:r><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}"/>{bold}<w:color w:val="{color}"/><w:sz w:val="{size}"/></w:rPr><w:t xml:space="preserve">{text}</w:t></w:r></w:p>''')
    m=720 if packed else 920
    xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <w:document xmlns:w="{NS[1:-1]}"><w:body>{''.join(parts)}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="{m}" w:bottom="{m}" w:left="{m}" w:right="{m}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>'''
    out=BytesIO()
    with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml','''<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>''')
        z.writestr('_rels/.rels','''<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>''')
        z.writestr('word/document.xml',xml)
    return out.getvalue()

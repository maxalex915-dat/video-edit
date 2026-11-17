"""Finish a deck built by build_deck.cjs (edits the .pptx in place):
  1. Brand gradient: every text run or shape filled with the marker colour #010203 gets the real brand gradient
     (green > cyan > light blue): left-to-right on text, diagonal on shapes. PowerPoint keeps it editable.
  2. Moving backgrounds: every video on a slide is set to start automatically, loop forever and stay muted, and is
     moved behind everything else (the fluid loop under a cover or statement slide).
  3. Morph transitions (on by default; --no-morph to skip): slides glide into each other like the video's camera.
     Viewers on old PowerPoint versions get a fade instead.
  python3 scripts/post.py out/deck.pptx [--no-morph]"""
import re, sys, zipfile, shutil, os

src = sys.argv[1]; morph = '--no-morph' not in sys.argv
STOPS = '<a:gsLst><a:gs pos="0"><a:srgbClr val="7FBC42"/></a:gs><a:gs pos="55000"><a:srgbClr val="00B9EF"/></a:gs><a:gs pos="100000"><a:srgbClr val="70CBF3"/></a:gs></a:gsLst>'
GRAD_TEXT = f'<a:gradFill rotWithShape="1">{STOPS}<a:lin ang="0" scaled="0"/></a:gradFill>'
GRAD_SHAPE = f'<a:gradFill rotWithShape="1">{STOPS}<a:lin ang="2700000" scaled="0"/></a:gradFill>'
MARK = '<a:solidFill><a:srgbClr val="010203"/></a:solidFill>'
NS = {'mc': 'http://schemas.openxmlformats.org/markup-compatibility/2006', 'p14': 'http://schemas.microsoft.com/office/powerpoint/2010/main', 'p159': 'http://schemas.microsoft.com/office/powerpoint/2015/09/main'}

def grad(xml):
    # inside run properties -> horizontal text gradient; anywhere else -> diagonal shape gradient
    xml = re.sub(r'(<a:(?:rPr|defRPr|endParaRPr)\b[^>]*>)(.*?)(</a:(?:rPr|defRPr|endParaRPr)>)', lambda m: m.group(1) + m.group(2).replace(MARK, GRAD_TEXT) + m.group(3), xml, flags=re.S)
    return xml.replace(MARK, GRAD_SHAPE)

def video(xml):
    m = re.search(r'<p:pic>(?:(?!</p:pic>).)*?<a:videoFile\b(?:(?!</p:pic>).)*?</p:pic>', xml, flags=re.S)
    if not m: return xml
    pic = m.group(0)
    vid = re.search(r'<p:cNvPr id="(\d+)"', pic).group(1)
    # behind everything: first child after the group properties of the shape tree
    xml = xml.replace(pic, '', 1)
    xml = re.sub(r'(<p:grpSpPr>.*?</p:grpSpPr>|<p:grpSpPr/>)', lambda g: g.group(1) + pic, xml, count=1, flags=re.S)
    timing = ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
              '<p:par><p:cTn id="2" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
              '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
              '<p:par><p:cTn id="4" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="afterEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
              f'<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="5" dur="8000" fill="hold"/><p:tgtEl><p:spTgt spid="{vid}"/></p:tgtEl></p:cBhvr></p:cmd>'
              '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
              f'<p:video><p:cMediaNode vol="0" mute="1"><p:cTn id="6" repeatCount="indefinite" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{vid}"/></p:tgtEl></p:cMediaNode></p:video>'
              '</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')
    xml = re.sub(r'<p:timing>.*?</p:timing>', '', xml, flags=re.S)
    return re.sub(r'(</p:clrMapOvr>|<p:clrMapOvr/>)', lambda g: g.group(1) + '@@TRANSITION@@' + timing, xml, count=1) if '</p:clrMapOvr>' in xml or '<p:clrMapOvr/>' in xml else xml.replace('</p:cSld>', '</p:cSld>@@TRANSITION@@' + timing, 1)

def transition(xml):
    t = ('<mc:AlternateContent xmlns:mc="%s"><mc:Choice xmlns:p159="%s" Requires="p159"><p:transition spd="slow" xmlns:p14="%s" p14:dur="1200"><p159:morph option="byObject"/></p:transition></mc:Choice>'
         '<mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>') % (NS['mc'], NS['p159'], NS['p14']) if morph else ''
    if '@@TRANSITION@@' in xml: return xml.replace('@@TRANSITION@@', t)
    if not t: return xml
    if '</p:clrMapOvr>' in xml: return xml.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + t, 1)
    return xml.replace('</p:cSld>', '</p:cSld>' + t, 1)

tmp = src + '.tmp'
with zipfile.ZipFile(src) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        if it.filename.endswith('/'): continue  # folder entries break cloud co-editing (SharePoint, OneDrive)
        data = zi.read(it.filename)
        if re.match(r'ppt/slides/slide\d+\.xml$', it.filename):
            x = data.decode('utf8')
            x = transition(video(grad(x)))
            data = x.encode('utf8')
        zo.writestr(it, data, compress_type=zipfile.ZIP_STORED if it.filename.endswith('.mp4') else zipfile.ZIP_DEFLATED)
shutil.move(tmp, src)
print('finished', src, '(morph)' if morph else '')

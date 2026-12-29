"""Render the October 2026 Turkish Trade Monitor social carousel."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, JpegImagePlugin

ROOT = Path(__file__).resolve().parent
LOGO = Path('/Users/busraocak/Desktop/TTL /TTL Video/logo-bg-remove.png')
W, H, S = 1080, 1350, 2
NAVY = '#1E3A8A'
DARK = '#142A63'
INK = '#12244B'
BLUE = '#2D4CC8'
PALE = '#E6ECFB'
BG = '#F5F7FA'
MUTED = '#61708A'
WHITE = '#FFFFFF'
BORDER = '#E4E7EC'
FONT = '/System/Library/Fonts/Supplemental/Arial.ttf'
BOLD = '/System/Library/Fonts/Supplemental/Arial Bold.ttf'


class Page:
    def __init__(self, number, dark=False):
        self.number = number
        self.dark = dark
        self.image = Image.new('RGB', (W*S, H*S), DARK if dark else BG)
        self.draw = ImageDraw.Draw(self.image)

    def xy(self, box):
        return tuple(int(v*S) for v in box)

    def rect(self, box, fill, radius=0, outline=None, width=1):
        self.draw.rounded_rectangle(self.xy(box), radius=int(radius*S), fill=fill,
                                    outline=outline, width=int(width*S))

    def line(self, points, fill, width=1):
        self.draw.line([(int(x*S), int(y*S)) for x,y in points], fill=fill, width=int(width*S))

    def ellipse(self, box, fill=None, outline=None, width=1):
        self.draw.ellipse(self.xy(box), fill=fill, outline=outline, width=int(width*S))

    def polygon(self, points, fill):
        self.draw.polygon([(int(x*S),int(y*S)) for x,y in points], fill=fill)

    def text(self, text, x, y, size, color=INK, bold=False, spacing=1.0,
             anchor=None, stroke=0):
        font = ImageFont.truetype(BOLD if bold else FONT, int(size*S))
        self.draw.text((int(x*S),int(y*S)), text, fill=color, font=font,
                       anchor=anchor, spacing=int(size*spacing*S),
                       stroke_width=int(stroke*S))

    def brand(self, light=False):
        if light:
            self.rect((70,60,583,140), WHITE, 22)
        logo = Image.open(LOGO).convert('RGBA')
        logo.thumbnail((50*S,58*S), Image.Resampling.LANCZOS)
        self.image.paste(logo, (82*S,70*S), logo)
        self.text('TURKISH TRADE LAWYERS', 151, 86, 20, INK, True)
        self.text('LEGAL MONITOR', 152, 112, 12, MUTED, True)

    def eyebrow(self, label, x=80, y=215, color=BLUE):
        self.rect((x,y,x+5,y+25), color, 2)
        self.text(label.upper(), x+23,y+2,21,color,True)

    def footer(self, dark=False):
        col = '#AEC1EC' if dark else MUTED
        rule = '#4B66A6' if dark else BORDER
        self.line([(80,1264),(1000,1264)],rule,2)
        self.text('TURKISH TRADE MONITOR  /  OCT 2026',80,1284,16,col,True)
        self.text(f'{self.number:02d} / 07',1000,1284,16,col,True,anchor='ra')

    def save(self):
        output = ROOT / f'{self.number:02d}.png'
        self.image.resize((W,H),Image.Resampling.LANCZOS).save(output,optimize=True)
        return output


def cover():
    p=Page(1)
    p.polygon([(730,0),(1080,0),(1080,1350),(965,1350),(625,510)],NAVY)
    p.polygon([(904,0),(1080,0),(1080,935)],BLUE)
    for i in range(4):
        x=764+i*66
        p.line([(x,778),(x+178,420)],'#8298D3',3)
    p.brand()
    p.eyebrow('October 2026',y=326)
    p.text('TÜRKİYE',80,397,77,INK,True)
    p.text('TRADE',80,482,116,NAVY,True)
    p.text('MONITOR',80,605,102,NAVY,True)
    p.line([(80,744),(350,744)],BLUE,5)
    p.text('Six regulatory shifts',80,799,41,INK,True)
    p.text('for cross-border business',80,849,36,MUTED)
    p.rect((80,1026,547,1138),WHITE,24,outline=BORDER,width=2)
    p.text('SWIPE FOR THE ESSENTIALS',112,1067,19,NAVY,True)
    p.text('→',483,1050,52,NAVY)
    p.footer()
    return p.save()


def capital():
    p=Page(2)
    p.brand();p.eyebrow('01 / Corporate capital')
    p.text('More time to meet',80,294,55,INK,True)
    p.text('capital floors',80,358,70,NAVY,True)
    p.rect((80,480,1000,754),WHITE,28,outline=BORDER,width=2)
    p.text('DEADLINE FOR EXISTING COMPANIES',116,522,20,MUTED,True)
    p.text('31 DEC',110,568,100,NAVY,True)
    p.text('2027',633,568,100,BLUE,True)
    p.line([(114,701),(966,701)],BORDER,2)
    p.text('Capital increase and Trade Registry filings may be needed.',116,715,20,MUTED)
    p.rect((80,795,520,986),PALE,24)
    p.text('JOINT-STOCK COMPANY',109,826,19,NAVY,True)
    p.text('TRY 250,000',109,876,49,INK,True)
    p.rect((542,795,1000,986),PALE,24)
    p.text('LIMITED COMPANY',572,826,19,NAVY,True)
    p.text('TRY 50,000',572,876,49,INK,True)
    p.text('Non-public registered-capital JSC: TRY 500,000 initial capital.',83,1037,22,MUTED)
    p.footer();return p.save()


def aml():
    p=Page(3)
    p.brand();p.eyebrow('02 / Financial crime')
    p.text('AML identification',80,292,67,INK,True)
    p.text('thresholds doubled',80,366,67,NAVY,True)
    p.rect((80,486,1000,795),WHITE,30,outline=BORDER,width=2)
    p.text('GENERAL CUSTOMER IDENTIFICATION',116,519,20,MUTED,True)
    p.text('TRY 185k',116,591,54,MUTED,True)
    p.text('→',456,572,88,BLUE,True)
    p.text('TRY 370k',577,591,65,NAVY,True)
    p.line([(116,720),(963,720)],BORDER,2)
    p.text('Single or connected transactions',116,743,22,MUTED)
    p.rect((80,838,1000,1053),PALE,26)
    p.text('CRYPTO / RELEVANT ELECTRONIC TRANSFERS',112,871,19,NAVY,True)
    p.text('TRY 15k',111,928,49,MUTED,True)
    p.text('→',455,911,69,BLUE,True)
    p.text('TRY 30k',582,928,60,NAVY,True)
    p.text('Other due diligence and suspicious-transaction duties still apply.',80,1092,22,MUTED)
    p.footer();return p.save()


def digital():
    p=Page(4)
    p.brand();p.eyebrow('03 / Digital compliance')
    p.text('Two rules to revisit',80,294,68,INK,True)
    p.text('in your policies',80,370,68,NAVY,True)
    p.rect((80,495,1000,778),WHITE,28,outline=BORDER,width=2)
    p.rect((106,520,170,584),PALE,16)
    p.text('01',120,532,31,NAVY,True)
    p.text('EMPLOYEE COMMUNICATIONS',194,529,21,BLUE,True)
    p.text('Prior notice + proportionate',111,616,42,INK,True)
    p.text('monitoring are essential.',111,668,42,INK,True)
    p.rect((80,810,1000,1104),WHITE,28,outline=BORDER,width=2)
    p.rect((106,836,170,900),PALE,16)
    p.text('02',119,848,31,NAVY,True)
    p.text('SOCIAL NETWORKS',194,845,21,BLUE,True)
    p.text('Under-15 access barred;',111,932,42,INK,True)
    p.text('ages 15–17 need safeguards.',111,984,42,INK,True)
    p.text('Rules effective 1 Nov 2026; existing-account check by 31 Mar 2027.',112,1051,19,MUTED)
    p.footer();return p.save()


def ets():
    p=Page(5)
    p.brand();p.eyebrow('04 / Climate & energy')
    p.text('Türkiye’s ETS',80,300,86,NAVY,True)
    p.text('market takes shape',80,397,62,INK,True)
    p.rect((80,539,1000,948),WHITE,30,outline=BORDER,width=2)
    rows=[('01','Market operator','EPİAŞ'),('02','Core unit','1 allowance = 1 tonne CO2e'),('03','First task','Check installation scope and registry needs')]
    for i,(n,label,value) in enumerate(rows):
        y=578+i*116
        p.ellipse((112,y,170,y+58),PALE)
        p.text(n,124,y+13,25,NAVY,True)
        p.text(label.upper(),198,y+1,18,BLUE,True)
        p.text(value,198,y+31,29,INK,True)
        if i<2:p.line([(112,y+94),(968,y+94)],BORDER,2)
    p.rect((80,984,1000,1106),PALE,23)
    p.text('The framework sets market mechanics;',111,1012,29,NAVY,True)
    p.text('allowance purchases are not immediate for every business.',111,1052,24,INK)
    p.footer();return p.save()


def machinery():
    p=Page(6)
    p.brand();p.eyebrow('05 / Industrial products')
    p.text('Machinery rules',80,291,70,INK,True)
    p.text('align with EU 2023/1230',80,371,52,NAVY,True)
    p.rect((80,503,1000,778),NAVY,28)
    p.text('MOST PROVISIONS APPLY',113,540,22,'#C8D7FC',True)
    p.text('20 JAN',111,596,90,WHITE,True)
    p.text('2027',627,596,90,'#AFC2FF',True)
    p.text('TRANSITIONAL EXCEPTIONS REMAIN',113,723,18,'#C8D7FC',True)
    p.text('Review before placing products on the market:',80,836,30,INK,True)
    items=['Technical files and risk assessments','Importer / representative responsibilities','Conformity assessment routes']
    for i,item in enumerate(items):
        y=909+i*67
        p.ellipse((81,y+3,112,y+34),BLUE)
        p.text('✓',88,y+3,24,WHITE,True)
        p.text(item,135,y,29,INK)
    p.footer();return p.save()


def close():
    p=Page(7,True)
    p.brand(light=True)
    p.text('Dates for your',80,223,65,WHITE,True)
    p.text('compliance calendar',80,299,65,WHITE,True)
    p.line([(80,411),(1000,411)],'#6E87C5',2)
    dates=[('30 NOV 2026','E-tax registration for covered existing taxpayers'),
           ('18 DEC 2026','Relevant unlicensed generator connection applications'),
           ('20 JAN 2027','Most new machinery safety provisions'),
           ('31 DEC 2027','Existing-company minimum capital deadline')]
    for i,(date,desc) in enumerate(dates):
        y=456+i*138
        p.ellipse((81,y+15,103,y+37),'#91ABF3')
        if i<3:p.line([(92,y+37),(92,y+154)],'#5672B7',3)
        p.text(date,132,y,30,'#C9D8FF',True)
        p.text(desc,132,y+46,28,WHITE)
    p.rect((80,1056,1000,1193),WHITE,28)
    p.text('READ THE FULL OCTOBER MONITOR',111,1082,21,NAVY,True)
    p.text('turkishtradelawyers.com/monitor-oct-2026.html',111,1128,24,INK)
    p.text('General information only; not legal advice.',80,1228,18,'#B5C7EF')
    p.footer(dark=True);return p.save()


def main():
    ROOT.mkdir(parents=True,exist_ok=True)
    paths=[fn() for fn in (cover,capital,aml,digital,ets,machinery,close)]
    ims=[Image.open(path).convert('RGB') for path in paths]
    ims[0].save(ROOT/'turkish-trade-monitor-oct-2026-carousel.pdf',save_all=True,
                append_images=ims[1:],resolution=108.0,quality=95)
    # Compact contact sheet for fast visual QA and a user preview.
    sheet=Image.new('RGB',(3*360+4*22,3*450+4*22),'#E9EDF4')
    for i,im in enumerate(ims):
        small=im.resize((360,450),Image.Resampling.LANCZOS)
        sheet.paste(small,(22+(i%3)*382,22+(i//3)*472))
    sheet.save(ROOT/'preview.png',optimize=True)
    print('\n'.join(str(p) for p in paths))


if __name__=='__main__':main()

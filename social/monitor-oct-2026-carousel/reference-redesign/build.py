"""Five square slides based on the supplied visual reference, using Inter."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, JpegImagePlugin

HERE = Path(__file__).resolve().parent
FONT = HERE.parent / 'Inter-variable.ttf'
LOGO = Path('/Users/busraocak/Desktop/TTL /TTL Video/logo-bg-remove.png')
W = H = 1080
S = 2
NAVY = '#1D2E61'
NAVY_2 = '#1E3A8A'
BLUE = '#557DB4'
BLUE_LIGHT = '#A7BBDD'
BG = '#EDF2F8'
CARD = '#FFFFFF'
TEXT = '#1B2D5E'
BODY = '#354154'
MUTED = '#768FB8'


def font(size, weight=400):
    f = ImageFont.truetype(str(FONT), int(size*S))
    f.set_variation_by_axes([14, weight])
    return f


class Slide:
    def __init__(self, number, dark=False):
        self.number = number
        self.dark = dark
        self.im = Image.new('RGB', (W*S, H*S), NAVY if dark else BG)
        self.d = ImageDraw.Draw(self.im)
        if not dark:
            self.box(0, 0, W, 190, NAVY)

    def box(self, x1,y1,x2,y2,fill,r=0):
        self.d.rounded_rectangle((x1*S,y1*S,x2*S,y2*S),radius=r*S,fill=fill)

    def line(self, xy, fill, width=2):
        self.d.line([(x*S,y*S) for x,y in xy],fill=fill,width=width*S)

    def circ(self,x,y,r,fill):
        self.d.ellipse(((x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S),fill=fill)

    def txt(self,s,x,y,size=28,color=TEXT,weight=400,anchor=None):
        self.d.text((x*S,y*S),s,font=font(size,weight),fill=color,anchor=anchor)

    def card(self,x,y,w,h):
        self.box(x,y+7,x+w,y+h+7,'#DCE4F0',8)
        self.box(x,y,x+w,y+h,CARD,8)

    def logo(self):
        # The supplied mark replaces both the reference's symbol and its wordmark.
        self.box(50,30,151,137,CARD,13)
        im=Image.open(LOGO).convert('RGBA')
        im.thumbnail((69*S,77*S),Image.Resampling.LANCZOS)
        ox=(101*S-im.width//2)
        oy=(84*S-im.height//2)
        self.im.paste(im,(ox,oy),im)

    def header(self,label,icon):
        self.logo()
        self.txt(label.upper(),179,82,20,BLUE_LIGHT,700)
        self.circ(967,91,51,BLUE)
        self.txt(icon,967,91,24,NAVY,800,anchor='mm')

    def footer(self):
        c='#879BC1' if self.dark else MUTED
        self.txt('OCTOBER 2026  ·  TURKISH TRADE MONITOR',51,1019,16,c,500)
        self.txt(f'{self.number} / 5',1027,1019,16,c,500,anchor='ra')

    def save(self):
        p=HERE/f'{self.number:02d}.png'
        self.im.resize((W,H),Image.Resampling.LANCZOS).save(p,optimize=True)
        return p


def cover():
    s=Slide(1,True)
    s.logo()
    for i in range(4):
        x=784+i*69
        s.line([(x,0),(x-220,332)],BLUE,20)
    s.txt('OCTOBER  |  REGULATORY MONITOR',51,319,21,BLUE_LIGHT,600)
    s.txt('Türkiye’s',50,406,76,CARD,700)
    s.txt('Trade Monitor',50,495,76,CARD,700)
    s.line([(52,614),(164,614)],BLUE,5)
    s.txt('Six shifts for cross-border businesses',52,671,29,BLUE_LIGHT,400)
    s.txt('operating in or with Türkiye.',52,714,29,BLUE_LIGHT,400)
    s.txt('Swipe for the essentials',51,907,25,CARD,600)
    s.txt('→',339,892,48,CARD,500)
    s.footer()
    return s.save()


def corporate():
    s=Slide(2)
    s.header('Corporate & financial', '01')
    s.txt('Capital and AML thresholds',51,248,49,TEXT,700)
    s.txt('Three figures to update in your compliance plan.',51,326,25,BODY)

    s.card(50,413,980,164)
    s.circ(111,492,28,BG)
    s.txt('✓',111,489,29,NAVY,700,anchor='mm')
    s.txt('31 DEC 2027',161,438,31,TEXT,700)
    s.txt('Existing companies: minimum capital deadline',161,482,24,BODY)
    s.txt('JSC TRY 250,000  ·  LLC TRY 50,000',161,521,21,MUTED,500)

    s.card(50,599,980,164)
    s.circ(111,679,28,BG)
    s.txt('↑',111,675,30,NAVY,700,anchor='mm')
    s.txt('TRY 370,000',161,626,31,TEXT,700)
    s.txt('General customer-identification threshold',161,668,24,BODY)
    s.txt('Increased from TRY 185,000',161,708,21,MUTED,500)

    s.card(50,785,980,164)
    s.circ(111,865,28,BG)
    s.txt('↑',111,861,30,NAVY,700,anchor='mm')
    s.txt('TRY 30,000',161,811,31,TEXT,700)
    s.txt('Relevant crypto and electronic-transfer threshold',161,854,23,BODY)
    s.txt('Increased from TRY 15,000; other AML duties still apply',161,893,21,MUTED,500)
    s.footer()
    return s.save()


def digital():
    s=Slide(3)
    s.header('Digital compliance', '02')
    s.txt('People and platforms',51,248,51,TEXT,700)
    s.txt('Privacy and age checks move into focus.',51,328,25,BODY)

    s.card(50,401,980,232)
    s.txt('15',83,447,92,TEXT,700)
    s.line([(263,438),(263,590)],BG,3)
    s.txt('UNDER-15 ACCESS',300,445,28,TEXT,700)
    s.txt('Social-network services may not be offered to',300,491,23,BODY)
    s.txt('children under 15; ages 15–17 need safeguards.',300,528,23,BODY)
    s.txt('Principal rules effective 1 Nov 2026',300,579,20,MUTED,500)

    s.card(50,659,980,137)
    s.txt('01',81,686,23,BLUE,700)
    s.txt('Employee communications',151,680,27,TEXT,700)
    s.txt('Monitoring needs specific prior notice and proportionality.',151,727,22,MUTED)

    s.card(50,822,980,137)
    s.txt('02',81,849,23,BLUE,700)
    s.txt('Existing social-media accounts',151,843,27,TEXT,700)
    s.txt('At least one age check is due by 31 Mar 2027.',151,890,22,MUTED)
    s.footer()
    return s.save()


def industry():
    s=Slide(4)
    s.header('Climate & market access', '03')
    s.txt('Three shifts to track',51,248,51,TEXT,700)

    entries=[
        ('1','Türkiye’s ETS market framework',
         'EPİAŞ will operate the market; covered installations',
         'should prepare registry and emissions-data work.'),
        ('2','Machinery safety: EU-aligned rules',
         'Most substantive provisions apply 20 Jan 2027.',
         'Review files, importer roles and conformity routes.'),
        ('3','Unlicensed generation controls',
         'Relevant generators face remote-control rules.',
         'Connection-agreement applications: 18 Dec 2026.'),
    ]
    for i,(n,title,l1,l2) in enumerate(entries):
        y=357+i*205
        s.card(50,y,980,176)
        s.circ(112,y+57,31,NAVY)
        s.txt(n,112,y+54,25,CARD,700,anchor='mm')
        s.txt(title,161,y+26,29,TEXT,700)
        s.txt(l1,161,y+77,22,MUTED)
        s.txt(l2,161,y+113,22,MUTED)
    s.footer()
    return s.save()


def insight():
    s=Slide(5)
    s.header('TTL insight', '04')
    s.txt('What to prioritise now',51,245,50,TEXT,700)
    cards=[
        (50,344,'Corporate records','Check capital levels and plan', 'shareholder / registry steps.'),
        (550,344,'AML workflows','Update thresholds across', 'onboarding and monitoring.'),
        (50,563,'Digital safeguards','Refresh employee notices', 'and platform age controls.'),
        (550,563,'Industry readiness','Check ETS scope and', 'machinery technical files.'),
    ]
    for x,y,head,l1,l2 in cards:
        s.card(x,y,480,190)
        s.txt(head,x+31,y+33,25,TEXT,700)
        s.txt(l1,x+31,y+85,21,MUTED)
        s.txt(l2,x+31,y+122,21,MUTED)
    s.box(50,796,1030,942,NAVY_2,9)
    s.txt('Read Turkish Trade Monitor',80,827,34,CARD,700)
    s.txt('October 2026',80,874,30,BLUE_LIGHT,600)
    s.txt('→',965,856,53,CARD,500,anchor='mm')
    s.txt('General information only. This is not legal advice.',51,968,17,MUTED)
    s.footer()
    return s.save()


def main():
    HERE.mkdir(parents=True,exist_ok=True)
    paths=[f() for f in (cover,corporate,digital,industry,insight)]
    images=[Image.open(p).convert('RGB') for p in paths]
    images[0].save(HERE/'turkish-trade-monitor-oct-2026-inter.pdf',
                   save_all=True,append_images=images[1:],resolution=108,quality=95)
    preview=Image.new('RGB',(3*360+4*22,2*360+3*22),'#DEE5F0')
    for i,im in enumerate(images):
        preview.paste(im.resize((360,360),Image.Resampling.LANCZOS),
                      (22+(i%3)*382,22+(i//3)*382))
    preview.save(HERE/'preview.png',optimize=True)
    print('\n'.join(str(p) for p in paths))


if __name__=='__main__':
    main()

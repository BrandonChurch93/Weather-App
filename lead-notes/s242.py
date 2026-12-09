import subprocess, sys, os, shutil
from PIL import Image
A='/home/user/.perplexity/attachments/'
rows=[
 ('/tmp/j33/desktop-stack.png','join33-desktop',"Join 33's frozen tree on Desktop Now under approved Desktop 01, one cream body in rounder glass for a nest of lit lobes, pucks for thin plates"),
 ('/tmp/j33/closeup-stack.png','join33-closeup',"Join 33's frozen tree, the close-up under approved Rain With a Rainbow, a smooth mass for curling vapour, thin rain, no ridge of crowns"),
 ('/tmp/j33/ipad.jpg','join33-ipad',"Join 33's frozen tree on iPad Now, ours left of approved iPad 01, the ring's tube a thin band, the cloud smaller in it, the sea darker"),
 ('/tmp/j33/iphone.jpg','join33-iphone',"Join 33's frozen tree on iPhone Now, ours left of approved iPhone 01, a darker sea, smaller week icons, the ring's tube thin"),
 (A+'4f88bd2abbf94a56816994c5f4d20860/Weather App - Stage Now week row approved 01 over the frozen tip frames 240 and 0 Desktop 1 to 1 - 2280.jpg','stage-week-row',"Stage's ruler, the week row at half size, approved over the frozen tree at frames 240 and 0, flat orange balls, plain pucks, clouds 14 px high"),
 (A+'64674eb459424070bffeafc129f75d55/p3_desktop.jpg','family-rays-p3',"Family's lab, FRI's rays cell p_3 at 3x beside approved, rays on the rim, thorn points for blunt ends, a blunter end being drawn, lab only"),
 (A+'a18d89d5ba934ae6b38da9597659c5a7/l1dome.jpg','vapour-l1b-dome',"Vapour's lab cell L1b under the dome at 3x, the ladder of rungs gone, a faint chevron and a new seam elsewhere, not a head, lab only"),
 (A+'0f85e4d8ac564d488c49fa7f122ca95a/water-lab-rainbow-ripples-ipad-now-frame-240-left-sea-approved-ipad-01-beside-base-and-cells-rr6-rr7-rr8-1-to-1.jpg','water-rr6-8',"Water's lab, rainbow's ripples on iPad at 1 to 1, approved, base, rr6 to rr8, hard pink outlines for soft rose faces, none stands, lab only"),
]
stamp=sys.argv[1]
os.chdir('/home/user/workspace/Weather-App')
for src,slug,cap in rows:
    im=Image.open(src).convert('RGB')
    tmp='/tmp/s242-'+slug+'.png'
    if im.width<1200:
        c=Image.new('RGB',(1200,im.height),(13,13,18)); c.paste(im,((1200-im.width)//2,0)); c.save(tmp)
    else:
        im.save(tmp)
    dst='out/status/%s-%s.jpg'%(stamp,slug)
    r=subprocess.run(['python3','/tmp/statuspic.py',tmp,dst,cap],capture_output=True,text=True)
    print((r.stdout+r.stderr).strip()[-160:], len(cap))
    if r.returncode==0:
        shutil.copy(dst,'/home/user/workspace/share/s242/Weather App - Status - '+cap+'.jpg')

"""Palimpsest • procedural score, stereo, 150s. Python / numpy / scipy / ffmpeg."""
import numpy as np, subprocess
from scipy import signal
R=44100
rng=np.random.default_rng(318)
u=rng.uniform
mix=np.zeros((150*R,2),'f')
wet=np.zeros(len(mix),'f')
def time(d): return np.arange(round(d*R))/R
def noise(t,lo,hi):
    return signal.sosfilt(signal.butter(2,[lo,hi],'bandpass',fs=R,output='sos'),rng.normal(size=len(t)))*np.sqrt(R/(2*(hi-lo)))
def ramp(x):return .5-.5*np.cos(np.pi*np.clip(x,0,1))
def emit(s,x,pan=0,send=.35):
    i=round(s*R)
    a=mix[i:i+len(x)]
    y=x[:len(a)]*ramp((len(x)-np.arange(len(a)))/(R*.009))
    a[:,0]+=y*np.sqrt(1-pan)
    a[:,1]+=y*np.sqrt(1+pan)
    wet[i:i+len(y)]+=send*y
def phase(n,t):return 2*np.pi*440*2**((n-69)/12)*t
sin=np.sin
def bell(s,n,g,d=5,pan=0,rev=False):
    t=time(d)
    p=phase(n,t)
    x=sum(a*sin(p*k*(1+.00023*k*k)+.1*k)*np.exp(-t*(2.7+k**1.32)/d) for k,a in enumerate([0,1,.4,.19,.06,.08,.025,.012]) if k)
    x+=.21*sin(p*1.003)*np.exp(-4*t/d)+.085*noise(t,300,3400)*np.exp(-60*t)
    x*=g*ramp(t/.023)*ramp((d-t)/.35)
    emit(s,x[::-1] if rev else x,pan,.8)
def bow(s,n,g,d,attack):
    t=time(d)
    env=g*ramp(t/attack)*ramp((d-t)/min(3,d*.5))
    for pan in [-.72,.72]:
        p=phase(n,t)*u(.9965,1.0035)+u(0,6)+.32*sin(t*u(2,4))+.07*sin(t*u(24,33))
        x=sin(p)+.32*sin(2*p)+.19*sin(3*p)+.11*sin(4*p)+.07*sin(5*p)
        emit(s,env*x*(.84+.16*sin(t*u(1,3)+u(0,6))),pan,.32)
def hit(s,g,d=4):
    t=time(d)
    p=2*np.pi*(36.7*t+6*(1-np.exp(-23*t))+5*(1-np.exp(-1.2*t)))
    x=(sin(p)+.29*sin(2*p)+.13*sin(3*p)+noise(t,42,160)*.21)*np.exp(-5*t/d)
    x+=noise(t,400,5000)*.16*np.exp(-60*t)
    emit(s,g*x*ramp(t/.003))
def sweep(s,d,g,lo,hi):
    t=time(d)
    for pan in (-.8,.8):emit(s,noise(t,lo,hi)*g*(t/d)**2*ramp((d-t)/.045),pan)
# Wet avenue. Tyres and a motor passing a fixed microphone.
for s,d in [(0,25),(130,16)]:
    t=time(d)
    for pan in [-.92,.92]:
        x=.013*noise(t,2700,11600)+.022*noise(t,170,1250)+.036*noise(t,43,140)
        emit(s,x*ramp(t/3)*ramp((d-t)/(1.55 if s==0 else 5)),pan,.04)
    for i in range(500):
        b=u(.3,d-.2)
        t=time(.063)
        emit(s+b,noise(t,2000,6300)*np.exp(-90*t)*u(.005,.032)*ramp((d-b)/3),u(-1,1),.08)
for s,side in [(2,1),(10,-1),(16,1),(132,-1)]:
    t=time(8)
    dist=np.sqrt(1+(t-4)**2*2.6)
    p=2*np.pi*u(80,110)*(t-.045*dist)
    x=(.036*sin(p)+.018*sin(p*2)+.044*noise(t,240,2100))/dist**1.5
    for k in [-1,1]:emit(s,x*ramp(t)*ramp(8-t)*ramp(1+k*(t-4)/3),side*k*.92,.1)
# Sustained harmony. The open fifth fractures into close intervals.
D=[38,45,53,64,69]; B=[34,41,53,62,69]; G=[31,43,50,58,65]; A=[33,45,52,58,64]
for s,d,ch,g in [(0,15,D,.063),(11,14,B,.068),(26,18,[38,57,64,65,76],.028),(39,12,A,.053),(45,11,D,.073),(53,11,B,.077),(61,10,G,.08),(68,8,A,.055),(73,12,[38,50,57,64,76],.043),(82,14,A,.064),(93,10,D,.092),(101,7,B,.104),(105,7,G,.109),(109,6,A,.11),(113,5,[33,40,52,58,64,70,76],.113),(117,6,[26,38,45,53,64,69,76],.135),(127,11,B,.052),(134,12,[38,45,54,64,69],.058),(142,8,[38,45,54,61,76],.037)]:
    for j,n in enumerate(ch):bow(s+u(0,.22),n,g*[1,.73,.46,.34,.26,.21,.16][j],d,min(d*.34,3))
for s,n in [(4,69),(5.5,76),(8,77),(12,62),(13.5,69),(16,76),(19,72),(21,69),(24.93,81),(29,79),(34,76),(38,77),(44.97,62),(53,65),(61,58),(69,57),(125,81),(127,76),(129,77),(133,69),(134.5,76),(137,78),(141,74),(143,62),(143.035,81)]:
    bell(s,n,.105 if n<75 else .073,6,u(-.34,.34))
for s,n in [(22,81),(31,76),(42,62),(67,57),(92,69),(140,81)]:bell(s,n,.056,3,.3,True)
for s,g in [(25,.23),(45,.48),(53,.34),(61,.4),(70,.28),(95,.6),(103,.56),(107,.54),(111,.62),(115,.5),(117,.87),(143,.21)]:hit(s,g,5)
for end,d,g in [(25,2,.035),(45,4,.064),(70,3,.078),(95,6,.089),(103,2,.067),(111,3,.075),(117,6,.15),(122,3,.07),(143,2,.037)]:
    sweep(end-d,d,g,80,730)
    sweep(end-d,d,g*.48,1300,9200)
# The city becomes a clock. Reflected taps alternate stereo positions.
for i in range(176):
    s=29+i*.5+.021*np.sin(i*.59)
    if s<45 and i%4:continue
    t=time(.24)
    x=(noise(t,1400,7600)*np.exp(-120*t)+sin(phase(91,t))*np.exp(-63*t))*.028
    emit(s,x,.5*(-1)**(i//4),.6)
    emit(s+.375,x*.38,-.65*(-1)**(i//4))
    if s>=45:
        if i%4 in [0,3] or s>=95:hit(s,.113 if i%4==0 else .056,1)
        if s>=70:
            n=[62,69,76,77,81,76,69,65,62,69,76,81,84,81,76,69][i%16]
            bell(s,n,.036+.009*sin(i*.39),2.1,.42*(-1)**i)
            if s>=87:bell(s+.25,n+12,.021,1.5,u(-.83,.83))
            if s>=103:bell(s+.125,n-12,.043,1.3,u(-.83,.83))
for i in range(490):
    s=95+27*np.sqrt(u())
    bell(s,u(74,109),u(.003,.023),u(.06,.36),u(-1,1))
# Legato answer to the stopped clock. The gesture returns in reverse.
for start,notes in [(23,[69,67,64,65]),(48,[62,65,69,72]),(76,[64,65,69,67]),(126,[65,64,67,69])]:
    for j,n in enumerate(notes):
        bow(start+[0,2.65,5.3,8.45][j],n,.024 if j!=2 else .033,5.2,1.33)
# Rain bed stretches past the halt, low-passed as the camera changes focus.
for pan in [-.73,.73]:
    t=time(10)
    emit(21,.031*noise(t,90,680)*ramp(t/3)*ramp((10-t)/6),pan,.52)
# Diffuse room response plus discrete early reflections.
t=time(4.5)
for channel in range(2):
    ir=noise(t,130,5800)*np.exp(-1.32*t)*ramp(t/.065)
    ir*=.86/np.linalg.norm(ir)
    for delay in [.071,.136,.375,.75]:ir[int((delay+.011*channel)*R)]+=.22
    mix[:,channel]+=signal.oaconvolve(wet,ir.astype('f'))[:len(mix)]
t=time(150)
mix*=((ramp((124-t)/2.5)+ramp((t-124.99)/.01))*ramp((150-t)/3))[:,None]
mix=np.tanh(mix*1.22)*.88
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-c:a','aac','-b:a','192k','-movflags','+faststart','score.m4a'],input=mix.astype('<f4').tobytes(),check=True)

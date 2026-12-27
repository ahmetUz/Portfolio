"""Quatre ambiances de tunnel en boucle parfaite. La dernière est celle du site : elle est rangée dans src/sons/ambiance.mp3.

    pip install numpy scipy, et ffmpeg installé
    python3 ambiances.py

Tout est écrit en rond : ce qui dépasse la fin revient au début.
"""
import os
import numpy as np, subprocess, wave
from scipy.signal import butter, sosfilt
SR=44100
rng=np.random.default_rng(7)
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':10} # B = si bémol
hz=lambda n:440*2**((N[n[0]]+12*(int(n[1:])+1)-69)/12)
def poser(L,t,s,g=1.,pan=0.):
    i=(int(round(t*SR))+np.arange(len(s)))%L.shape[1];a=(pan+1)*np.pi/4
    np.add.at(L[0],i,s*g*np.cos(a)*1.414);np.add.at(L[1],i,s*g*np.sin(a)*1.414)
def filtre(x,f,typ='low',o=2):
    # circulaire : on filtre trois tours et on garde le dernier
    s=butter(o,f,typ,fs=SR,output='sos');return sosfilt(s,np.tile(x,3),axis=-1)[...,-x.shape[-1]:]
def salle(L,duree,sombre,pre=.02):
    # réverbération douce : du bruit dont les aigus s'éteignent plus vite que les graves
    n=int(duree*SR*1.4);t=np.arange(n)/SR;R=[]
    for c in range(2):
        b=rng.standard_normal(n);h=np.zeros(n)
        for f0,f1,k in((60,400,1.),(400,1500,.62),(1500,5000,.30*sombre)):
            h+=sosfilt(butter(2,(f0,f1),'band',fs=SR,output='sos'),b)*np.exp(-6.9*t/(duree*k+.05))*k
        h*=np.minimum(1,t/.03);h=np.concatenate([np.zeros(int(pre*SR)),h]);h/=np.sqrt((h**2).sum());R.append(h)
    M=L.shape[1];return np.stack([np.fft.irfft(np.fft.rfft(L[c])*np.fft.rfft(R[c][:M],M),M) for c in range(2)])
def piano(f,v,d=6.):
    # piano feutré : peu d'aigus, deux cordes à peine désaccordées, une fin qui traîne
    t=np.arange(int(d*SR))/SR;y=np.zeros_like(t)
    for k in range(1,15):
        fk=k*f*np.sqrt(1+.00035*k*k)
        if fk>5200:break
        a=k**-1.15*np.exp(-fk/(900+900*v))*abs(np.sin(np.pi*k/7.6)+.12);tau=1.5*(262/f)**.45/(1+.30*k)
        e=.80*np.exp(-t/tau)+.20*np.exp(-t/(tau*3.4))
        for ds in(-.35,.4):y+=a*e*np.sin(2*np.pi*fk*2**(ds/1200)*t+rng.uniform(0,.4))*.5
    at=int(.011*SR);y[:at]*=.5-.5*np.cos(np.pi*np.arange(at)/at);q=int(.6*SR);y[-q:]*=.5+.5*np.cos(np.pi*np.arange(q)/q)
    m=int(.09*SR);b=sosfilt(butter(2,190,fs=SR,output='sos'),rng.standard_normal(m))*np.exp(-np.arange(m)/SR/.018);y[:m]+=b*.10*v
    return y*v
def kalimba(f,v):
    t=np.arange(int(2.6*SR))/SR;y=np.sin(2*np.pi*f*t)*np.exp(-t/(.85*(440/f)**.4))+.10*np.sin(2*np.pi*2*f*t)*np.exp(-t/.30)+.055*v*np.sin(2*np.pi*5.42*f*t)*np.exp(-t/.045)
    at=int(.004*SR);y[:at]*=np.arange(at)/at;q=int(.3*SR);y[-q:]*=np.linspace(1,0,q);return y*v
def nappe(f,d,mont,desc,doux):
    # voix chaude : trois instruments presque à l'unisson, qui montent et redescendent lentement
    n=int((d+desc)*SR);t=np.arange(n)/SR;e=np.minimum(1,t/mont);e=.5-.5*np.cos(np.pi*e);r=np.clip((d+desc-t)/desc,0,1);e*=.5-.5*np.cos(np.pi*r);S=[]
    for ds in(-5,0,6):
        ph=2*np.pi*f*2**(ds/1200)*t+.9*np.sin(2*np.pi*rng.uniform(.10,.22)*t+rng.uniform(0,6));y=0
        for k in range(1,9):
            if k*f<2600:y=y+k**-1.5*np.exp(-k*f/doux)*np.sin(k*ph+k*1.7)
        S.append(y*e)
    return S
def accords(L,A,T,g,doux,mont=2.6,desc=3.4):
    for i,ac in enumerate(A):
        for j,n in enumerate(ac):
            for s,p in zip(nappe(hz(n),T,mont,desc,doux),(-.6,0,.6)):poser(L,i*T,s,g*(1. if j else .9)/len(ac),p)
# des accords qui vont avec les notes que le site joue déjà (ré fa sol la do)
AC=[['F2','C3','A3','D4','G4'],['D2','A2','F3','C4','G4'],['B1','F2','D3','A3','C4'],['C2','G2','D3','F3','A3']]
def finir(nom,mix,titre):
    mix=filtre(mix,32,'high');r=np.sqrt((mix**2).mean());mix=mix*(10**(-21/20)/r);c=np.abs(mix).max()
    if c>.8:mix=np.tanh(mix/.8*1.0)*.8
    M=mix.shape[1];np.save(nom+'.npy',mix.astype(np.float32))
    # à l'écoute : un tour complet, puis le début du suivant pour entendre le raccord
    n=M+int(8*SR);e=np.tile(mix,2)[:,:n].copy();a=int(1.5*SR);z=int(4*SR);e[:,:a]*=np.linspace(0,1,a)**1.5;e[:,-z:]*=np.linspace(1,0,z)**1.5
    w=wave.open(nom+'.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((e.T*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',nom+'.wav','-c:a','libmp3lame','-b:a','192k','-metadata','title='+titre,titre+'.mp3'],check=True)
    saut=np.abs(mix[:,0]-mix[:,-1]).max();sp=np.abs(np.fft.rfft(mix.mean(0)))**2;fr=np.fft.rfftfreq(M,1/SR);p=lambda a,b:round(100*sp[(fr>=a)&(fr<b)].sum()/sp.sum(),1)
    print(titre,'|',round(M/SR,1),'s | crête',round(float(np.abs(mix).max()),2),'| raccord',round(float(saut),4),'| graves<120',p(0,120),'% médium',p(120,1000),'% aigus>1k',p(1000,8000),'%')
# ---- le tunnel : un écho long entre les parois, des gouttes de loin en loin, l'eau qui clapote par vagues
def tunnel(x,duree=5.2):
    M=x.shape[1];e=np.zeros_like(x)
    for k,(d,g) in enumerate(((.113,.42),(.197,.34),(.331,.27),(.487,.20),(.702,.14))): # premiers rebonds, d'un mur à l'autre
        e+=np.roll(filtre(x[::-1] if k%2 else x,2600-k*330),int(d*SR),axis=1)*g
    return salle(x+e*.8,duree,1.15,.045)*.85+e*.30
def gouttes(M,n,fort,graine):
    r=np.random.default_rng(graine);G=np.zeros((2,M));D=M/SR
    for i in range(n):
        t=(i*D/n+r.uniform(-.35,.35)*D/n)%D;f=hz(r.choice(['D5','F5','G5','A5','C6','D6']));u=np.arange(int(.5*SR))/SR
        y=np.sin(2*np.pi*f*(u-.010*np.exp(-u/.016)))*np.exp(-u/.075)*np.minimum(1,u/.002);p=r.uniform(-.8,.8);v=r.uniform(.35,1)*fort;poser(G,t,y,v,p)
        if r.random()<.5:poser(G,(t+r.uniform(.14,.24))%D,y,v*.35,p)
    return G
def clapotis(M,vagues,graine):
    # de l'eau, pas du souffle : des centaines de petites bulles, plus serrées au passage de chaque vague
    r=np.random.default_rng(graine);G=np.zeros((2,M));D=M/SR
    for w in range(vagues):
        c=(w+.5+r.uniform(-.18,.18))*D/vagues;p0=r.uniform(-.5,.5)
        for _ in range(110):
            t=(c+r.normal(0,.85))%D;f=np.exp(r.uniform(np.log(260),np.log(1150)));d=r.uniform(.012,.045)*(500/f)**.4;u=np.arange(int(.22*SR))/SR
            poser(G,t,np.sin(2*np.pi*f*u*(1+u*r.uniform(.4,2.2)))*np.exp(-u/d)*np.minimum(1,u/.004),r.uniform(.15,1)**2,np.clip(p0+r.normal(0,.35),-1,1))
    return filtre(G,2200)
# ---- 1. un piano, loin dans le tunnel
T=8.;L=np.zeros((2,int(32*SR)));PN=np.zeros_like(L);accords(L,AC,T,.30,620);M_=L.shape[1]
P=[(0,'F2',.55),(1,'C3',.40),(2,'A3',.38),(3,'C5',.62),(4.5,'A4',.50),(6,'G4',.46),
   (8,'D2',.55),(9,'A2',.40),(10,'F3',.38),(12,'A4',.58),(13.5,'D5',.60),(15,'C5',.42),
   (16,'B1',.55),(17,'F2',.40),(18,'D3',.38),(19,'C5',.56),(20.5,'A4',.50),(22,'F4',.44),
   (24,'C2',.52),(25,'G2',.40),(26,'D3',.36),(27,'G4',.50),(28.5,'A4',.54),(30.5,'F4',.40)]
for t,n,v in P:poser(PN,t+rng.uniform(0,.028),piano(hz(n),v),1.,np.clip((hz(n)-330)/900,-.35,.4))
PN=filtre(PN,3400);G=gouttes(M_,7,.10,3);W=clapotis(M_,4,5)
finir('1',L*.40+PN*.34+G*.5+W*.010+tunnel(PN*.62+L*.25+G*1.5+W*.022)*.62,'1 Piano dans le tunnel')
# ---- 2. le tunnel lui-même : l'eau, les gouttes, un accord qui respire
L=np.zeros((2,int(40*SR)));accords(L,AC,10.,.42,560,3.8,5.);M_=L.shape[1];G=gouttes(M_,19,.17,11);W=clapotis(M_,6,12)
finir('2',L*.72+G*.45+W*.028+tunnel(L*.42+G*1.7+W*.055,6.2)*.62,'2 Eau et echo')
# ---- 3. des lames qu'on pince, et leur écho
B=60/66;L=np.zeros((2,int(round(32*B*SR))));accords(L,AC,8*B,.30,560,2.2,3.);K=np.zeros_like(L);M_=L.shape[1]
M=[[(0,'F4',.7),(1.5,'C5',.5),(2.5,'A4',.55),(4,'D5',.62),(6.5,'G4',.45)],[(0,'D4',.7),(1.5,'A4',.5),(2.5,'C5',.52),(4,'F5',.60),(5.5,'D5',.42)],
   [(0,'F4',.66),(1.5,'D5',.5),(2.5,'C5',.52),(4,'A4',.58)],[(0,'G4',.66),(1.5,'D5',.48),(2.5,'C5',.5),(4,'A4',.55),(6.5,'C5',.36)]]
for i,m in enumerate(M):
    for t,n,v in m:
        y=kalimba(hz(n),v);q=(i*8+t)*B+rng.uniform(0,.02);p=rng.uniform(-.4,.4);poser(K,q,y,1.,p)
        for e,g in((1.5,.30),(3,.14)):poser(K,q+e*B,y,g,-p*1.6)
K=filtre(K,3800);G=gouttes(M_,6,.08,21);W=clapotis(M_,4,22)
finir('3',L*.50+K*.17+G*.4+W*.010+tunnel(K*.44+L*.26+G*1.4+W*.022,4.6)*.60,'3 Petites notes et echo')
# ---- 4. celle du site : aucune note, pour laisser la place aux sons de la page. Un souffle grave et chaud, l'eau, l'écho
D4=48.;L=np.zeros((2,int(D4*SR)));M_=L.shape[1]
# des accords très graves et très lents, fondus l'un dans l'autre : on ne les entend pas changer
accords(L,[['F2','C3','F3','A3'],['D2','A2','F3','A3'],['B1','F2','D3','A3'],['C2','G2','C3','G3']],12.,.42,360,5.5,7.);L=filtre(L,420)
# la houle : tout respire doucement, d'un côté puis de l'autre
u=np.arange(M_)/SR;L*=np.stack([1+.16*np.sin(2*np.pi*u*4/D4),1+.16*np.sin(2*np.pi*u*4/D4+1.3)])
# des gouttes sans hauteur nette, rares et lointaines
r=np.random.default_rng(31);G=np.zeros((2,M_))
for i in range(11):
    t=(i*D4/11+r.uniform(-1.4,1.4))%D4;f=r.uniform(420,900);v=np.arange(int(.35*SR))/SR;y=np.sin(2*np.pi*f*(v+2.6*v*v))*np.exp(-v/.030)*np.minimum(1,v/.004);q=r.uniform(-.8,.8);g=r.uniform(.3,1);poser(G,t,y,g,q)
    if r.random()<.6:poser(G,(t+r.uniform(.11,.2))%D4,y,g*.4,q)
W=clapotis(M_,8,42)*1.7
finir('4',L*.95+G*.05+W*.030+tunnel(L*.40+G*.55+W*.085,6.)*.62,'4 Tunnel sans notes')
# une demi-seconde de marge de chaque côté, pour que la boucle se raccorde où qu'on la coupe
x=np.load('4.npy');print('boucle',x.shape[1],'points');m=int(.5*SR);y=(np.concatenate([x[:,-m:],x,x[:,:m]],1).T*32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-ar','24000','-c:a','libmp3lame','-b:a','48k','-map_metadata','-1','-write_xing','0',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','sons','ambiance.mp3')],input=y,check=True)

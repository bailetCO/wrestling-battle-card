# caler.py voix.m4a bloc_numero texte.txt -> instants (s) de début de chaque phrase du bloc, calés sur les pauses
import re,subprocess,sys,json
f,num,txt=sys.argv[1],int(sys.argv[2]),sys.argv[3]
T=open(txt,encoding='utf-8').read()
blocs=re.split(r'\n\[[^\]]+\]\n',T)[1:]
b=blocs[num-1].strip()
ph=[p.strip() for p in re.split(r'(?<=[.?!…»])\s+(?=[A-ZÉÀÂÇ«])',b.replace('\n',' ')) if p.strip()]
o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','silencedetect=n=-38dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',o)];en=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',o)]
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
sil=list(zip(st,en+[dur]*(len(st)-len(en))))
# parole = segments entre silences
seg=[];cur=0
for a,e in sil:
    if a>cur: seg.append((cur,a))
    cur=e
if cur<dur: seg.append((cur,dur))
tot=sum(e-a for a,e in seg)
def t_parole(x):  # x secondes de parole -> instant réel
    for a,e in seg:
        if x<=e-a: return a+x
        x-=e-a
    return dur
L=[len(p) for p in ph];S=sum(L);acc=0;res=[]
fins=[e for a,e in sil]
for i,p in enumerate(ph):
    t=t_parole(tot*acc/S)
    if i>0: t=min(fins,key=lambda e:abs(e-t)) if fins else t
    res.append([round(t,2),p]);acc+=L[i]
for i in range(1,len(res)):
    if res[i][0]<=res[i-1][0]: res[i][0]=round(res[i-1][0]+0.5,2)
print(json.dumps({'duree':round(dur,2),'phrases':res},ensure_ascii=False,indent=0))

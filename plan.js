// Alle Spielpläne. Block = [Minuten, Padel-Seiten, Personen neben dem Padelplatz].
// Letzteres als Liste (wechseln zwischen Platte und Scheibe) oder fest als {t:Tischtennis, d:Darts}.
// Blöcke: [Padel-Seiten, Personen neben dem Padelplatz (Reihenfolge bestimmt die Duelle)]
const M={
4:{A:{t:"Padel-Doppel, dazwischen kurze Duelle",d:"Alle vier spielen Padel. Zwischen den Padelspielen gibt es 10 Minuten Tischtennis und Darts 1 gegen 1, nach 5 Minuten tauschen die Paare. Jeder spielt Padel einmal mit jedem.",l:"3 Padelspiele zu 26 Minuten",
  b:[[26,[[1,2],[3,4]],[]],[10,null,[1,2,3,4]],[26,[[1,3],[2,4]],[]],[10,null,[1,3,2,4]],[26,[[1,4],[2,3]],[]],[10,null,[1,4,2,3]]]},
 B:{t:"Padel-Einzel, Duelle parallel",d:"Zwei spielen Padel 1 gegen 1, die anderen zwei erst Tischtennis, dann Darts. Der Padelplatz ist immer belegt, das Einzel ist aber laufintensiv.",l:"3 Padelspiele zu 18 Minuten",
  b:[[1,2,3,4],[3,4,1,2],[1,3,2,4],[2,4,1,3],[1,4,2,3],[2,3,1,4]].map(([a,b,c,d])=>[18,[[a],[b]],[c,d]])}},
5:{A:{t:"Padel-Doppel mit Rundlauf zum Schluss",d:"Vier spielen Padel, einer übt so lange Darts. Jeder spielt einmal mit jedem zusammen. Danach 20 Minuten Rundlauf im Tischtennis zu fünft.",l:"4 Padelspiele zu 18 Minuten",
  b:[[[3,1],[2,4],5],[[4,5],[2,3],1],[[1,4],[2,5],3],[[5,3],[1,2],4],[[3,4],[5,1],2]].map(([a,b,c])=>[18,[a,b],[c]]).concat([[20,"Rundlauf",[1,2,3,4,5]]])},
 B:{t:"Padel-Einzel, alles parallel",d:"Zwei spielen Padel 1 gegen 1. Die anderen drei wechseln alle 7 Minuten durch: zwei Tischtennis, einer Darts.",l:"2 Padelspiele zu 22 Minuten",
  b:[[1,2,3,4,5],[3,4,5,1,2],[5,1,2,3,4],[2,3,4,5,1],[4,5,1,2,3]].map(([a,b,...c])=>[22,[[a],[b]],c])}},
6:{A:{t:"3 feste Zweierteams",d:"Jedes Team spielt Padel gegen jedes andere. Das dritte Team spielt solange untereinander, erst Tischtennis, dann Darts.",l:"2 Padelspiele zu 38 Minuten",f:[2,2,2],
  b:[[38,[[1,2],[3,4]],[5,6]],[38,[[3,4],[5,6]],[1,2]],[38,[[1,2],[5,6]],[3,4]]]},
 B:{t:"Wechselnde Partner",d:"Gleicher Ablauf, aber jedes Padelspiel mit neuem Partner. Auch die Duelle neben dem Platz zählen, gewertet wird jeder einzeln.",l:"2 Padelspiele zu 38 Minuten",
  b:[[38,[[3,5],[4,6]],[1,2]],[38,[[1,6],[2,5]],[3,4]],[38,[[1,4],[2,3]],[5,6]]]},
 C:{t:"Kurze Runden, wechselnde Partner",d:"Vier spielen Padel, die anderen zwei erst Tischtennis, dann Darts. Alle 18 Minuten gibt es neue Partner.",l:"4 Padelspiele zu 18 Minuten",
  b:[[18,[[4,3],[2,6]],[5,1]],
   [18,[[3,1],[4,6]],[2,5]],
   [18,[[1,5],[2,3]],[4,6]],
   [18,[[5,2],[1,4]],[6,3]],
   [18,[[1,2],[6,5]],[4,3]],
   [18,[[4,5],[3,6]],[2,1]]]}},
7:{A:{t:"Kurze Runden, wechselnde Partner",d:"Vier spielen Padel, zwei Tischtennis, einer Darts. Nach 15 Minuten wechseln alle gleichzeitig. Alle spielen gleich oft, nie zweimal mit demselben Padelpartner.",l:"4 Padelspiele zu 15 Minuten",
  b:[[15,[[7,5],[3,2]],{t:[[1],[6]],d:[[4]]}],
   [15,[[4,5],[6,7]],{t:[[2],[3]],d:[[1]]}],
   [15,[[3,6],[4,2]],{t:[[1],[7]],d:[[5]]}],
   [15,[[7,1],[6,5]],{t:[[2],[4]],d:[[3]]}],
   [15,[[5,2],[1,4]],{t:[[3],[7]],d:[[6]]}],
   [15,[[2,1],[3,4]],{t:[[5],[6]],d:[[7]]}],
   [15,[[1,6],[7,3]],{t:[[5],[4]],d:[[2]]}]]}},
8:{A:{t:"4 feste Zweierteams",d:"Zwei Teams spielen Padel. Die anderen beiden duellieren sich an Platte und Scheibe und tauschen nach 14 Minuten. Jedes Team trifft auf zwei der drei anderen.",l:"2 Padelspiele zu 28 Minuten",f:[2,2,2,2],
  b:[[28,[[1,2],[3,4]],[5,7,6,8]],[28,[[5,6],[7,8]],[1,3,2,4]],[28,[[1,2],[5,6]],[3,7,4,8]],[28,[[3,4],[7,8]],[1,5,2,6]]]},
 B:{t:"Wechselnde Partner",d:"Gleicher Ablauf, aber jedes Padelspiel mit neuem Partner. Gut, wenn bis zuletzt unklar ist, wer kommt.",l:"2 Padelspiele zu 28 Minuten",
  b:[[28,[[1,2],[3,4]],[5,6,7,8]],[28,[[5,6],[7,8]],[1,2,3,4]],[28,[[1,5],[3,7]],[2,8,4,6]],[28,[[2,6],[4,8]],[1,7,3,5]]]},
 C:{t:"Kurze Runden, jeder gegen jeden",d:"Vier feste Zweierteams. Zwei Teams spielen Padel, die anderen beiden Tischtennis und Darts. Nach 18 Minuten wechseln alle gleichzeitig. Jedes Team trifft auf jedes andere.",l:"3 Padelspiele zu 18 Minuten",f:[2,2,2,2],
  b:[[18,[[1,2],[3,4]],{t:[[5],[7]],d:[[6],[8]]}],
   [18,[[5,6],[7,8]],{t:[[2],[3]],d:[[1],[4]]}],
   [18,[[1,2],[5,6]],{t:[[4],[8]],d:[[3],[7]]}],
   [18,[[3,4],[7,8]],{t:[[1],[6]],d:[[2],[5]]}],
   [18,[[1,2],[7,8]],{t:[[3],[5]],d:[[4],[6]]}],
   [18,[[3,4],[5,6]],{t:[[1],[7]],d:[[2],[8]]}]]}},
9:{A:{t:"Kurze Runden, wechselnde Partner",d:"Vier spielen Padel, zwei Tischtennis, drei Darts. Nach 11 Minuten wechseln alle gleichzeitig. Alle spielen gleich oft.",l:"4 Padelspiele zu 11 Minuten",
  b:[[11,[[3,5],[4,8]],{t:[[9],[1]],d:[[6],[7],[2]]}],
   [11,[[8,5],[9,2]],{t:[[6],[4]],d:[[3],[7],[1]]}],
   [11,[[4,2],[6,3]],{t:[[8],[7]],d:[[9],[1],[5]]}],
   [11,[[8,3],[5,7]],{t:[[1],[2]],d:[[9],[6],[4]]}],
   [11,[[8,7],[1,6]],{t:[[9],[5]],d:[[4],[3],[2]]}],
   [11,[[2,1],[9,4]],{t:[[7],[3]],d:[[6],[5],[8]]}],
   [11,[[7,1],[4,2]],{t:[[8],[6]],d:[[5],[9],[3]]}],
   [11,[[3,1],[6,9]],{t:[[4],[5]],d:[[7],[2],[8]]}],
   [11,[[5,9],[7,6]],{t:[[3],[2]],d:[[8],[4],[1]]}]]}},
10:{A:{t:"5 feste Zweierteams",d:"Zwei Teams spielen Padel. Die anderen drei wechseln alle 7 Minuten durch: zwei Teams Tischtennis-Doppel, ein Team Darts.",l:"2 Padelspiele zu 22 Minuten",f:[2,2,2,2,2],
  b:[[22,[[1,2],[3,4]],[5,6,7,8,9,10]],[22,[[5,6],[7,8]],[1,2,3,4,9,10]],[22,[[9,10],[1,2]],[3,4,5,6,7,8]],[22,[[3,4],[5,6]],[1,2,7,8,9,10]],[22,[[7,8],[9,10]],[1,2,3,4,5,6]]]},
 B:{t:"Wechselnde Partner",d:"Gleicher Ablauf, aber jedes Padelspiel mit neuem Partner. Gewertet wird jeder einzeln.",l:"2 Padelspiele zu 22 Minuten",
  b:[[22,[[1,2],[3,4]],[5,10,6,9,7,8]],[22,[[5,6],[7,8]],[1,10,2,9,3,4]],[22,[[1,9],[3,10]],[2,8,4,6,5,7]],[22,[[2,5],[4,7]],[1,8,3,6,9,10]],[22,[[6,9],[8,10]],[1,5,2,7,3,4]]]}}};
const GAP=2;
// Abschnitte an Platte (t) und Scheibe (d) innerhalb eines Blocks
const phases=o=>{if(!Array.isArray(o))return[o];const[a,b,c,d,e,f]=o;return[[{}],[{d:[[a]]}],[{t:[[a],[b]]},{d:[[a],[b]]}],
 [{t:[[a],[b]],d:[[c]]},{t:[[b],[c]],d:[[a]]},{t:[[a],[c]],d:[[b]]}],
 [{t:[[a],[b]],d:[[c],[d]]},{t:[[c],[d]],d:[[a],[b]]}],
 [{t:[[a],[b]],d:[[c],[d],[e]]},{t:[[c],[d]],d:[[a],[b],[e]]}],
 [{t:[[a,b],[c,d]],d:[[e],[f]]},{t:[[c,d],[e,f]],d:[[a],[b]]},{t:[[a,b],[e,f]],d:[[c],[d]]}]][o.length]};
// Zeitachse in Minuten; ph = Abschnittsgrenzen
const blocks=(n,v)=>{let t=0;return M[n][v].b.map(([L,p,o])=>{const run=p=="Rundlauf",P=run?[{t:"Rundlauf"}]:phases(o),u=Math.floor(L/P.length),B={s:t,L,p:run?null:p,ph:P.map((x,i)=>({...x,a:t+i*u,e:i==P.length-1?t+L:t+(i+1)*u}))};t+=L+GAP;return B})};
const lab=(n,v)=>{const f=M[n][v].f;if(!f)return Array.from({length:n},(_,i)=>""+(i+1));return f.flatMap((s,i)=>Array.from({length:s},(_,j)=>"ABCDE"[i]+(j+1)))};
const say=(m,nm,x=" + ",y=" gegen ")=>!m?"frei":m=="Rundlauf"?"Rundlauf mit allen":m.map(s=>s.map(nm).join(x)).join(y)+(m.length==1?" allein":"");
const RULES=[
["Padel","Normale Zählweise mit 15/30/40. Beim Signal gewinnt, wer mehr Spiele hat. Steht es gleich, zählt das laufende Spiel, sonst ein letzter Ballwechsel."],
["Tischtennis","Sätze bis 11. Beim Signal gewinnt, wer mehr Sätze hat. Steht es gleich, zählt der laufende Satz, sonst ein letzter Ballwechsel."],
["Darts","Abwechselnd je 3 Darts, alle Punkte zusammenzählen. Beim Signal werft ihr so lange weiter, bis alle gleich oft dran waren. Die höchste Summe gewinnt."],
["Beim Signal","Den laufenden Ballwechsel zu Ende spielen, dann wechseln."]];
const PTS=[
["Padel","2 Punkte für jeden Sieger."],
["Tischtennis und Darts","1 Punkt für jeden Sieger, auch bei Darts zu dritt. Darts allein und Duelle im eigenen Team sind nur zum Spaß."],
["Rundlauf (nur 5 A)","1 Punkt für den Gesamtsieger."],
["Gesamtsieg","Die meisten Punkte gewinnen. Bei Gleichstand wirft jeder 3 Darts, die höhere Summe entscheidet."]];
const CHG=[
["Zählen, wer da ist","Nimm den Plan für die Zahl, die wirklich da ist, und lose erst dann aus."],
["Ungerade Zahl","Feste Zweierteams gehen nur bei 6, 8 oder 10 Personen. Sonst wechseln die Partner und jeder sammelt Punkte für sich."]];
if(typeof module!="undefined")module.exports={M,GAP,blocks,lab,say};

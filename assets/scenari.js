// Scenari della scena iniziale: Sistemi e Codice vanno in scena insieme, e quello che succede da una parte arriva dall'altra.
// La pagina definisce window.PLASTICO={D:elementi, H:[occhiello,titolo,testo]}; il motore grafico e' in plastico.js.
(function(){
if(!window.Plastico||!window.PLASTICO)return;
var ROSSO='#ff4d5e',VERDE='#4dff97',BLU='#7cc0ff',AMBRA='#ffbe4d',ROSA='#ff8fa6',PI=Math.PI,
Via=Plastico.Via,rgba=Plastico.rgba,fra=Plastico.fra,mor=Plastico.mor,caso=Plastico.caso,D=PLASTICO.D,H=PLASTICO.H,
inglese=document.documentElement.lang.slice(0,2)==='en';
var EN={
'Salta la corrente':'The power goes out','Una nuova collega':'A new colleague','Un server si ferma':'A server stops','Nasce un viaggio':'A trip is booked','Un attacco da Internet':'An attack from the Internet','Un ospite in rete':'A guest on the network','Esce una nuova versione':'A new version ships','Un errore nei dati':'An error in the data',
'Il monitor che ho sviluppato legge i dati dell’UPS e racconta il blackout in tempo reale, mentre i server restano accesi.':'The monitor I built reads the UPS data and follows the blackout live, while the servers stay on.',
'Con Samba User Manager utenti e permessi si gestiscono da una pagina: il server li applica subito alle cartelle.':'With Samba User Manager, users and permissions are managed from one page: the server applies them to the folders right away.',
'HomeLab Address Manager raccoglie tutti i servizi in una pagina e mostra quali rispondono e quali no.':'HomeLab Address Manager gathers every service on one page and shows which ones respond and which don’t.',
'BusItinera unisce ufficio, sede remota e autisti. Il viaggio si inserisce una volta sola.':'BusItinera connects the office, the remote site and the drivers. A trip is entered only once.',
'Le regole di sicurezza si scrivono in codice: restano documentate e il firewall le applica subito.':'Security rules are written as code: they stay documented and the firewall applies them right away.',
'La configurazione della rete è un file: si cambia una riga e lo switch si adegua.':'The network configuration is a file: change one line and the switch adapts.',
'Dal codice ai server, e dai server a ogni cliente, senza fermare chi lavora.':'From the code to the servers, and from the servers to each client, without stopping anyone’s work.',
'Il programma e la copia di sicurezza stanno in posti diversi: quando serve, la seconda rimette a posto il primo.':'The program and its backup live in different places: when needed, the second restores the first.',
'Apri la demo del monitor':'Open the monitor demo','Apri la demo di Samba User Manager':'Open the Samba User Manager demo','Apri la demo di Address Manager':'Open the Address Manager demo','Guarda BusItinera nei progetti':'See BusItinera in the projects',
'Sistemi + Codice':'Systems + Code','Prossimo scenario':'Next scenario','Rivedi':'Replay',
'Salta la corrente: luci e postazioni si spengono.':'The power goes out: lights and workstations go off.',
'L’UPS entra subito in funzione e tiene accesi i server.':'The UPS kicks in at once and keeps the servers on.',
'Se la corrente non torna entro 30 secondi, i server si spengono in ordine, da soli.':'If power isn’t back within 30 seconds, the servers shut down in order, on their own.',
'Qui torna dopo 18 secondi: i server non si sono mai fermati.':'Here it returns after 18 seconds: the servers never stopped.',
'Corrente assente':'No power','UPS a batteria':'UPS on battery','Sempre accesi':'Still running','Corrente tornata':'Power is back',
'Si crea l’accesso di Giulia e si scelgono le cartelle.':'Giulia’s account is created and her folders are chosen.',
'Il server riceve utente e permessi, cartella per cartella.':'The server receives the user and the permissions, folder by folder.',
'Giulia trova le sue cartelle aperte. La contabilità resta chiusa.':'Giulia finds her folders open. Accounting stays closed.',
'Postazione di Giulia':'Giulia’s workstation','Permessi applicati':'Permissions applied','Riservata':'Restricted',
'Un server si guasta e Address Manager lo segnala subito.':'A server fails and Address Manager flags it right away.',
'I servizi che ospitava ripartono sugli altri due.':'The services it hosted restart on the other two.',
'Dalla stessa pagina il servizio si riapre con un clic.':'From the same page, the service opens again with a click.',
'Nodo 2 fermo':'Node 2 down','Servizi ripartiti':'Services restarted','Di nuovo al lavoro':'Back to work',
'Dalla sede remota si registra un viaggio, attraverso la VPN.':'A trip is entered from the remote site, over the VPN.',
'Compare nel calendario di BusItinera e il server in ufficio lo salva.':'It appears in the BusItinera calendar and the office server saves it.',
'L’autista lo riceve sul telefono e il mezzo parte.':'The driver gets it on their phone and the vehicle sets off.',
'VPN cifrata':'Encrypted VPN','Viaggio salvato':'Trip saved','Viaggio assegnato':'Trip assigned','Dati al sicuro':'Data is safe',
'Da Internet arrivano tentativi di accesso, e il registro li annota.':'Access attempts arrive from the Internet, and the log records them.',
'Una nuova regola, scritta in codice, blocca l’origine.':'A new rule, written as code, blocks the source.',
'Il firewall la applica: gli attacchi restano fuori, l’ufficio lavora.':'The firewall applies it: attacks stay out, the office keeps working.',
'Origine sconosciuta':'Unknown source','Regola in arrivo':'Rule incoming','Accesso negato':'Access denied',
'Un ospite si collega alla rete dell’ufficio.':'A guest connects to the office network.',
'Nel codice si aggiunge una rete separata per gli ospiti.':'A separate network for guests is added in the code.',
'Lo switch la crea: l’ospite naviga, i dati aziendali restano fuori portata.':'The switch creates it: the guest browses, company data stays out of reach.',
'Dispositivo ospite':'Guest device','Rete ospiti creata':'Guest network created','Accesso bloccato':'Access blocked',
'Una nuova versione viene scritta e provata.':'A new version is written and tested.',
'I server la installano uno alla volta e l’ufficio non si ferma.':'The servers install it one at a time and the office never stops.',
'Poi raggiunge ogni cliente, con i dati sempre separati.':'Then it reaches each client, with data always kept separate.',
'Versione in uso':'Version in use','Nuova versione':'New version','Un nodo alla volta':'One node at a time','Dati separati':'Separate data',
'Un errore danneggia i dati del gestionale.':'An error damages the software’s data.',
'Il server in ufficio conserva la copia della notte.':'The office server keeps last night’s copy.',
'I dati tornano al loro posto, blocco dopo blocco.':'The data goes back in place, block by block.',
'Dati danneggiati':'Damaged data','Copia trovata':'Copy found','Ripristino in corso':'Restoring',
// schermate
'Panoramica':'Overview','Dischi':'Disks','Temperature':'Temperatures','Ventole':'Fans','Grafici':'Charts','Tutto regolare':'All good','Manca la corrente':'Power is out','server a batteria da':'servers on battery for',
'rete e server a posto':'power and servers fine','18 s di blackout, nessuno stop':'18 s blackout, no downtime','Rete elettrica':'Mains','Server':'Servers','carico 16%':'16% load','Spegnimento ordinato tra':'Orderly shutdown in','Batteria':'Battery','in ricarica':'charging','carica':'charged','Alimentati dalla rete':'Powered by the mains',
'Utenti':'Users','Cartelle':'Folders','Collegati':'Connected','Registro':'Log','Nuovo utente':'New user','Nome utente':'Username','Progetti':'Projects','Listini':'Price lists','Contabilità':'Accounting','Scrittura':'Write','Lettura':'Read','Nessuno':'None','Crea utente':'Create user','4 utenti attivi':'4 active users','Attivo':'Active','Tutti':'All','cartelle':'folders','cartella':'folder','ERRORE ':'ERROR ','gestionale':'app','./gestionale':'./app','./prove 2.4':'./tests 2.4','06:30 Corriera Blu':'06:30 Blue Coach','09:00 NCC Grigia':'09:00 Grey Van','2 collegati ora':'2 connected now','collegata ora':'connected now','planimetria.pdf aperto':'floorplan.pdf open','listino.xlsx aperto':'pricelist.xlsx open',
'Indirizzi':'Addresses','Servizi':'Services','Gestione':'Manage','Host e porte':'Hosts and ports','Sistema':'System','18 servizi':'18 services','2 non rispondono':'2 not responding','tutti attivi':'all up','in ripartenza':'restarting',
'Calendario':'Calendar','Viaggi':'Trips','Preventivi':'Quotes','Veicoli':'Vehicles','Autisti':'Drivers','Dicembre 2026':'December 2026','LUN':'MON','MAR':'TUE','MER':'WED','GIO':'THU','VEN':'FRI','Riunione autisti':'Drivers’ meeting','Gita al lago':'Lake trip','Viaggio salvato: Corriera Blu, Luigi Bianchi':'Trip saved: Blue Coach, Luigi Bianchi','Nuovo viaggio':'New trip',
'registro.log':'access.log','accesso rifiutato':'access denied','regole.yml':'rules.yml','# regole del firewall':'# firewall rules','ufficio.yml':'office.yml','# la rete dell’ufficio':'# the office network','# prove prima di pubblicare':'# tests before release','prove.sh':'tests.sh','backup.sh':'backup.sh','✓ applicata al firewall':'✓ applied to the firewall','✓ applicata allo switch':'✓ applied to the switch','✓ 0 accessi riusciti':'✓ 0 successful logins','✓ pronta per i server':'✓ ready for the servers','preventivi':'quotes','calendario':'calendar','fatture':'invoices','tabella viaggi danneggiata':'trips table damaged','copia delle 02:00 trovata':'02:00 copy found','ripristino':'restoring','✓ dati completi':'✓ data complete',
'ufficio':'office','rete':'network','uffici':'office','ospiti':'guests','blocca':'block','consenti':'allow','regole':'rules','ospiti_verso_server':'guests_to_servers'
};
function T(s){return inglese&&EN[s]||s}

// ---------------------------------------------------------------- lo schermo sulla scrivania
// ogni programma disegna su una tela 500x264, poi riportata in prospettiva sul monitor del plastico
var UW=500,UH=264,tavola=document.createElement('canvas'),u=null,
QUAD=[[915.4,63.4],[1083.2,106.9],[1076.2,196.7],[911.4,154.1]],
FO='#111314',CA='#1c2124',CB='#262c30',TX='#f1f3f2',MU='#93a0a6',GV='#4cc38a',GA='#f6b73c',GR='#f2555a';
function proietta(q){ // quadrato unitario -> quadrilatero
  var a=q[0],b=q[1],c=q[2],d=q[3],sx=a[0]-b[0]+c[0]-d[0],sy=a[1]-b[1]+c[1]-d[1],x1=b[0]-c[0],x2=d[0]-c[0],y1=b[1]-c[1],y2=d[1]-c[1],k=x1*y2-x2*y1,g=(sx*y2-x2*sy)/k,h=(x1*sy-sx*y1)/k;
  return function(s,t){var w=g*s+h*t+1;return [((b[0]-a[0]+g*b[0])*s+(d[0]-a[0]+h*d[0])*t+a[0])/w,((b[1]-a[1]+g*b[1])*s+(d[1]-a[1]+h*d[1])*t+a[1])/w]}}
var PR=proietta(QUAD);
function tx(s,x,y,p,o){o=o||{};u.font=(o.w||500)+' '+p+'px '+(o.f||'Inter')+',system-ui,sans-serif';u.fillStyle=o.c||TX;u.textAlign=o.a||'left';u.textBaseline='alphabetic';if(o.max){while(s.length>3&&u.measureText(s).width>o.max)s=s.slice(0,-2).trim()+'…'}u.fillText(s,x,y);return u.measureText(s).width}
function rt(x,y,w,h,r,c){u.fillStyle=c;u.beginPath();u.roundRect?u.roundRect(x,y,w,h,r):u.rect(x,y,w,h);u.fill()}
function pt(x,y,r,c){u.fillStyle=c;u.beginPath();u.arc(x,y,r,0,7);u.fill()}
function barra(nome,voci,att){rt(0,0,UW,UH,0,FO);tx(nome,14,28,16,{w:700,f:'Sora'});voci.forEach(function(v,i){var y=44+i*27;if(i===att)rt(8,y,104,23,5,TX);tx(T(v),18,y+16,12.5,{w:i===att?600:500,c:i===att?'#111314':MU,max:90})})}
function freccia(x,y,giu){u.save();u.translate(x,y);if(giu){u.strokeStyle='rgba(124,192,255,.9)';u.lineWidth=2;u.beginPath();u.arc(0,0,5+13*giu,0,7);u.globalAlpha=1-giu;u.stroke();u.globalAlpha=1}u.scale(1.25,1.25);u.fillStyle='#fff';u.strokeStyle='#111';u.lineWidth=1.2;u.beginPath();[[0,0],[0,15],[4,11.5],[6.8,17.5],[9.4,16.3],[6.7,10.6],[11.5,10.4]].forEach(function(a,i){u[i?'lineTo':'moveTo'](a[0],a[1])});u.closePath();u.fill();u.stroke();u.restore()}
var SCH={
// HomeLab monitor. b: a batteria, s: secondi di blackout, f: corrente tornata
monitor:function(a,t){barra('Homelab',['Panoramica','UPS','Dischi','Temperature','Ventole','Grafici'],1);
  rt(122,12,366,40,8,a.b?GA:'#173a2a');tx(T(a.b?'Manca la corrente':a.f?'Corrente tornata':'Tutto regolare'),134,37.5,15,{w:700,c:a.b?'#1b1405':'#8ff0bf'});
  tx(a.b?T('server a batteria da')+' '+Math.floor(a.s)+' s':T(a.f?'18 s di blackout, nessuno stop':'rete e server a posto'),478,37,12,{c:a.b?'#1b1405':'#8ff0bf',a:'right'});
  rt(122,60,366,128,8,CA);
  // rete elettrica
  u.strokeStyle=a.b?'#5b666b':TX;u.lineWidth=1.8;u.lineJoin='round';u.beginPath();[[156,132,166,92],[176,132,166,92],[152,103,180,103],[154,112,178,112],[158.5,122,175,112],[173.5,122,157,112]].forEach(function(l){u.moveTo(l[0],l[1]);u.lineTo(l[2],l[3])});u.stroke();
  tx(T('Rete elettrica'),166,150,11.5,{a:'center',w:600});tx(a.b?'0 V':'230 V',166,172,17,{a:'center',w:700,c:a.b?GR:TX});
  // linee
  function lin(x0,x1,on,c){u.lineWidth=5;u.lineCap='butt';u.strokeStyle='#30383d';u.beginPath();u.moveTo(x0,116);u.lineTo(x1,116);u.stroke();if(on){u.setLineDash([11,8]);u.lineDashOffset=-t*34;u.strokeStyle=c;u.beginPath();u.moveTo(x0,116);u.lineTo(x1,116);u.stroke();u.setLineDash([])}else{u.fillStyle=CA;u.fillRect((x0+x1)/2-9,110,18,12)}}
  lin(196,268,!a.b,GV);lin(342,414,true,a.b?GA:GV);
  // ups
  rt(268,68,74,112,7,'#3a4147');rt(274,74,62,34,4,'#0a1411');tx(a.b?'0':'230',279,96.5,13,{w:700,c:a.b?'#ffd894':'#a9f5cd'});tx('230',331,96.5,13,{w:700,c:a.b?'#ffd894':'#a9f5cd',a:'right'});
  rt(274,116,62,50,4,'#15181a');[279,307].forEach(function(x){rt(x+5,118,5,4,1,'#5b666b');rt(x+14,118,5,4,1,'#5b666b');rt(x,122,24,40,3,'#23292c');var h=38*a.c;u.fillStyle=a.b?'#b98429':'#2f8f62';u.beginPath();u.moveTo(x+1,161);for(var i=0;i<=22;i+=2)u.lineTo(x+1+i,161-h+Math.sin(i*.5+t*3)*1.1);u.lineTo(x+23,161);u.fill()});
  pt(281,173,2.2,a.b?'#30383d':GV);pt(289,173,2.2,a.b&&Math.sin(t*7)>-.2?GA:'#30383d');
  // server
  u.strokeStyle=TX;u.lineWidth=2;u.strokeRect(429,90,30,42);[100,111,122].forEach(function(y,i){u.beginPath();u.moveTo(434,y);u.lineTo(448,y);u.stroke();pt(453.5,y,2,Math.sin(t*6+i*2)>-.4?GV:'#30383d')});
  tx(T('Server'),444,150,11.5,{a:'center',w:600});tx(T('carico 16%'),444,170,12,{a:'center',c:MU});
  // in basso
  rt(122,196,222,56,8,CA);rt(352,196,136,56,8,CA);
  if(a.b){var r=Math.max(0,30-a.s);tx(T('Spegnimento ordinato tra'),134,216,12,{c:MU});tx(Math.ceil(r)+' s',332,218,17,{a:'right',w:700,c:GA});rt(134,231,198,8,4,'#30383d');rt(134,231,198*r/30,8,4,GA)}
  else{tx(T('Alimentati dalla rete'),134,216,12,{c:MU});u.strokeStyle=GV;u.lineWidth=2;u.beginPath();for(var i=0;i<=198;i+=3){var y=237-Math.sin((i+t*40)*.11)*6;u[i?'lineTo':'moveTo'](134+i,y)}u.stroke()}
  tx(T('Batteria'),364,216,12,{c:MU});tx(Math.round(a.c*100)+'%',364,240,18,{w:700});tx(T(a.b?'':a.c<.99?'in ricarica':'carica'),478,239,11.5,{a:'right',c:a.b?GA:GV})},
// Samba User Manager
samba:function(a,t){barra('Samba',['Utenti','Cartelle','Collegati','Registro','Sistema'],a.v==='coll'?2:0);
  if(a.v==='nuovo'){tx(T('Nuovo utente'),126,33,21,{w:700,f:'Sora'});tx(T('Nome utente'),126,55,11.5,{c:MU});rt(126,61,362,30,6,CA);var n='giulia'.slice(0,Math.round(6*a.n));tx(n,138,81,14.5,{w:600});if(a.n<1||Math.sin(t*7)>0){u.fillStyle=BLU;u.fillRect(139+(n?u.measureText(n).width:0),68,1.8,16)}
    [['Progetti','Scrittura',GV],['Listini','Lettura',BLU],['Contabilità','Nessuno',GR]].forEach(function(r,i){var y=99+i*38,k=a.k[i];rt(126,y,362,33,6,CA);tx(T(r[0]),138,y+21.5,14,{w:600});rt(382,y+5,98,23,11.5,k?rgba(r[2],.18):CB);tx(T(k?r[1]:'Nessuno'),431,y+21,12.5,{a:'center',w:600,c:k?r[2]:MU})});
    rt(368,220,120,32,7,a.g?GV:TX);tx(T('Crea utente'),428,240.5,13.5,{a:'center',w:700,c:'#111314'})}
  else{tx(T(a.v==='coll'?'2 collegati ora':'4 utenti attivi'),126,35,22,{w:700,f:'Sora'});
    (a.v==='coll'?[['marco','listino.xlsx aperto'],['giulia','planimetria.pdf aperto']]:[['anna','6'],['marco','5'],['scanner','1'],['giulia','2']]).forEach(function(r,i){var y=52+i*(a.v==='coll'?58:49),h=a.v==='coll'?51:43,nu=r[0]==='giulia',k=nu?a.n:1;if(k<=0)return;u.globalAlpha=k;rt(126,y,362,h,7,nu?'#1d3329':CA);tx(r[0],140,y+(a.v==='coll'?21:27),15.5,{w:700});
      if(a.v==='coll'){tx(T(r[1]),140,y+40,12.5,{c:MU});pt(474,y+25,5,GV)}else{tx(r[1]+' '+T(r[1]==='1'?'cartella':'cartelle'),292,y+27,12.5,{c:MU,a:'center'});rt(398,y+10,78,23,11.5,'#173a2a');pt(411,y+21.5,3.4,GV);tx(T('Attivo'),421,y+26,12.5,{w:600,c:'#8ff0bf'})}u.globalAlpha=1})}},
// HomeLab Address Manager. s: stato dei sei servizi (0 spento, 1 attivo, .5 in ripartenza)
indirizzi:function(a,t){barra(T('Indirizzi'),['Servizi','Gestione','Host e porte','Sistema'],0);var giu=a.s.filter(function(x){return x<1}).length,rip=a.s.some(function(x){return x===.5});
  tx(T('18 servizi'),126,36,23,{w:700,f:'Sora'});rt(352,16,136,26,6,giu?rip?'#3a2c0d':'#3d181b':'#173a2a');tx(T(giu?rip?'in ripartenza':'2 non rispondono':'tutti attivi'),420,33.5,12.5,{a:'center',w:600,c:giu?rip?'#ffd27a':'#ff9a9d':'#8ff0bf'});
  [['Proxmox','192.168.1.10:8006','#e57000'],['TrueNAS','192.168.1.20','#3b9ede'],['Nextcloud','cloud.example.com','#2f7fd0'],['Home Assistant','192.168.1.50:8123','#35a9dd'],['Immich','192.168.1.32:2283','#b0509f'],['Pi-hole','192.168.1.53:80','#8a2734']].forEach(function(r,i){var x=126+(i%2)*184,y=54+Math.floor(i/2)*68,s=a.s[i],c=s===1?GV:s?GA:GR;rt(x,y,178,60,8,a.c===i?CB:CA);if(s<1||a.c===i){u.strokeStyle=rgba(a.c===i&&s===1?BLU:c,.8);u.lineWidth=1.6;u.strokeRect(x+1,y+1,176,58)}
    rt(x+11,y+15,30,30,7,r[2]);tx(r[0][0],x+26,y+36,17,{a:'center',w:700,f:'Sora'});tx(r[0],x+50,y+28,13,{w:700,max:108});tx(r[1],x+50,y+45,10.8,{c:MU,max:122});
    if(s===.5){u.strokeStyle=c;u.lineWidth=2.4;u.beginPath();u.arc(x+163,y+17,5,t*7,t*7+4.2);u.stroke()}else pt(x+163,y+17,s?5:5+Math.sin(t*8),c)});
  if(a.p)freccia(a.p[0],a.p[1],a.p[2])},
// BusItinera: il calendario. k: comparsa del viaggio, o: avviso
bus:function(a,t){rt(0,0,UW,UH,0,'#f4f1ee');rt(6,6,106,252,8,'#1b1b30');tx('BusItinera',18,30,14.5,{w:700,f:'Sora',c:'#fff'});['Calendario','Viaggi','Preventivi','Veicoli','Autisti'].forEach(function(v,i){var y=44+i*27;if(!i){rt(11,y,96,23,5,'#46302f');rt(11,y+3,3,17,1.5,'#e8622a')}tx(T(v),21,y+16,12.5,{w:600,c:i?'#b9b9cc':'#fff'})});
  rt(118,6,376,34,8,'#fff');tx(T('Dicembre 2026'),130,28.5,15.5,{w:700,f:'Sora',c:'#24242e'});rt(396,11,92,24,6,'#e8622a');tx(T('Nuovo viaggio'),442,27.5,11.5,{a:'center',w:700,c:'#fff',max:86});
  rt(118,46,376,212,7,'#fff');rt(118,46,376,21,7,'#1f1f3a');['LUN','MAR','MER','GIO','VEN'].forEach(function(g,i){tx(T(g),155.6+i*75.2,60.5,10.5,{a:'center',w:700,c:'#fff'});for(var r=0;r<3;r++)tx(String((14+i+r*7-1)%31+1),187+i*75.2,82+r*64,11,{a:'right',w:700,c:'#77737f'})});
  u.fillStyle='#e4e0dd';for(var i=1;i<5;i++)u.fillRect(118+i*75.2,67,1,191);for(i=1;i<3;i++)u.fillRect(118,67+i*63.7,376,1);
  function ev(g,r,n,c,s,k){var x=120+g*75.2,y=88+r*64,w=n*75.2-4;u.globalAlpha=k;rt(x,y,w,20,4,c);tx(s,x+7,y+14,11,{w:700,c:'#fff',max:w-12});u.globalAlpha=1}
  ev(0,0,1,'#d98200',T('Riunione autisti'),1);ev(2,0,3,'#2563eb',T('06:30 Corriera Blu'),1);ev(0,1,3,'#7c3aed','07:00 Gran Turismo',1);ev(3,2,2,'#64748b',T('09:00 NCC Grigia'),1);
  if(a.k>0){var k=a.k;u.save();u.translate(0,-26*(1-k));u.shadowColor='rgba(22,163,74,.7)';u.shadowBlur=18*(1-Math.max(0,k-.6));ev(3,1,2,'#16a34a','08:00 '+T('Gita al lago'),k);u.restore()}
  if(a.o>0){u.globalAlpha=a.o;rt(128,222,356,29,7,'#173a2a');pt(144,236.5,5,GV);tx(T('Viaggio salvato: Corriera Blu, Luigi Bianchi'),157,241,12.5,{w:600,c:'#c9f7df',max:318});u.globalAlpha=1}},
// editor e terminale. r: righe [[testo,colore],...], n: quante lettere sono gia' comparse, e: esito nella barra in basso
codice:function(a,t){rt(0,0,UW,UH,0,'#231c25');rt(0,0,UW,30,0,'#352c38');[ROSSO,AMBRA,'#3ecf6b'].forEach(function(c,i){pt(15+i*15,15,4.6,c)});rt(66,0,150,30,0,'#231c25');u.fillStyle=ROSA;u.fillRect(66,0,150,2.4);tx(T(a.f),80,20.5,13,{w:600});
  var y=54,n=a.n==null?1e4:a.n,fx=0,fy=0,rosso;a.r.forEach(function(r,i){if(n<=0)return;tx(String(i+1),26,y,13,{f:'"JetBrains Mono"',c:'#75687a',a:'right'});var x=42;r.forEach(function(s){var q=T(s[0]).slice(0,Math.max(0,Math.floor(n)));n-=T(s[0]).length;if(!q)return;x+=tx(q,x,y,15.5,{f:'"JetBrains Mono"',w:600,c:s[1]||'#eee3ea'})});fx=x;fy=y;y+=24.5});
  if(Math.sin(t*8)>-.3){u.fillStyle=ROSA;u.fillRect(fx+2,fy-13,8.5,17)}
  rt(0,UH-28,UW,28,0,a.e?'#14714a':a.x?'#b3202f':'#a81d44');tx(a.e?T(a.e):'main',14,UH-9,13.5,{w:700,c:'#fff',max:380})}
};
function schermata(q,n,a,t,e){if(e<=0)return;var c=q.c,d=Math.min(3,Math.max(1.4,q.z*.36)),i,N=26;
  if(!u)u=tavola.getContext('2d');var W=Math.round(UW*d),V=Math.round(UH*d);if(tavola.width!==W||tavola.height!==V){tavola.width=W;tavola.height=V}
  u.setTransform(W/UW,0,0,V/UH,0,0);u.globalAlpha=1;SCH[n](a,t);
  c.save();c.globalAlpha=e;for(i=0;i<N;i++){var s0=i/N,s1=(i+1)/N,p=PR(s0,0),r=PR(s1,0),b=PR(s0,1),w=W/N,k=i<N-1?1:0;c.save();c.transform((r[0]-p[0])/w,(r[1]-p[1])/w,(b[0]-p[0])/V,(b[1]-p[1])/V,p[0],p[1]);c.drawImage(tavola,i*w,0,w+k,V,0,0,w+k,V);c.restore()}
  // riflesso del vetro
  var g=c.createLinearGradient(QUAD[0][0],QUAD[0][1],QUAD[2][0],QUAD[2][1]);g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(.42,'rgba(255,255,255,.015)');g.addColorStop(.43,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();QUAD.forEach(function(a,i){c[i?'lineTo':'moveTo'](a[0],a[1])});c.fill();c.restore()}

// ---------------------------------------------------------------- pezzi ricorrenti del plastico
var ACCESI=['rack0','node0','node1','node2','ups0'];
function sagoma(q,n){q.forma(n).q.forEach(function(a,i){q.c[i?'lineTo':'moveTo'](a[0],a[1])});q.c.closePath()}
// buio in ufficio: tutto tranne quello che sta sotto l'UPS
function notte(q,e){if(e<=0)return;var c=q.c;c.save();ACCESI.forEach(function(n){c.beginPath();c.rect(-600,-600,2600,2000);sagoma(q,n);c.clip('evenodd')});c.fillStyle='rgba(5,3,9,'+.76*e+')';c.fillRect(-600,-600,2600,2000);c.restore()}
function spento(q,n,e){if(e<=0)return;var c=q.c;c.save();c.beginPath();(n==='desk0'?[[396,250],[434,240],[435,266],[398,277]]:[[503,220],[539,210],[541,236],[505,247]]).forEach(function(a,i){c[i?'lineTo':'moveTo'](a[0],a[1])});c.closePath();c.fillStyle='rgba(6,5,9,'+.9*e+')';c.fill();c.restore()}
function spie(q,ns,col,t,e,r){ns.forEach(function(n){q.led(n,col,t,e,r)})}
function numero(q,x,y,n,col,e){if(e<=0)return;var c=q.c;c.save();c.globalAlpha=e;c.fillStyle='rgba(12,8,14,.92)';c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();c.arc(x,y,7.5,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.font='700 9.5px Inter,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x,y+.4);c.restore()}
function cartelle(q,x,y,k,t){[[-34,2,VERDE],[0,-9,VERDE],[34,2,'#8b7f8a']].forEach(function(a,i){var s=fra(k,i*.18,.45+i*.18);if(s>0)q.cartella(x+a[0]*s,y+a[1]*s+1.4*Math.sin(t*2+i),1.1*s,a[2],i===2)})}
function avviso(q,t,e){if(e<=0)return;var c=q.c,k=mor(Math.min(1,e));c.save();c.globalAlpha=k;c.transform(.965,.266,-.12,.985,1027.5,247-5*(1-k));c.fillStyle='#16a34a';c.beginPath();c.roundRect?c.roundRect(0,0,33,15,2.4):c.rect(0,0,33,15);c.fill();c.fillStyle='#fff';c.font='700 4.6px Inter,system-ui,sans-serif';c.fillText(T('Nuovo viaggio'),2.6,6.3,28);c.font='500 4.2px Inter,system-ui,sans-serif';c.fillText('08:00',2.6,11.8);c.restore()}
var B='#eee3ea',CH='#ff8fa6',CZ='#8ec8ff',CV='#8fe3a8',CG='#ffd98a',GG='#9a8c9e';
function reg(n){var r=[];for(var i=0;i<n;i++)r.push([['02:1'+i%10+' ',GG],['203.0.113.'+[7,21,7,64,7,18,7,93][i%8]+' ',CG],['accesso rifiutato',CH]]);return r}
var REGOLA=[[['# regole del firewall',GG]],[['regole',CH],[':']],[['  '],['consenti',CZ],[': '],['[vpn, web]',CG]],[['  '],['blocca',CZ],[':']],[['    - '],['203.0.113.0/24',CV]]],
RETE0=[[['# la rete dell’ufficio',GG]],[['rete',CH],[':']],[['  vlan',CZ],[': ['],['uffici',CG],[', '],['server',CG],[']']]],
RETE1=[[['# la rete dell’ufficio',GG]],[['rete',CH],[':']],[['  vlan',CZ],[': ['],['uffici',CG],[', '],['server',CG],[', '],['ospiti',CV],[']']],[['  '],['ospiti_verso_server',CZ],[': '],['no',CV]]],
PROVE=[[['# prove prima di pubblicare',GG]],[['$ ',CH],['./prove 2.4']],[['✓ ',CV],['preventivi']],[['✓ ',CV],['calendario']],[['✓ ',CV],['fatture']],[['128/128 ',CV],['ok']]],
GUASTO=[[['$ ',CH],['./gestionale']],[['ERRORE ',CH],['tabella viaggi danneggiata',B]]],
COPIA=[[['$ ',CH],['./backup.sh']],[['✓ ',CV],['copia delle 02:00 trovata']],[['ripristino',CZ],[' …']]];
function lung(r){var n=0;r.forEach(function(a){a.forEach(function(s){n+=T(s[0]).length})});return n}
var N0=lung(RETE0)-1,N1=lung(RETE1),NR=lung(REGOLA),NB=NR-lung([REGOLA[3],REGOLA[4]]),EDI=[997,130,70];

// un passo: t testo, d secondi, x dove cade il confine (50 = meta' e meta'), m la parte da mostrare sui telefoni ('s', 'c' o ['s','c',quando]),
// s e c: inquadratura f=[x,y,raggio] e disegno d(q strumenti, t secondi, p avanzamento), b: segnali che passano da una parte all'altra [da,punto,a,punto,colore,inizio,durata,quanti]
var RACK=[326,190],SCHERMO=[997,130];
var S={
blackout:{n:'Salta la corrente',x:'Il monitor che ho sviluppato legge i dati dell’UPS e racconta il blackout in tempo reale, mentre i server restano accesi.',v:['/monitor/','Apri la demo del monitor'],p:[
 {t:'Salta la corrente: luci e postazioni si spengono.',d:4.2,x:54,m:['s','c',.62],
  s:{f:[350,262,150],d:function(q,t,p){var k=p<.2?0:p<.34?(caso(Math.floor(t*20))>.5?1:.25):1;if(p<.2){q.flusso(5,VERDE,t,{n:3});q.flusso(11,VERDE,t,{n:3})}notte(q,k);spento(q,'desk0',k);spento(q,'desk1',k);if(p>.2){q.scintille(416,232,t-.85,AMBRA,{una:1,n:26,vita:.9});q.scintille(522,204,t-1,AMBRA,{una:1,n:22,vita:.9})}spie(q,['rack0','node0','node1','node2'],VERDE,t,k*.9,6);q.targa(436,248,'Corrente assente',ROSSO,fra(p,.36,.5))}},
  c:{f:EDI,d:function(q,t,p){var b=p>.52;schermata(q,'monitor',{b:b,s:b?(p-.52)*4.2:0,c:1},t,fra(p,0,.08));if(b)q.schermo('workstation0',AMBRA,t,.25)}},
  b:[['s',[200,335],'c',SCHERMO,AMBRA,.3,.22,3]]},
 {t:'L’UPS entra subito in funzione e tiene accesi i server.',d:5.2,x:50,m:['s','c',.6],
  s:{f:[318,238,142],d:function(q,t,p){notte(q,1);spento(q,'desk0',1);spento(q,'desk1',1);q.contorno('ups0',AMBRA,fra(p,0,.15));q.onda(192,366,t,AMBRA,{una:1,r:60});q.flusso(9,AMBRA,t,{n:5,v:110,e:fra(p,.05,.2)});q.flusso(10,AMBRA,t,{n:2,v:60,e:fra(p,.2,.35)});q.flusso(3,AMBRA,t,{n:2,e:fra(p,.3,.4)});q.flusso(4,AMBRA,t,{n:2,e:fra(p,.3,.4)});q.contorno('rack0',VERDE,fra(p,.18,.4),{a:.8});['node0','node1','node2'].forEach(function(n,i){q.contorno(n,VERDE,fra(p,.3+i*.06,.5+i*.06),{a:.8})});spie(q,['rack0','node0','node1','node2'],VERDE,t,1,7);q.luce(196,352,26,AMBRA,.35+.15*Math.sin(t*5));q.targa(p<.5?204:385,p<.5?336:160,p<.5?'UPS a batteria':'Sempre accesi',p<.5?AMBRA:VERDE,p<.5?fra(p,.08,.2)*(1-fra(p,.44,.5)):fra(p,.52,.62))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'monitor',{b:true,s:2+p*7,c:1-.03*p},t,1)}},
  b:[['s',[200,335],'c',SCHERMO,AMBRA,.1,.2,3],['s',RACK,'c',SCHERMO,VERDE,.5,.2,3]]},
 {t:'Se la corrente non torna entro 30 secondi, i server si spengono in ordine, da soli.',d:5.2,x:46,m:['c','s',.5],
  s:{f:[380,200,120],d:function(q,t,p){notte(q,1);spento(q,'desk0',1);spento(q,'desk1',1);q.flusso(9,AMBRA,t,{n:5,v:110});spie(q,['rack0','node0','node1','node2'],VERDE,t,1,7);[['node2',505,128],['node1',471,137],['node0',435,146],['rack0',330,112]].forEach(function(a,i){var k=fra(p,.12+i*.16,.24+i*.16);q.contorno(a[0],AMBRA,k,{a:.75});numero(q,a[1],a[2],i+1,AMBRA,k)});}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'monitor',{b:true,s:9+p*9,c:.97-.03*p},t,1)}},
  b:[['s',[200,335],'c',SCHERMO,AMBRA,.05,.2,3]]},
 {t:'Qui torna dopo 18 secondi: i server non si sono mai fermati.',d:5,x:50,m:['s','c',.55],
  s:{f:[350,258,150],d:function(q,t,p){var k=1-fra(p,.06,.2);notte(q,k);spento(q,'desk0',k);spento(q,'desk1',k);q.flusso(9,VERDE,t,{n:4,v:110,e:fra(p,.1,.2)});q.flusso('-1>5',VERDE,t,{n:7,e:fra(p,.2,.35)});q.flusso(11,VERDE,t,{n:4,e:fra(p,.2,.35)});spie(q,['rack0','node0','node1','node2'],VERDE,t,1,7);q.contorno('ups0',VERDE,1);q.contorno('rack0',VERDE,1);['node0','node1','node2'].forEach(function(n){q.contorno(n,VERDE,1)});q.contorno('desk0',VERDE,fra(p,.22,.42));q.contorno('desk1',VERDE,fra(p,.28,.48));q.targa(436,248,'Corrente tornata',VERDE,fra(p,.25,.38))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'monitor',{b:p<.3,f:1,s:18,c:.94+.02*p},t,1);if(p>.3){q.contorno('workstation0',VERDE,fra(p,.32,.5),{a:.6})}}},
  b:[['s',[200,335],'c',SCHERMO,VERDE,.12,.2,4]]}]},
samba:{n:'Una nuova collega',x:'Con Samba User Manager utenti e permessi si gestiscono da una pagina: il server li applica subito alle cartelle.',v:['/samba/','Apri la demo di Samba User Manager'],p:[
 {t:'Si crea l’accesso di Giulia e si scelgono le cartelle.',d:5.4,x:42,m:'c',
  s:{f:[520,255,80],d:function(q,t,p){q.schermo('desk1',AMBRA,t,.45);q.contorno('desk1',AMBRA,fra(p,0,.2),{a:.7});q.lucchetto(522,192,1.3,'#f6eff3');q.targa(546,232,'Postazione di Giulia',AMBRA,fra(p,.1,.2))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'samba',{v:'nuovo',n:Math.min(1,Math.max(0,(p-.1)/.2)),k:[p>.42,p>.54,p>.66],g:p>.8},t,fra(p,0,.06))}},
  b:[['c',[1040,175],'s',RACK,BLU,.84,.16,3]]},
 {t:'Il server riceve utente e permessi, cartella per cartella.',d:4.8,x:55,m:['s','c',.72],
  s:{f:[330,190,105],d:function(q,t,p){q.contorno('rack0',BLU,fra(p,0,.2));q.scansione('rack0',BLU,t,1-fra(p,.6,.75));q.led('rack0',BLU,t,1,14);cartelle(q,326,92,fra(p,.15,.75),t);q.targa(384,196,'Permessi applicati',VERDE,fra(p,.6,.72))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'samba',{v:'lista',n:fra(p,.62,.78)},t,1)}},
  b:[['c',[1040,175],'s',RACK,BLU,0,.2,4],['s',RACK,'c',SCHERMO,VERDE,.45,.18,3]]},
 {t:'Giulia trova le sue cartelle aperte. La contabilità resta chiusa.',d:5,x:55,m:['s','c',.65],
  s:{f:[500,262,105],d:function(q,t,p){q.flusso('-1>11',VERDE,t,{n:8,v:250});q.led('rack0',VERDE,t,.8,6);q.schermo('desk1',VERDE,t,.7);q.contorno('desk1',VERDE,fra(p,.05,.25));cartelle(q,522,194,fra(p,.15,.65),t);q.targa(562,190,'Riservata',ROSA,fra(p,.55,.68))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'samba',{v:'coll',n:fra(p,.42,.58)},t,1)}},
  b:[['s',[522,232],'c',SCHERMO,VERDE,.24,.2,3]]}]},
indirizzi:{n:'Un server si ferma',x:'HomeLab Address Manager raccoglie tutti i servizi in una pagina e mostra quali rispondono e quali no.',v:['/address-manager/','Apri la demo di Address Manager'],p:[
 {t:'Un server si guasta e Address Manager lo segnala subito.',d:4.6,x:50,m:['s','c',.52],
  s:{f:[468,178,82],d:function(q,t,p){spie(q,['node0','node2'],VERDE,t,.8,5);q.buio('node1',fra(p,.08,.3),t);q.led('node1',ROSSO,t,1,18);if(p>.08){q.scintille(472,176,t-.4,AMBRA,{ogni:1.05,n:30});q.fumo(467,150,t-.4,1)}q.targa(486,150,'Nodo 2 fermo',ROSSO,fra(p,.25,.38))}},
  c:{f:EDI,d:function(q,t,p){var g=p>.5?0:1;schermata(q,'indirizzi',{s:[1,1,g,g,1,1]},t,fra(p,0,.08));if(!g)q.schermo('workstation0',ROSSO,t,.2)}},
  b:[['s',[468,178],'c',SCHERMO,ROSSO,.3,.2,3]]},
 {t:'I servizi che ospitava ripartono sugli altri due.',d:5.2,x:56,m:['s','c',.66],
  s:{f:[466,172,90],d:function(q,t,p){q.buio('node1',1,t);q.led('node1',ROSSO,t,.6,4);q.fumo(467,150,t+4,.6);q.volo([466,178],[434,186],BLU,fra(p,.03,.55),4,7,62);q.volo([466,178],[501,168],AMBRA,fra(p,.12,.68),4,7,66);q.contorno('node0',BLU,fra(p,.2,.45));q.contorno('node2',AMBRA,fra(p,.3,.55));q.led('node0',BLU,t,1,16);q.led('node2',AMBRA,t,1,16);q.anello(424,134,8,fra(p,.2,.58),p>.58?VERDE:BLU);q.anello(512,116,8,fra(p,.3,.7),p>.7?VERDE:AMBRA);q.targa(516,138,'Servizi ripartiti',VERDE,fra(p,.72,.82))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'indirizzi',{s:[1,1,p>.76?1:p>.12?.5:0,p>.88?1:p>.12?.5:0,1,1]},t,1)}},
  b:[['s',[434,186],'c',SCHERMO,VERDE,.58,.18,2],['s',[505,168],'c',SCHERMO,VERDE,.7,.18,2]]},
 {t:'Dalla stessa pagina il servizio si riapre con un clic.',d:5,x:46,m:['c','s',.5],
  s:{f:[430,245,115],d:function(q,t,p){q.buio('node1',1,t);spie(q,['node0','node2'],VERDE,t,1,7);var k=fra(p,.5,.6);q.flusso('-2>5',VERDE,t,{n:8,v:250,e:k});q.contorno('node0',VERDE,k);q.contorno('desk0',VERDE,fra(p,.6,.75));if(p>.66)q.doc(424,218,1.1,VERDE,1,{ok:p>.76});q.targa(446,262,'Di nuovo al lavoro',VERDE,fra(p,.7,.82))}},
  c:{f:EDI,d:function(q,t,p){var k=fra(p,.05,.3);schermata(q,'indirizzi',{s:[1,1,1,1,1,1],c:p>.28?2:-1,p:[430-190*k,240-82*k,p>.34&&p<.5?(p-.34)/.16:0]},t,1)}},
  b:[['c',[975,120],'s',[434,186],BLU,.36,.2,3]]}]},
viaggio:{n:'Nasce un viaggio',x:'BusItinera unisce ufficio, sede remota e autisti. Il viaggio si inserisce una volta sola.',v:['#progetti','Guarda BusItinera nei progetti'],p:[
 {t:'Dalla sede remota si registra un viaggio, attraverso la VPN.',d:5,x:58,m:['s','c',.75],
  s:{f:[900,262,165],d:function(q,t,p){q.schermo('desk2',BLU,t,1);q.contorno('desk2',BLU,fra(p,0,.2));q.flusso(-7,BLU,t,{n:3});q.tunnel(8,t,fra(p,.12,.35));q.flusso(-8,BLU,t,{n:7,v:260,e:fra(p,.2,.35)});q.lucchetto(745,258,1.6,'#f6eff3');q.targa(772,266,'VPN cifrata',BLU,fra(p,.3,.45))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'bus',{k:0,o:0},t,fra(p,0,.08))}},
  b:[['s',[1054,190],'c',SCHERMO,BLU,.74,.24,4]]},
 {t:'Compare nel calendario di BusItinera e il server in ufficio lo salva.',d:5,x:45,m:['c','s',.62],
  s:{f:[330,190,105],d:function(q,t,p){var k=fra(p,.5,.65);q.contorno('rack0',BLU,k);q.scansione('rack0',BLU,t,k*(1-fra(p,.8,.92)));q.led('rack0',k>.5?BLU:VERDE,t,1,k>.5?14:5);q.anello(392,128,10,fra(p,.52,.82),p>.82?VERDE:BLU);q.targa(384,196,'Viaggio salvato',VERDE,fra(p,.8,.9))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'bus',{k:fra(p,.08,.28),o:fra(p,.84,.92)},t,1)}},
  b:[['c',[1030,145],'s',RACK,BLU,.32,.2,4],['s',RACK,'c',SCHERMO,VERDE,.68,.18,2]]},
 {t:'L’autista lo riceve sul telefono e il mezzo parte.',d:5.6,x:36,m:'c',
  s:{f:[330,190,115],d:function(q,t,p){q.contorno('rack0',VERDE,1,{a:.7});q.led('rack0',VERDE,t,1,6);q.flusso(1,VERDE,t,{n:3});q.targa(384,196,'Dati al sicuro',VERDE,fra(p,.3,.42))}},
  c:{f:[945,292,96],d:function(q,t,p){var i,v,s=Math.sin(t*46)*(t<.9?1.4:0);q.radio(1040,226,t,BLU);q.contorno('phone0',BLU,fra(p,0,.12),{dx:s});avviso(q,t,fra(p,.06,.16));q.contorno('bus0',VERDE,fra(p,.3,.45));q.percorso([[936,322],[968,344],[1000,366],[1030,392]],t,fra(p,.4,.75),ROSSO);if(p>.5)for(i=0;i<3;i++){v=(t*.7+i/3)%1;q.contorno('bus0',VERDE,1,{dx:52*v*v,dy:22*v*v,a:(1-v)*.55})}q.targa(1062,256,'Viaggio assegnato',BLU,fra(p,.1,.2))}},
  b:[['s',RACK,'c',[1040,280],BLU,0,.16,3]]}]},
attacco:{n:'Un attacco da Internet',x:'Le regole di sicurezza si scrivono in codice: restano documentate e il firewall le applica subito.',p:[
 {t:'Da Internet arrivano tentativi di accesso, e il registro li annota.',d:4.8,x:54,m:['s','c',.55],
  s:{f:[200,240,100],d:function(q,t,p){q.scudo(208,262,78,t,q.attacco(208,262,78,t,6,1.7),fra(p,0,.2));q.led('firewall0',AMBRA,t,.9);q.targa(250,206,'Origine sconosciuta',ROSSO,fra(p,.2,.35))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'registro.log',r:reg(Math.min(7,Math.floor(Math.max(0,p-.28)*11))),x:p>.35},t,fra(p,0,.08))}},
  b:[['s',[208,262],'c',SCHERMO,ROSSO,.12,.2,3],['s',[208,262],'c',SCHERMO,ROSSO,.5,.2,3]]},
 {t:'Una nuova regola, scritta in codice, blocca l’origine.',d:5,x:42,m:'c',
  s:{f:[205,248,95],d:function(q,t,p){q.scudo(208,262,78,t+4.8,q.attacco(208,262,78,t+4.8,6,1.7),1);q.led('firewall0',AMBRA,t,1,14);q.targa(250,206,'Regola in arrivo',BLU,fra(p,.88,.96))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'regole.yml',r:REGOLA,n:NB+(NR-NB)*Math.min(1,Math.max(0,(p-.12)/.55))},t,1)}},
  b:[['c',[960,150],'s',[208,270],BLU,.74,.22,5]]},
 {t:'Il firewall la applica: gli attacchi restano fuori, l’ufficio lavora.',d:5.4,x:58,m:['s','c',.72],
  s:{f:[285,262,140],d:function(q,t,p){q.contorno('firewall0',VERDE,fra(p,0,.12));q.scudo(208,262,78,t,q.attacco(208,262,78,t+9.8,9,1.3),1);q.led('firewall0',VERDE,t,1,8);q.onda(208,292,t,VERDE,{una:1,r:110});var k=fra(p,.2,.35);q.flusso(0,VERDE,t,{n:3,e:k});q.flusso(1,VERDE,t,{n:3,e:k});q.flusso(5,VERDE,t,{n:3,e:k});q.flusso(8,VERDE,t,{n:7,e:k});q.contorno('desk0',VERDE,fra(p,.3,.45),{a:.8});q.targa(250,206,'Accesso negato',ROSSO,fra(p,.2,.32))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'regole.yml',r:REGOLA,e:p>.7?'✓ 0 accessi riusciti':p>.3?'✓ applicata al firewall':0},t,1)}},
  b:[['s',[208,270],'c',SCHERMO,VERDE,.1,.2,3]]}]},
ospiti:{n:'Un ospite in rete',x:'La configurazione della rete è un file: si cambia una riga e lo switch si adegua.',p:[
 {t:'Un ospite si collega alla rete dell’ufficio.',d:4,x:55,m:'s',
  s:{f:[400,275,100],d:function(q,t,p){q.radio(424,250,t,AMBRA);q.schermo('desk0',AMBRA,t,.5);q.flusso(-5,AMBRA,t,{n:4});q.led('switch0',AMBRA,t,1,8);q.targa(440,262,'Dispositivo ospite',AMBRA,fra(p,.15,.3))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'ufficio.yml',r:RETE0},t,fra(p,0,.08))}},
  b:[['s',[270,345],'c',SCHERMO,AMBRA,.6,.25,3]]},
 {t:'Nel codice si aggiunge una rete separata per gli ospiti.',d:5,x:42,m:['c','s',.8],
  s:{f:[272,342,85],d:function(q,t,p){q.flusso(-5,AMBRA,t,{n:4});q.led('switch0',AMBRA,t,1,8);var k=fra(p,.86,1);if(k>0)q.contorno('switch0',BLU,k)}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'ufficio.yml',r:p<.1?RETE0:RETE1,n:p<.1?null:N0+(N1-N0)*Math.min(1,(p-.1)/.55)},t,1)}},
  b:[['c',[960,130],'s',[270,345],BLU,.7,.2,5]]},
 {t:'Lo switch la crea: l’ospite naviga, i dati aziendali restano fuori portata.',d:5.4,x:58,m:['s','c',.75],
  s:{f:[300,270,130],d:function(q,t,p){q.contorno('switch0',BLU,1-fra(p,.3,.5));var f=q.forma('switch0').led,i;q.c.save();q.c.globalCompositeOperation=q.AD;for(i=0;i<f.length;i++)q.luce(f[i][0],f[i][1],7,i%9<4?BLU:AMBRA,(.45+.4*Math.sin(t*9+i))*fra(p,0,.2));q.c.restore();q.flusso('-0',AMBRA,t,{n:4});q.flusso(8,AMBRA,t,{n:7});q.flusso(-5,AMBRA,t,{n:3});q.contorno('rack0',BLU,fra(p,.05,.3));q.led('rack0',BLU,t,.9,6);var v=q.via(1),w=(t*.8)%1,a=v.a(Math.min(.5,w*.8)),m=v.a(.52);if(w<.63){q.c.save();q.c.globalCompositeOperation=q.AD;q.luce(a[0],a[1],14,AMBRA,.95);q.c.restore()}else q.scintille(m[0],m[1],(w-.63)/.8,ROSSO,{una:1,n:14,vita:.42});q.barriera(m[0],m[1],t,ROSSO);q.lucchetto(326,92,1.5,BLU);if(p<.36)q.targa(318,322,'Rete ospiti creata',BLU,fra(p,.03,.14)*(1-fra(p,.3,.36)));else q.targa(m[0]+14,m[1]-4,'Accesso bloccato',ROSSO,fra(p,.38,.5))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'ufficio.yml',r:RETE1,e:p>.3?'✓ applicata allo switch':0},t,1)}},
  b:[['s',[270,345],'c',SCHERMO,VERDE,.1,.2,3]]}]},
aggiornamento:{n:'Esce una nuova versione',x:'Dal codice ai server, e dai server a ogni cliente, senza fermare chi lavora.',p:[
 {t:'Una nuova versione viene scritta e provata.',d:4.8,x:42,m:'c',
  s:{f:[440,220,115],d:function(q,t,p){spie(q,['node0','node1','node2'],VERDE,t,1,6);q.flusso('-2>5',VERDE,t,{n:6});q.contorno('desk0',VERDE,fra(p,.1,.3),{a:.6});q.targa(516,138,'Versione in uso',VERDE,fra(p,.15,.3))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'prove.sh',r:PROVE,n:lung(PROVE)*Math.min(1,Math.max(0,p-.05)/.68),e:p>.78?'✓ pronta per i server':0},t,fra(p,0,.08))}},
  b:[['c',SCHERMO,'s',[471,178],BLU,.82,.18,4]]},
 {t:'I server la installano uno alla volta e l’ufficio non si ferma.',d:5.6,x:56,m:['s','c',.72],
  s:{f:[455,215,108],d:function(q,t,p){q.flusso('-2>5',VERDE,t,{n:7});q.flusso(11,VERDE,t,{n:3});['node0','node1','node2'].forEach(function(n,i){var a=.04+i*.2,k=fra(p,a,a+.2),f=q.forma(n);q.contorno(n,k<1?BLU:VERDE,k<1?1:1,{a:k>0?1:.25});if(k>0&&k<1)q.scansione(n,BLU,t*1.6,1);q.led(n,k>0&&k<1?BLU:VERDE,t,1,k>0&&k<1?18:6);if(k>0)q.anello(f.cx-7,f.y0-13,8,k,k<1?BLU:VERDE)});q.contorno('desk0',VERDE,1,{a:.6});q.contorno('desk1',VERDE,1,{a:.6});q.targa(526,150,'Un nodo alla volta',BLU,fra(p,.1,.2))}},
  c:{f:[1130,285,95],d:function(q,t,p){var k=fra(p,.62,.74);if(k<1){q.contorno('cont1',BLU,1,{dy:-38*(1-k)-6*Math.sin(t*2)*(1-k)})}else{q.contorno('cont1',VERDE,1);q.onda(1148,382,t-4.1,VERDE,{una:1,r:110});q.scintille(1148,346,t-4.1,VERDE,{una:1,n:26,vita:1})}spie(q,['cont0','cont1'],VERDE,t,1,6);q.flusso(3,VERDE,t,{n:3});q.targa(1200,262+38*k,'Nuova versione',BLU,fra(p,.1,.2))}},
  b:[['s',[471,178],'c',[1148,330],VERDE,.5,.18,4]]},
 {t:'Poi raggiunge ogni cliente, con i dati sempre separati.',d:5.4,x:44,m:'c',
  s:{f:[440,220,120],d:function(q,t,p){['node0','node1','node2'].forEach(function(n){q.contorno(n,VERDE,1)});spie(q,['node0','node1','node2'],VERDE,t,1,8);q.flusso('-2>5',VERDE,t,{n:6})}},
  c:{f:[375,235,115],d:function(q,t,p){q.flusso(-4,BLU,t,{n:9,v:280,e:1-fra(p,.7,.85)});['cont2','cont3','cont4','cont5'].forEach(function(n,i){var k=fra(p,.1+i*.13,.25+i*.13),f=q.forma(n);if(k<=0)return;q.contorno(n,k<1?BLU:VERDE,k);if(k<1)q.scansione(n,BLU,t*1.6,1);if(p>.68)q.lucchetto(f.cx,f.cy,1.3*fra(p,.68,.8),'#f6eff3');else q.anello(f.cx+(i<2?-58:58),f.cy,8,k,k<1?BLU:VERDE)});q.targa(466,190,'Dati separati',VERDE,fra(p,.76,.86))}},
  b:[['s',[471,178],'c',[430,240],BLU,0,.2,5]]}]},
backup:{n:'Un errore nei dati',x:'Il programma e la copia di sicurezza stanno in posti diversi: quando serve, la seconda rimette a posto il primo.',p:[
 {t:'Un errore danneggia i dati del gestionale.',d:4.4,x:42,m:'c',
  s:{f:[330,190,115],d:function(q,t,p){q.led('rack0',VERDE,t,1,5);q.contorno('rack0',BLU,fra(p,.7,.95),{a:.6})}},
  c:{f:[1110,205,120],d:function(q,t,p){schermata(q,'codice',{f:'gestionale',r:GUASTO,n:lung(GUASTO)*Math.min(1,Math.max(0,p-.1)/.35),x:p>.2},t,fra(p,0,.08));q.buio('database0',.35+.25*Math.sin(t*7),t);q.led('database0',ROSSO,t,1,20);q.scintille(1192,268,t,ROSSO,{ogni:1.1,n:24});for(var i=0;i<9;i++){var v=(t*.55+caso(i))%1;q.cubo(1216+(caso(i+4)-.5)*96*(.3+v),262-68*v+30*caso(i),4.5,ROSSO,Math.sin(v*PI)*.9)}q.targa(1190,222,'Dati danneggiati',ROSSO,fra(p,.2,.32))}},
  b:[['c',[1210,250],'s',RACK,ROSSO,.6,.25,3]]},
 {t:'Il server in ufficio conserva la copia della notte.',d:4.6,x:57,m:['s','c',.75],
  s:{f:[328,180,100],d:function(q,t,p){q.contorno('rack0',BLU,1);q.scansione('rack0',BLU,t,1-fra(p,.55,.7));q.led('rack0',BLU,t,1,14);if(p>.3)q.doc(326,84+16*(1-fra(p,.3,.5)),1.35,BLU,fra(p,.3,.5));q.anello(392,128,10,fra(p,.08,.52),p>.52?VERDE:BLU);q.targa(384,196,'Copia trovata',VERDE,fra(p,.5,.6))}},
  c:{f:EDI,d:function(q,t,p){schermata(q,'codice',{f:'backup.sh',r:COPIA,n:lung(COPIA)*(p<.7?.32*Math.min(1,p/.3):.32+.68*Math.min(1,(p-.7)/.22))},t,1)}},
  b:[['c',SCHERMO,'s',RACK,BLU,.02,.16,2],['s',RACK,'c',SCHERMO,VERDE,.54,.16,3]]},
 {t:'I dati tornano al loro posto, blocco dopo blocco.',d:5.6,x:40,m:'c',
  s:{f:[330,190,115],d:function(q,t,p){q.contorno('rack0',p>.8?VERDE:BLU,1);q.led('rack0',p>.8?VERDE:BLU,t,1,14);if(p<.75)q.onda(326,240,t,BLU,{r:70})}},
  c:{f:[1190,245,84],d:function(q,t,p){var i,v,f=q.forma('database0'),c=q.c,ok=p>.8,h=f.y1-(f.y1-f.y0)*fra(p,.12,.8);if(!ok)for(i=0;i<14;i++){v=(p*1.25-.1-i*.055)/.25;if(v<=0||v>=1)continue;v*=v;var x=1216+(caso(i)-.5)*46;q.cubo(x,140+v*88,6.5,BLU,1)}q.led('database0',ok?VERDE:BLU,t,1,ok?6:14);c.save();c.beginPath();c.rect(f.x0-4,h,f.x1-f.x0+8,f.y1-h+4);c.clip();q.contorno('database0',ok?VERDE:BLU,1);c.restore();q.anello(1160,226,11,fra(p,.12,.8),ok?VERDE:BLU);if(ok){q.onda(1216,306,t-4.5,VERDE,{una:1,r:90});q.flusso(2,VERDE,t,{n:3});q.contorno('cont1',VERDE,fra(p,.82,.95))}q.targa(1250,250,ok?'Di nuovo al lavoro':'Ripristino in corso',ok?VERDE:BLU,ok?fra(p,.82,.9):fra(p,.1,.2)*(1-fra(p,.75,.8)))}},
  b:[['s',RACK,'c',[1216,228],BLU,0,.2,6],['s',RACK,'c',[1216,228],BLU,.22,.2,6],['s',RACK,'c',[1216,228],BLU,.44,.2,6]]}]}
};
var ORDINE=['blackout','samba','indirizzi','viaggio','attacco','ospiti','aggiornamento','backup'],
DI={ups:'blackout',firewall:'attacco',server:'backup',cluster:'indirizzi','switch':'ospiti',uffici:'samba',sede:'viaggio',editor:'aggiornamento',database:'backup',container:'aggiornamento',app:'viaggio',busitinera:'viaggio',istanze:'aggiornamento'};

// ---------------------------------------------------------------- la regia
var scena=document.getElementById('top'),$=function(q){return scena.querySelector(q)},esplora=$('.esplora'),presa=$('.presa'),spiega=document.getElementById('spiega'),
quadri={s:$('.l-s .quadro'),c:$('.l-c .quadro')},quadro=quadri.s,luci={s:quadri.s.querySelector('.luce'),c:quadri.c.querySelector('.luce')},svgs={s:quadri.s.querySelector('svg'),c:quadri.c.querySelector('svg')},
ora=spiega.querySelector('.ora'),passi=spiega.querySelector('.passi'),chiudi=spiega.querySelector('.chiudi'),occh=spiega.querySelector('.occh'),tit=spiega.querySelector('.tit'),tes=spiega.querySelector('.tes'),dopo=spiega.querySelector('.dopo'),scelte=spiega.querySelector('.scelte'),barraS=$('.barra .scen'),
fermo=matchMedia('(prefers-reduced-motion: reduce)'),attivo=null,corrente=null,ferma=null,cambio=false,avvio=0,larga=innerWidth,x=80,anim=0,
tela=document.createElement('canvas'),targhe={};
tela.className='tela';tela.setAttribute('aria-hidden','true');tela.width=tela.height=0;esplora.insertBefore(tela,$('.spicchio'));
['s','c'].forEach(function(l){var t=document.createElement('span');t.className='targa';t.setAttribute('aria-hidden','true');esplora.insertBefore(t,$('.spicchio'));targhe[l]=t});
function metti(v){x=Math.max(0,Math.min(100,v));scena.style.setProperty('--x',x+'%')}
function vai(v){cancelAnimationFrame(anim);if(fermo.matches){metti(v);return}var da=x,t0=performance.now();
(function passo(t){var p=Math.min(1,Math.max(0,(t-t0)/900)),e=1-Math.pow(1-p,3);metti(da+(v-da)*e);if(p<1)anim=requestAnimationFrame(passo)})(t0)}
// a riposo il lato scelto occupa l'80% della scena, l'altro resta sullo sfondo nel 20%
var vista='s',pezzi={s:[$('.sc-s'),$('.l-s')],c:[$('.sc-c'),$('.l-c')]};
// [centro x, centro y, larghezza, altezza] di cio' che deve stare nella vista: tutto, solo il plastico principale (telefoni), lo spicchio
var RIQ={s:[[628,251,1120,372],[370,268,556,350],[396,200]],c:[[770,248,1150,376],[1035,250,556,392],[1000,190]]};
function piazza(l,fx,fy,z,X){var Q=quadro.offsetWidth,h=Q*808/1400,W=scena.clientWidth,S=presa.offsetHeight,ty=S*.5+(W<800&&!attivo?S*.07:0)-(h*.4505+(fy/808-.5)*h*z);
var m=[z,X-W/2-(fx/1400-.5)*Q*z,Math.min(ty,h*(z/2-.4505))];if(ripresa&&!fermo.matches)viaggio[l]={da:cam[l],a:m,t:0};else scrivi(l,m)}
var ripresa=false,cam={s:[1,0,0],c:[1,0,0]},viaggio={};
function scrivi(l,m){cam[l]=m;pezzi[l].forEach(function(e){e.style.setProperty('--z',m[0]);e.style.setProperty('--tx',m[1]+'px');e.style.setProperty('--ty',m[2]+'px')})}
function carrello(dt){['s','c'].forEach(function(l){var v=viaggio[l];if(!v)return;v.t=Math.min(1,v.t+dt/1150);var k=v.t<.5?4*v.t*v.t*v.t:1-Math.pow(2-2*v.t,3)/2;scrivi(l,v.da.map(function(a,i){return a+(v.a[i]-a)*k}));if(v.t===1)delete viaggio[l]})}
function riposa(){var W=scena.clientWidth,S=presa.offsetHeight,v=quadro.offsetWidth/1400,o=vista==='s'?'c':'s',q=RIQ[vista][W<800?1:0],z=Math.min(W*.8/q[2],S*.94/q[3])/v;
piazza(vista,q[0],q[1],z,vista==='s'?W*.4:W*.6);q=RIQ[o][2];piazza(o,q[0],q[1],z*(W<800?.9:1.05),o==='s'?W*.1:W*.9)}
function passa(l){if(ferma)ferma();if(l===vista)return;accendi(null);dritta();pannello(null);scena.classList.add('fluido');vista=l;scena.dataset.vista=l;viste.forEach(function(b){b.setAttribute('aria-pressed',b.classList.contains('v-'+l)?'true':'false')});riposa();vai(l==='s'?80:20)}
var viste=[].slice.call(scena.querySelectorAll('.vista'));
viste.forEach(function(b){b.addEventListener('click',function(){passa(b.classList.contains('v-s')?'s':'c')})});
$('.spicchio').addEventListener('click',function(){passa(vista==='s'?'c':'s')});
function fila(k){var ch=$('.chip[data-k="'+k+'"]');if(ch&&ch.offsetParent){var ba=ch.closest('.barra');if(ba)ba.scrollTo({left:ch.getBoundingClientRect().left-ba.getBoundingClientRect().left+ba.scrollLeft-(ba.clientWidth-ch.offsetWidth)/2,behavior:fermo.matches?'auto':'smooth'})}}
function dritta(){scena.style.setProperty('--rx','0deg');scena.style.setProperty('--ry','0deg')}
function geo(l){return Plastico.G[l==='s'?'rete-miniatura':'codice-miniatura']}
function strato(l,c){return svgs[l].querySelector('.'+c)||Plastico.el('g',c,svgs[l])}
function accendi(k){['s','c'].forEach(function(l){strato(l,'rif').textContent=''});if(!k||!D[k])return;
var l=D[k].l,g=strato(l,'rif'),o=geo(l),r=Plastico.REL[k];g.style.pointerEvents='none';r[0].forEach(function(i){Plastico.linea(g,o.c[i],'ca')});r[1].forEach(function(f){Plastico.linea(g,o.f[f][0],'bo')})}
function premi(k){scena.querySelectorAll('button[data-k]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===k?'true':'false')})}
function pannello(k){var d=k?D[k]:null,s=k?S[d?DI[k]:k]:null;occh.textContent=s?d?T('Sistemi + Codice')+' · '+T(s.n):T('Sistemi + Codice'):H[0];tit.textContent=d?d.t:s?T(s.n):H[1];tes.textContent=d?d.x:s?T(s.x):H[2];spiega.dataset.aperto=k?'si':'no';chiudi.style.display=k?'block':'none';ora.textContent='';
passi.textContent='';if(s)s.p.forEach(function(){passi.appendChild(document.createElement('i'))});
dopo.textContent='';if(s){if(s.v){var a=document.createElement('a');a.href=s.v[0];a.textContent=T(s.v[1]);if(s.v[0][0]==='/'){a.target='_blank';a.rel='noopener'}dopo.appendChild(a)}
var b=document.createElement('button');b.type='button';b.textContent=T('Prossimo scenario');b.addEventListener('click',function(e){e.stopPropagation();apri(ORDINE[(ORDINE.indexOf(d?DI[k]:k)+1)%ORDINE.length])});dopo.appendChild(b)}}
function segna(n){[].forEach.call(passi.children,function(i,k){i.className=k<=n?'on':''})}

// inquadratura di una parte dentro la sua fetta di scena
var stretta=false;
function inquadra(l,f,X,w){var v=quadro.offsetWidth/1400,z=Math.max(1,Math.min(stretta?4.6:4,Math.min(presa.offsetHeight*.46,w*.47)/f[2]/v)),Q=quadro.offsetWidth,W=scena.clientWidth;
// l'immagine deve sempre riempire la sua fetta
var c=X-(f[0]/1400-.5)*Q*z,mezzo=Q*z/2,l0=X-w/2,l1=X+w/2;if(mezzo*2*.9>w)c=Math.min(l0+mezzo*.96,Math.max(l1-mezzo*.96,c));
piazza(l,f[0],f[1],z,c+(f[0]/1400-.5)*Q*z);
var n=quadri[l];n.style.setProperty('--lx',f[0]/14+'%');n.style.setProperty('--ly',f[1]/8.08+'%');n.style.setProperty('--lr',f[2]*Q/1400*.95+'px')}
function regia(st,lato){var W=scena.clientWidth,q;if(stretta){q=lato==='s'?100:0;inquadra('s',st.s.f,W/2,W);inquadra('c',st.c.f,W/2,W)}else{q=st.x;inquadra('s',st.s.f,W*q/200,W*q/100);inquadra('c',st.c.f,W*(q+100)/200,W*(100-q)/100)}vai(q)}

function recita(sc,fine){
var P=S[sc].p,c=tela.getContext('2d'),qs=Plastico.Quadro(c,geo('s'),false),qc=Plastico.Quadro(c,geo('c'),true),i=-1,t0=0,prima=0,vivo=true,id=0,to=0,lenti=0,lato='',
W=scena.clientWidth,A=presa.offsetHeight+50,R=Math.min(2,devicePixelRatio||1);
stretta=W<900;tela.style.width=W+'px';tela.style.height=A+'px';misura();
function misura(){tela.width=Math.round(W*R);tela.height=Math.round(A*R)}
function cambiaLato(p){var m=P[i].m,l=typeof m==='string'?m:p<m[2]?m[0]:m[1];if(l!==lato){lato=l;if(stretta)regia(P[i],l)}}
function entra(n){i=n;lato='';targhe.s.style.opacity=targhe.c.style.opacity=0;segna(n);ora.textContent=T(P[n].t);if(!stretta)regia(P[n]);cambiaLato(0)}
function posto(l,o){var r=quadri[l].getBoundingClientRect();return {x:r.left-o.left,y:r.top-o.top,k:r.width/1400}}
function targa(l,g,m,X0,X1,e){var n=targhe[l];if(!g){n.style.opacity=0;return}var s=T(g[2]);if(n.textContent!==s)n.textContent=s;var X=m.x+g[0]*m.k,Y=m.y+g[1]*m.k,w=n.offsetWidth+30,sx=X+w>X1-6;if(sx&&X-w<X0+6)sx=X1-X<X-X0;
var fuori=sx?X-w<X0-4:X+w>X1+4;n.style.left=X+'px';n.style.top=Math.max(62,Y)+'px';n.style.borderColor=g[3];n.style.setProperty('--c',g[3]);n.classList.toggle('sx',sx);n.style.opacity=X<X0||X>X1||fuori&&!stretta?0:g[4]*e}
// un segnale che attraversa il confine
function ponte(b,p,ms,mc,cf){var u=(p-b[5])/b[6];if(u<=0||u>=1.35)return;var M={s:ms,c:mc},nas={s:cf<W*.12,c:cf>W*.88};
function pu(l,q){return nas[l]?[l==='s'?-30:W+30,A*.42]:[M[l].x+q[0]*M[l].k,M[l].y+q[1]*M[l].k]}
var a=pu(b[0],b[1]),z=pu(b[2],b[3]),h=Math.min(A*.3,40+Math.abs(z[0]-a[0])*.16),q=[],k,n=b[7]||3,col=b[4],g;for(k=0;k<=30;k++){var s=k/30;q.push([a[0]+(z[0]-a[0])*s,Math.max(16,a[1]+(z[1]-a[1])*s-Math.sin(s*PI)*h)])}
var v=new Via(q),e=Math.min(1,u*6)*Math.min(1,(1.35-u)/.3);c.save();c.lineCap=c.lineJoin='round';
function filo(w,cl){c.strokeStyle=cl;c.lineWidth=w;c.beginPath();for(k=0;k<=30;k++){var a=v.a(Math.min(1,u*1.25)*k/30);c[k?'lineTo':'moveTo'](a[0],a[1])}c.stroke()}
filo(7,rgba('#0c080e',.4*e));filo(5,rgba(col,.35*e));filo(1.8,rgba(col,.95*e));
for(var j=0;j<n;j++){var w=mor(u*1.15-j*.09);if(w<=0||w>=1)continue;g=v.a(w);for(k=1;k<9;k++){var y=v.a(Math.max(0,w-k*.012));c.fillStyle=rgba(col,.5*(1-k/9));c.beginPath();c.arc(y[0],y[1],6*(1-k/12),0,7);c.fill()}
var gr=c.createRadialGradient(g[0],g[1],0,g[0],g[1],20);gr.addColorStop(0,rgba(col,.85));gr.addColorStop(1,rgba(col,0));c.fillStyle=gr;c.beginPath();c.arc(g[0],g[1],20,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(g[0],g[1],4,0,7);c.fill()}
// il confine si accende dove passa il segnale, e l'arrivo fa un'onda
if(cf>8&&cf<W-8){for(k=0;k<30;k++)if((q[k][0]-cf)*(q[k+1][0]-cf)<=0){var yy=q[k][1],f=Math.max(0,1-Math.abs(u*1.15-k/30)*4);gr=c.createLinearGradient(0,yy-90,0,yy+90);gr.addColorStop(0,rgba(col,0));gr.addColorStop(.5,rgba(col,f));gr.addColorStop(1,rgba(col,0));c.fillStyle=gr;c.fillRect(cf-2.5,yy-90,5,180);break}}
if(u>.85){var o=(u-.85)/.5;c.strokeStyle=rgba(col,1-o);c.lineWidth=2.5;c.beginPath();c.ellipse(z[0],z[1],46*o,30*o,0,0,7);c.stroke()}c.restore()}
function disegna(t,p,e){var st=P[i],o=esplora.getBoundingClientRect(),ms=posto('s',o),mc=posto('c',o),cf=W*x/100;
c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,tela.width,tela.height);
[['s',qs,ms,0,cf],['c',qc,mc,cf,W]].forEach(function(a){var q=a[1],m=a[2];if(a[4]-a[3]<2){targa(a[0],null);return}c.save();c.setTransform(R,0,0,R,0,0);c.beginPath();c.rect(a[3],0,a[4]-a[3],A);c.clip();c.setTransform(R*m.k,0,0,R*m.k,R*m.x,R*m.y);q.z=R*m.k;q.tg=null;st[a[0]].d(q,t,p);c.restore();targa(a[0],q.tg,m,a[3],a[4],e)});
c.setTransform(R,0,0,R,0,0);if(st.b)st.b.forEach(function(b){ponte(b,p,ms,mc,cf)})}
function via(){if(!vivo)return;vivo=false;cancelAnimationFrame(id);clearTimeout(to);tela.width=tela.height=0;targhe.s.style.opacity=targhe.c.style.opacity=0;fine()}
// movimento ridotto: un'immagine ferma per passo
if(fermo.matches){(function avanti(n,meta){if(!vivo)return;if(n>=P.length){via();return}var due=stretta&&typeof P[n].m!=='string';if(!meta)entra(n);else cambiaLato(1);var p=due&&!meta?P[n].m[2]-.02:.92;disegna(P[n].d*p,p,1);to=setTimeout(function(){avanti(due&&!meta?n:n+1,due&&!meta)},due?P[n].d*600+500:P[n].d*1000+900)})(0,false);return via}
function giro(o){if(!vivo)return;id=requestAnimationFrame(giro);if(!prima){prima=t0=o;entra(0)}carrello(Math.min(60,o-prima));
if(o-prima>400)t0+=o-prima-16;else if(R>1){lenti=o-prima>32?lenti+1:Math.max(0,lenti-1);if(lenti>14){R=1;misura()}} // dispositivo lento: meno pixel da disegnare
prima=o;var t=(o-t0)/1000,d=P[i].d;if(t>d){if(i+1>=P.length){via();return}t0=o;t=0;entra(i+1)}cambiaLato(t/P[i].d);
tela.style.opacity=i?1:Math.min(1,t/.4);disegna(t,t/P[i].d,Math.min(1,t/.25,(P[i].d-t)/.2+.05))}
id=requestAnimationFrame(giro);return via}

function finita(){ripresa=false;viaggio={};attivo=null;ferma=null;premi(null);luci.s.style.opacity=luci.c.style.opacity=0;scena.classList.remove('in-scena','doppia');riposa();segna(9);ora.textContent='';
if(corrente){var k=corrente,b=document.createElement('button');b.type='button';b.textContent=T('Rivedi');b.addEventListener('click',function(e){e.stopPropagation();apri(k)});if(!dopo.querySelector('.rivedi')){b.className='rivedi';dopo.insertBefore(b,dopo.lastChild)}var P=S[D[k]?DI[k]:k].p;ora.textContent=T(P[P.length-1].t)}
if(!cambio)vai(vista==='s'?80:20)}
function apri(k){if(attivo===k){if(performance.now()-avvio>350)ferma();return}
if(ferma){cambio=true;ferma();cambio=false}
attivo=corrente=k;avvio=performance.now();accendi(null);dritta();premi(k);pannello(k);fila(k);
scena.classList.add('fluido','in-scena','doppia');ripresa=true;luci.s.style.opacity=.62;luci.c.style.opacity=.5;
ferma=recita(D[k]?DI[k]:k,finita);
var sr=spiega.getBoundingClientRect(),oltre=Math.min(sr.bottom-innerHeight+10,scena.getBoundingClientRect().top);if(oltre>0)scrollBy({top:oltre,behavior:fermo.matches?'auto':'smooth'})}
function svuota(){if(ferma)ferma();corrente=null;pannello(null)}
// i pulsanti degli scenari, nel pannello e nella barra dei telefoni
ORDINE.forEach(function(k){[scelte,barraS].forEach(function(g){var b=document.createElement('button');b.type='button';b.className='chip';b.dataset.k=k;b.setAttribute('aria-pressed','false');b.setAttribute('aria-controls','spiega');b.textContent=T(S[k].n);g.appendChild(b)})});
pannello(null);
esplora.addEventListener('pointerover',function(e){if(e.pointerType!=='mouse'||attivo)return;var q=e.target.closest('[data-k]');accendi(q?q.dataset.k:null)});
esplora.addEventListener('pointerleave',function(){if(!attivo)accendi(null);dritta()});
esplora.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||fermo.matches||attivo)return;scena.classList.add('fluido');scena.style.setProperty('--ry',(e.clientX/innerWidth-.5)*4+'deg');scena.style.setProperty('--rx',-(e.clientY/innerHeight-.35)*3+'deg')});
addEventListener('resize',function(){if(!ferma)riposa();if(ferma&&Math.abs(innerWidth-larga)>40)ferma();larga=innerWidth});
if('IntersectionObserver' in window)new IntersectionObserver(function(v){var via=!v[0].isIntersecting;scena.classList.toggle('ferma',via);if(via&&ferma)ferma()}).observe(scena);
scena.addEventListener('click',function(e){var k=e.target.closest('[data-k]');if(k){apri(k.dataset.k);return}
if(e.target===presa){if(attivo){if(performance.now()-avvio>350)ferma()}else if(spiega.dataset.aperto==='si')svuota()}});
chiudi.addEventListener('click',svuota);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&spiega.dataset.aperto==='si')svuota()});
riposa();metti(80);
})();

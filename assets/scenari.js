// Scenari della scena iniziale: un unico plastico con server, ufficio e software, dove ogni cosa reagisce alle altre.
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
'Scenario':'Scenario','di':'of','Prossimo scenario':'Next scenario','Rivedi':'Replay',
'Salta la corrente: luci e postazioni si spengono.':'The power goes out: lights and workstations go off.',
'L’UPS entra subito in funzione: server e monitor restano accesi.':'The UPS kicks in at once: servers and monitor stay on.',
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
GEO=Plastico.G.scena,AN=GEO.a,QUAD=AN.workstation0.q,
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
function schermata(q,n,a,t,e){if(e<=0)return;var c=q.c,d=Math.min(3,Math.max(1.4,q.z*.7)),i,N=26;
  if(!u)u=tavola.getContext('2d');var W=Math.round(UW*d),V=Math.round(UH*d);if(tavola.width!==W||tavola.height!==V){tavola.width=W;tavola.height=V}
  u.setTransform(W/UW,0,0,V/UH,0,0);u.globalAlpha=1;SCH[n](a,t);
  c.save();c.globalAlpha=e;for(i=0;i<N;i++){var s0=i/N,s1=(i+1)/N,p=PR(s0,0),r=PR(s1,0),b=PR(s0,1),w=W/N,k=i<N-1?1:0;c.save();c.transform((r[0]-p[0])/w,(r[1]-p[1])/w,(b[0]-p[0])/V,(b[1]-p[1])/V,p[0],p[1]);c.drawImage(tavola,i*w,0,w+k,V,0,0,w+k,V);c.restore()}
  // riflesso del vetro
  var g=c.createLinearGradient(QUAD[0][0],QUAD[0][1],QUAD[2][0],QUAD[2][1]);g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(.42,'rgba(255,255,255,.015)');g.addColorStop(.43,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();QUAD.forEach(function(a,i){c[i?'lineTo':'moveTo'](a[0],a[1])});c.fill();c.restore()}

// ---------------------------------------------------------------- pezzi ricorrenti del plastico
// quello che resta acceso quando manca la corrente in ufficio: cio' che sta sotto l'UPS, il telefono e le altre sedi
var ACCESI=['rack0','node0','node1','node2','ups0','workstation0','cont0','cont1','database0','phone0','sede','clienti'],NODI=['node0','node1','node2'],SRV=['rack0'].concat(NODI);
function notte(q,e){if(e<=0)return;var c=q.c;c.save();ACCESI.forEach(function(n){c.beginPath();c.rect(-900,-900,3200,2600);q.forma(n).q.forEach(function(a,i){c[i?'lineTo':'moveTo'](a[0],a[1])});c.closePath();c.clip('evenodd')});c.fillStyle='rgba(5,3,9,'+.72*e+')';c.fillRect(-900,-900,3200,2600);c.restore();spento(q,'desk0',e);spento(q,'desk1',e)}
function spento(q,n,e){var c=q.c;c.save();c.beginPath();AN[n].q.forEach(function(a,i){c[i?'lineTo':'moveTo'](a[0],a[1])});c.closePath();c.fillStyle='rgba(6,5,9,'+.92*e+')';c.fill();c.restore()}
function spie(q,ns,col,t,e,r){ns.forEach(function(n){q.led(n,col,t,e,r)})}
function bordi(q,ns,col,p,o){ns.forEach(function(n,i){q.contorno(n,col,Math.max(0,Math.min(1,p*(1+.3*i)-.3*i)),o)})}
function numero(q,p,n,col,e){if(e<=0)return;var c=q.c,x=p[0],y=p[1]-16;c.save();c.globalAlpha=e;c.fillStyle='rgba(12,8,14,.92)';c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();c.arc(x,y,8.5,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.font='700 10.5px Inter,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x,y+.4);c.restore()}
function cartelle(q,x,y,k,t){[[-32,3,VERDE],[0,-8,VERDE],[32,-7,'#8b7f8a']].forEach(function(a,i){var s=fra(k,i*.18,.45+i*.18);if(s>0)q.cartella(x+a[0]*s,y+a[1]*s+1.4*Math.sin(t*2+i),1.05*s,a[2],i===2)})}
function avviso(q,e){if(e<=0)return;var c=q.c,k=mor(Math.min(1,e)),f=AN.phone0.q,z=f[0];c.save();c.globalAlpha=k;c.transform((f[1][0]-z[0])/43,(f[1][1]-z[1])/43,(f[3][0]-z[0])/86.4,(f[3][1]-z[1])/86.4,z[0],z[1]);c.translate(2.4,17-6*(1-k));c.fillStyle='#16a34a';c.beginPath();c.roundRect?c.roundRect(0,0,38,17,2.6):c.rect(0,0,38,17);c.fill();c.fillStyle='#fff';c.font='700 5.2px Inter,system-ui,sans-serif';c.fillText(T('Nuovo viaggio'),2.8,7.2,33);c.font='500 5px Inter,system-ui,sans-serif';c.fillText('08:00',2.8,13.6);c.restore()}
var B='#eee3ea',CH='#ff8fa6',CZ='#8ec8ff',CV='#8fe3a8',CG='#ffd98a',GG='#9a8c9e';
function reg(n){var r=[];for(var i=0;i<n;i++)r.push([['02:1'+i%10+' ',GG],['203.0.113.'+[7,21,7,64,7,18,7,93][i%8]+' ',CG],['accesso rifiutato',CH]]);return r}
var REGOLA=[[['# regole del firewall',GG]],[['regole',CH],[':']],[['  '],['consenti',CZ],[': '],['[vpn, web]',CG]],[['  '],['blocca',CZ],[':']],[['    - '],['203.0.113.0/24',CV]]],
RETE0=[[['# la rete dell’ufficio',GG]],[['rete',CH],[':']],[['  vlan',CZ],[': ['],['uffici',CG],[', '],['server',CG],[']']]],
RETE1=[[['# la rete dell’ufficio',GG]],[['rete',CH],[':']],[['  vlan',CZ],[': ['],['uffici',CG],[', '],['server',CG],[', '],['ospiti',CV],[']']],[['  '],['ospiti_verso_server',CZ],[': '],['no',CV]]],
PROVE=[[['# prove prima di pubblicare',GG]],[['$ ',CH],['./prove 2.4']],[['✓ ',CV],['preventivi']],[['✓ ',CV],['calendario']],[['✓ ',CV],['fatture']],[['128/128 ',CV],['ok']]],
GUASTO=[[['$ ',CH],['./gestionale']],[['ERRORE ',CH],['tabella viaggi danneggiata',B]]],
COPIA=[[['$ ',CH],['./backup.sh']],[['✓ ',CV],['copia delle 02:00 trovata']],[['ripristino',CZ],[' …']]];
function lung(r){var n=0;r.forEach(function(a){a.forEach(function(s){n+=T(s[0]).length})});return n}
var Z0=lung(RETE0)-1,Z1=lung(RETE1),NR=lung(REGOLA),NB=NR-lung([REGOLA[3],REGOLA[4]]);

// punti del plastico
var UPS=AN.ups0.f,RACK=AN.rack0.f,N0=AN.node0.f,N1=AN.node1.f,N2=AN.node2.f,FW=[AN.firewall0.f[0],AN.firewall0.f[1]-14],SWI=AN.switch0.f,D0=AN.desk0.s,D1=AN.desk1.s,D2=AN.desk2.s,DB=AN.database0.f,TEL=AN.phone0.f,CON=AN.cont1.f,CLI=AN.database1.f,VPN=AN.punti.vpn;
// un punto dello schermo grande (u, v da 0 a 1) e l'inquadratura che contiene gli oggetti indicati
function su(u,v){var a=QUAD,x=function(i){return (a[0][i]*(1-u)+a[1][i]*u)*(1-v)+(a[3][i]*(1-u)+a[2][i]*u)*v};return [x(0),x(1)]}
function riq(ns,sopra,sotto,lato){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;ns.split(' ').forEach(function(n){GEO.f[n][0].match(/-?[\d.]+ -?[\d.]+/g).forEach(function(p){p=p.split(' ');x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])})});lato=lato==null?22:lato;return [x0-lato,Math.max(4,y0-(sopra==null?18:sopra)),x1+lato,y1+(sotto==null?14:sotto)]}
var SCH0=su(.5,.5);
// SV lo schermo (telefoni), SE i server, UF gli uffici, SS dai server allo schermo, TU tutto l'ufficio
var SV=riq('workstation0',12,10,10),SE=riq('rack0 node2',40,20),UF=riq('desk0 desk1',46,14,24),SS=riq('rack0 workstation0',20,30,16),TU=riq('rack0 workstation0 desk0 desk1',20,16,16),RE=riq('firewall0 switch0 desk1 workstation0',20,20,30),FS=riq('firewall0 workstation0',20,40,56);
function sch(q,n,a,t,e){schermata(q,n,a,t,e==null?1:e)}
// un passo: t testo, d secondi, f inquadratura, m quella per i telefoni (una sola, oppure [prima, dopo, quando]),
// v disegno (q strumenti, t secondi, p avanzamento), b segnali [da, a, colore, inizio, durata, quanti]
var S={
blackout:{n:'Salta la corrente',v:['/monitor/','Apri la demo del monitor'],p:[
 {t:'Salta la corrente: luci e postazioni si spengono.',d:4.4,f:TU,m:[UF,SV,.62],
  v:function(q,t,p){var k=p<.2?0:p<.34?(caso(Math.floor(t*20))>.5?1:.25):1,b=p>.52;if(p<.2){q.flusso('desk0',VERDE,t,{n:3});q.flusso('desk1',VERDE,t,{n:4})}notte(q,k);if(p>.2){q.scintille(D0[0],D0[1],t-.88,AMBRA,{una:1,n:26});q.scintille(D1[0],D1[1],t-1,AMBRA,{una:1,n:22})}spie(q,SRV,VERDE,t,k*.9,6);
   sch(q,'monitor',{b:b,s:b?(p-.52)*4.4:0,c:1},t,fra(p,0,.08));if(b)q.schermo('workstation0',AMBRA,t,.18);q.targa(D1[0]+14,D1[1]+4,'Corrente assente',ROSSO,fra(p,.36,.5))},
  b:[[UPS,SCH0,AMBRA,.32,.2,3]]},
 {t:'L’UPS entra subito in funzione: server e monitor restano accesi.',d:5.4,f:SS,m:[SE,SV,.6],
  v:function(q,t,p){notte(q,1);q.contorno('ups0',AMBRA,fra(p,0,.14));q.luce(UPS[0],UPS[1],34,AMBRA,.3+.12*Math.sin(t*5));q.onda(AN.ups0.b[0],AN.ups0.b[1],t,AMBRA,{una:1,r:70});q.flusso('ups',AMBRA,t,{n:2,v:60,e:fra(p,.08,.2)});q.flusso('ups2',AMBRA,t,{n:2,v:60,e:fra(p,.12,.24)});q.flusso('n1',AMBRA,t,{n:1,v:50,e:fra(p,.2,.3)});q.flusso('n2',AMBRA,t,{n:1,v:50,e:fra(p,.26,.36)});bordi(q,SRV,VERDE,fra(p,.18,.55),{a:.85});spie(q,SRV,VERDE,t,1,7);
   sch(q,'monitor',{b:true,s:2+p*7,c:1-.03*p},t);if(p<.48)q.targa(AN.ups0.t[0]+4,AN.ups0.t[1]-2,'UPS a batteria',AMBRA,fra(p,.08,.18)*(1-fra(p,.42,.48)));else q.targa(AN.node1.t[0],AN.node1.t[1]-6,'Sempre accesi',VERDE,fra(p,.5,.6))},
  b:[[UPS,SCH0,AMBRA,.1,.2,3],[N2,SCH0,VERDE,.55,.2,3]]},
 {t:'Se la corrente non torna entro 30 secondi, i server si spengono in ordine, da soli.',d:5.2,f:SS,m:[SV,SE,.5],
  v:function(q,t,p){notte(q,1);q.contorno('ups0',AMBRA,1,{a:.6});q.flusso('ups',AMBRA,t,{n:2,v:60});q.flusso('ups2',AMBRA,t,{n:2,v:60});spie(q,SRV,VERDE,t,1,7);['node2','node1','node0','rack0'].forEach(function(n,i){var k=fra(p,.12+i*.16,.24+i*.16);q.contorno(n,AMBRA,k,{a:.75});numero(q,AN[n].t,i+1,AMBRA,k)});sch(q,'monitor',{b:true,s:9+p*9,c:.97-.03*p},t)},
  b:[[UPS,SCH0,AMBRA,.02,.2,3]]},
 {t:'Qui torna dopo 18 secondi: i server non si sono mai fermati.',d:5,f:TU,m:[UF,SV,.55],
  v:function(q,t,p){var k=1-fra(p,.06,.2),l=fra(p,.2,.35);notte(q,k);q.flusso('ups',VERDE,t,{n:2,v:60});q.flusso('ups2',VERDE,t,{n:2,v:60});q.flusso('desk0',VERDE,t,{n:4,e:l});q.flusso('desk1',VERDE,t,{n:5,e:l});spie(q,SRV,VERDE,t,1,7);q.contorno('ups0',VERDE,1);bordi(q,SRV,VERDE,1);q.contorno('desk0',VERDE,fra(p,.22,.42));q.contorno('desk1',VERDE,fra(p,.28,.48));
   sch(q,'monitor',{b:p<.3,f:1,s:18,c:.94+.02*p},t);q.contorno('workstation0',VERDE,fra(p,.32,.5),{a:.5});q.targa(D1[0]+14,D1[1]+4,'Corrente tornata',VERDE,fra(p,.25,.38))},
  b:[[UPS,SCH0,VERDE,.12,.2,4]]}]},
samba:{n:'Una nuova collega',v:['/samba/','Apri la demo di Samba User Manager'],p:[
 {t:'Si crea l’accesso di Giulia e si scelgono le cartelle.',d:5.6,f:TU,m:SV,
  v:function(q,t,p){q.schermo('desk1',AMBRA,t,.5);q.contorno('desk1',AMBRA,fra(p,0,.2),{a:.7});q.lucchetto(D1[0],D1[1]+2,1.3,'#f6eff3');sch(q,'samba',{v:'nuovo',n:Math.min(1,Math.max(0,(p-.1)/.2)),k:[p>.42,p>.54,p>.66],g:p>.8},t,fra(p,0,.06));q.targa(D1[0]+16,D1[1]+36,'Postazione di Giulia',AMBRA,fra(p,.1,.2))},
  b:[[su(.86,.84),RACK,BLU,.84,.16,3]]},
 {t:'Il server riceve utente e permessi, cartella per cartella.',d:4.8,f:SS,m:[riq('rack0',74,16,70),SV,.72],
  v:function(q,t,p){q.contorno('rack0',BLU,fra(p,0,.2));q.scansione('rack0',BLU,t,1-fra(p,.6,.75));q.led('rack0',BLU,t,1,14);cartelle(q,AN.rack0.t[0],AN.rack0.t[1]-30,fra(p,.15,.75),t);sch(q,'samba',{v:'lista',n:fra(p,.62,.78)},t);q.targa(AN.rack0.d[0]-4,AN.rack0.d[1]-30,'Permessi applicati',VERDE,fra(p,.6,.72))},
  b:[[su(.86,.84),RACK,BLU,0,.2,4],[RACK,SCH0,VERDE,.45,.18,3]]},
 {t:'Giulia trova le sue cartelle aperte. La contabilità resta chiusa.',d:5.2,f:TU,m:[UF,SV,.65],
  v:function(q,t,p){q.flusso('-rack>desk1',VERDE,t,{n:9,v:250});q.led('rack0',VERDE,t,.8,6);q.schermo('desk1',VERDE,t,.6);q.contorno('desk1',VERDE,fra(p,.05,.25));sch(q,'samba',{v:'coll',n:fra(p,.42,.58)},t);cartelle(q,D1[0]+2,D1[1]-34,fra(p,.15,.65),t);q.targa(D1[0]+36,D1[1]-32,'Riservata',ROSA,fra(p,.55,.68))},
  b:[[D1,SCH0,VERDE,.24,.2,3]]}]},
indirizzi:{n:'Un server si ferma',v:['/address-manager/','Apri la demo di Address Manager'],p:[
 {t:'Un server si guasta e Address Manager lo segnala subito.',d:4.6,f:riq('node0 workstation0',20,40,24),m:[riq('node0 node2',50,30,40),SV,.52],
  v:function(q,t,p){var g=p>.5?0:1;spie(q,['node0','node2'],VERDE,t,.8,5);q.buio('node1',fra(p,.08,.3),t);q.led('node1',ROSSO,t,1,18);if(p>.08){q.scintille(N1[0],N1[1]-14,t-.4,AMBRA,{ogni:1.05,n:30});q.fumo(AN.node1.t[0],AN.node1.t[1],t-.4,1)}sch(q,'indirizzi',{s:[1,1,g,g,1,1]},t,fra(p,0,.08));if(!g)q.schermo('workstation0',ROSSO,t,.14);q.targa(AN.node1.b[0],AN.node1.b[1]+14,'Nodo 2 fermo',ROSSO,fra(p,.25,.38))},
  b:[[N1,SCH0,ROSSO,.3,.2,3]]},
 {t:'I servizi che ospitava ripartono sugli altri due.',d:5.4,f:riq('node0 workstation0',20,40,24),m:[riq('node0 node2',62,30,40),SV,.68],
  v:function(q,t,p){q.buio('node1',1,t);q.led('node1',ROSSO,t,.6,4);q.fumo(AN.node1.t[0],AN.node1.t[1],t+4,.6);q.contorno('node0',BLU,fra(p,.2,.45));q.contorno('node2',AMBRA,fra(p,.3,.55));q.led('node0',BLU,t,1,16);q.led('node2',AMBRA,t,1,16);sch(q,'indirizzi',{s:[1,1,p>.78?1:p>.12?.5:0,p>.9?1:p>.12?.5:0,1,1]},t);
   q.volo(N1,N0,BLU,fra(p,.03,.55),4,7,70);q.volo(N1,N2,AMBRA,fra(p,.12,.68),4,7,74);q.anello(AN.node0.t[0]-8,AN.node0.t[1]-18,9,fra(p,.2,.58),p>.58?VERDE:BLU);q.anello(AN.node2.t[0]+2,AN.node2.t[1]-18,9,fra(p,.3,.7),p>.7?VERDE:AMBRA);q.targa(AN.node2.b[0]-20,AN.node2.b[1]+14,'Servizi ripartiti',VERDE,fra(p,.72,.82))},
  b:[[N0,SCH0,VERDE,.6,.18,2],[N2,SCH0,VERDE,.72,.18,2]]},
 {t:'Dalla stessa pagina il servizio si riapre con un clic.',d:5.2,f:riq('node0 workstation0 desk0',20,24,24),m:[SV,UF,.5],
  v:function(q,t,p){var k=fra(p,.05,.3),j=fra(p,.5,.6);q.buio('node1',1,t);spie(q,['node0','node2'],VERDE,t,1,7);q.flusso('-cluster>desk0',VERDE,t,{n:8,v:250,e:j});q.contorno('node0',VERDE,j);q.contorno('desk0',VERDE,fra(p,.6,.75));sch(q,'indirizzi',{s:[1,1,1,1,1,1],c:p>.28?2:-1,p:[430-190*k,240-82*k,p>.34&&p<.5?(p-.34)/.16:0]},t);if(p>.66)q.doc(D0[0],D0[1]-2,1.2,VERDE,1,{ok:p>.76});q.targa(AN.desk0.d[0]-6,AN.desk0.d[1]+10,'Di nuovo al lavoro',VERDE,fra(p,.7,.82))},
  b:[[su(.35,.5),N0,BLU,.36,.2,3]]}]},
viaggio:{n:'Nasce un viaggio',v:['#progetti','Guarda BusItinera nei progetti'],p:[
 {t:'Dalla sede remota si registra un viaggio, attraverso la VPN.',d:5.2,f:riq('workstation0 sede',20,14,16),m:[riq('sede',26,14,60),SV,.72],
  v:function(q,t,p){q.schermo('desk2',BLU,t,1);q.contorno('desk2',BLU,fra(p,0,.2));q.flusso('-sede1',BLU,t,{n:2,v:70});q.tunnel('vpn',t,fra(p,.12,.35));q.flusso('-vpn',BLU,t,{n:10,v:280,e:fra(p,.2,.35)});q.lucchetto(VPN[0],VPN[1]-14,1.6,'#f6eff3');sch(q,'bus',{k:0,o:0},t,fra(p,0,.08));q.targa(VPN[0]+10,VPN[1]-10,'VPN cifrata',BLU,fra(p,.3,.45))},
  b:[[D2,SCH0,BLU,.72,.26,4]]},
 {t:'Compare nel calendario di BusItinera e il server in ufficio lo salva.',d:5.2,f:SS,m:[SV,SE,.62],
  v:function(q,t,p){var k=fra(p,.5,.65);q.contorno('rack0',BLU,k);q.scansione('rack0',BLU,t,k*(1-fra(p,.8,.92)));q.led('rack0',k>.5?BLU:VERDE,t,1,k>.5?14:5);sch(q,'bus',{k:fra(p,.08,.28),o:fra(p,.84,.92)},t);if(p>.5)q.anello(AN.rack0.t[0],AN.rack0.t[1]-44,11,fra(p,.52,.82),p>.82?VERDE:BLU);q.targa(AN.rack0.d[0]-4,AN.rack0.d[1]-30,'Viaggio salvato',VERDE,fra(p,.8,.9))},
  b:[[su(.7,.4),RACK,BLU,.32,.2,4],[RACK,SCH0,VERDE,.68,.18,2]]},
 {t:'L’autista lo riceve sul telefono e il mezzo parte.',d:5.8,f:riq('workstation0 bus0 phone0 cont0',20,34,24),m:riq('bus0 phone0',40,40,26),
  v:function(q,t,p){var i,v,s=Math.sin(t*46)*(t<.9?1.4:0);sch(q,'bus',{k:1,o:1-fra(p,.1,.2)},t);q.flusso('tel',VERDE,t,{n:3,v:120});q.radio(AN.phone0.t[0],AN.phone0.t[1]-2,t,BLU);q.contorno('phone0',BLU,fra(p,0,.12),{dx:s});avviso(q,fra(p,.06,.16));q.contorno('bus0',VERDE,fra(p,.3,.45));q.percorso(AN.punti.strada,t,fra(p,.4,.75),ROSSO);if(p>.5)for(i=0;i<3;i++){v=(t*.7+i/3)%1;q.contorno('bus0',VERDE,1,{dx:56*v*v,dy:-7*v*v,a:(1-v)*.5})}q.targa(TEL[0]+20,TEL[1]-20,'Viaggio assegnato',BLU,fra(p,.1,.2))},
  b:[[SCH0,TEL,BLU,0,.16,3]]}]},
attacco:{n:'Un attacco da Internet',p:[
 {t:'Da Internet arrivano tentativi di accesso, e il registro li annota.',d:4.8,f:FS,m:[riq('firewall0 switch0',60,10,60),SV,.55],
  v:function(q,t,p){sch(q,'codice',{f:'registro.log',r:reg(Math.min(7,Math.floor(Math.max(0,p-.28)*11))),x:p>.35},t,fra(p,0,.08));q.scudo(FW[0],FW[1],66,t,q.attacco(FW[0],FW[1],66,t,6,1.7),fra(p,0,.2));q.led('firewall0',AMBRA,t,.9);q.targa(FW[0]+30,FW[1]-54,'Origine sconosciuta',ROSSO,fra(p,.2,.35))},
  b:[[FW,SCH0,ROSSO,.12,.22,3],[FW,SCH0,ROSSO,.5,.22,3]]},
 {t:'Una nuova regola, scritta in codice, blocca l’origine.',d:5,f:FS,m:SV,
  v:function(q,t,p){sch(q,'codice',{f:'regole.yml',r:REGOLA,n:NB+(NR-NB)*Math.min(1,Math.max(0,(p-.12)/.55))},t);q.scudo(FW[0],FW[1],66,t+4.8,q.attacco(FW[0],FW[1],66,t+4.8,6,1.7),1);q.led('firewall0',AMBRA,t,1,14);q.targa(FW[0]+30,FW[1]-54,'Regola in arrivo',BLU,fra(p,.88,.96))},
  b:[[su(.4,.5),FW,BLU,.72,.24,5]]},
 {t:'Il firewall la applica: gli attacchi restano fuori, l’ufficio lavora.',d:5.6,f:RE,m:[riq('firewall0 switch0 desk0',50,14,40),SV,.72],
  v:function(q,t,p){var k=fra(p,.2,.35);sch(q,'codice',{f:'regole.yml',r:REGOLA,e:p>.7?'✓ 0 accessi riusciti':p>.3?'✓ applicata al firewall':0},t);q.flusso('fw',VERDE,t,{n:3,e:k});q.flusso('rack',VERDE,t,{n:3,e:k});q.flusso('desk0',VERDE,t,{n:4,e:k});q.flusso('desk1',VERDE,t,{n:5,e:k});q.contorno('desk0',VERDE,fra(p,.3,.45),{a:.8});q.contorno('desk1',VERDE,fra(p,.34,.49),{a:.8});q.contorno('firewall0',VERDE,fra(p,0,.12));q.scudo(FW[0],FW[1],66,t,q.attacco(FW[0],FW[1],66,t+9.8,9,1.3),1);q.led('firewall0',VERDE,t,1,8);q.onda(FW[0],FW[1]+30,t,VERDE,{una:1,r:110});q.targa(FW[0]+30,FW[1]-54,'Accesso negato',ROSSO,fra(p,.2,.32))},
  b:[[FW,SCH0,VERDE,.1,.2,3]]}]},
ospiti:{n:'Un ospite in rete',p:[
 {t:'Un ospite si collega alla rete dell’ufficio.',d:4.2,f:RE,m:riq('switch0 desk0',40,20,24),
  v:function(q,t,p){sch(q,'codice',{f:'ufficio.yml',r:RETE0},t,fra(p,0,.08));q.radio(D0[0],D0[1]-14,t,AMBRA);q.schermo('desk0',AMBRA,t,.5);q.contorno('desk0',AMBRA,fra(p,.05,.25),{a:.7});q.flusso('-desk0',AMBRA,t,{n:5});q.led('switch0',AMBRA,t,1,8);q.targa(AN.desk0.d[0]-6,AN.desk0.d[1]+10,'Dispositivo ospite',AMBRA,fra(p,.15,.3))},
  b:[[SWI,SCH0,AMBRA,.6,.26,3]]},
 {t:'Nel codice si aggiunge una rete separata per gli ospiti.',d:5,f:RE,m:SV,
  v:function(q,t,p){sch(q,'codice',{f:'ufficio.yml',r:p<.1?RETE0:RETE1,n:p<.1?null:Z0+(Z1-Z0)*Math.min(1,(p-.1)/.55)},t);q.flusso('-desk0',AMBRA,t,{n:5});q.led('switch0',AMBRA,t,1,8);var k=fra(p,.86,1);if(k>0)q.contorno('switch0',BLU,k)},
  b:[[su(.4,.45),SWI,BLU,.7,.22,5]]},
 {t:'Lo switch la crea: l’ospite naviga, i dati aziendali restano fuori portata.',d:5.6,f:RE,m:[riq('switch0 rack0',50,40,24),SV,.75],
  v:function(q,t,p){sch(q,'codice',{f:'ufficio.yml',r:RETE1,e:p>.3?'✓ applicata allo switch':0},t);q.contorno('switch0',BLU,1-fra(p,.3,.5));var f=q.forma('switch0').led,i;q.c.save();q.c.globalCompositeOperation=q.AD;for(i=0;i<f.length;i++)q.luce(f[i][0],f[i][1],8,i%9<4?BLU:AMBRA,(.45+.4*Math.sin(t*9+i))*fra(p,0,.2));q.c.restore();q.flusso('-fw',AMBRA,t,{n:4});q.flusso('-desk0',AMBRA,t,{n:4});q.contorno('rack0',BLU,fra(p,.05,.3));q.led('rack0',BLU,t,.9,6);
   var v=q.via('rack'),w=(t*.8)%1,a=v.a(Math.min(.76,w)),m=AN.punti.muro;if(w<.77){q.c.save();q.c.globalCompositeOperation=q.AD;q.luce(a[0],a[1],16,AMBRA,.95);q.c.restore()}else q.scintille(m[0],m[1],(w-.77)/.8,ROSSO,{una:1,n:14,vita:.42});q.barriera(m[0],m[1],t,ROSSO);q.lucchetto(AN.rack0.t[0],AN.rack0.t[1]-40,1.6,BLU);if(p<.36)q.targa(AN.switch0.t[0]+30,AN.switch0.t[1]-10,'Rete ospiti creata',BLU,fra(p,.03,.14)*(1-fra(p,.3,.36)));else q.targa(m[0]+14,m[1]-4,'Accesso bloccato',ROSSO,fra(p,.38,.5))},
  b:[[SWI,SCH0,VERDE,.1,.2,3]]}]},
aggiornamento:{n:'Esce una nuova versione',p:[
 {t:'Una nuova versione viene scritta e provata.',d:4.8,f:riq('node0 cont0 workstation0',20,30,20),m:SV,
  v:function(q,t,p){spie(q,NODI,VERDE,t,1,6);q.flusso('app',VERDE,t,{n:5});q.contorno('cont0',VERDE,fra(p,.1,.3),{a:.7});q.contorno('cont1',VERDE,fra(p,.14,.34),{a:.7});sch(q,'codice',{f:'prove.sh',r:PROVE,n:lung(PROVE)*Math.min(1,Math.max(0,p-.05)/.68),e:p>.78?'✓ pronta per i server':0},t,fra(p,0,.08));q.targa(CON[0]+8,CON[1]-34,'Versione in uso',VERDE,fra(p,.15,.3))},
  b:[[SCH0,N1,BLU,.8,.18,4]]},
 {t:'I server la installano uno alla volta e l’ufficio non si ferma.',d:5.8,f:riq('node0 desk0 desk1 cont1 workstation0',20,18,20),m:[riq('node0 node2 desk0 desk1',46,12,16),riq('cont0 cont1',70,20,60),.72],
  v:function(q,t,p){var k=fra(p,.68,.78);q.flusso('desk0',VERDE,t,{n:4});q.flusso('desk1',VERDE,t,{n:5});q.contorno('desk0',VERDE,1,{a:.6});q.contorno('desk1',VERDE,1,{a:.6});sch(q,'codice',{f:'prove.sh',r:PROVE,e:'✓ pronta per i server'},t);
   NODI.forEach(function(n,i){var a=.04+i*.2,k=fra(p,a,a+.2),f=AN[n].t;q.contorno(n,k<1?BLU:VERDE,1,{a:k>0?1:.25});if(k>0&&k<1)q.scansione(n,BLU,t*1.6,1);q.led(n,k>0&&k<1?BLU:VERDE,t,1,k>0&&k<1?18:6);if(k>0)q.anello(f[0],f[1]-20,9,k,k<1?BLU:VERDE)});
   q.flusso('app',VERDE,t,{n:5,e:fra(p,.6,.68)});if(k<1)q.contorno('cont1',BLU,1,{dy:-34*(1-k)-5*Math.sin(t*2)*(1-k)});else{q.contorno('cont1',VERDE,1);q.onda(AN.cont0.b[0],AN.cont0.b[1],t-4.5,VERDE,{una:1,r:100})}spie(q,['cont0','cont1'],VERDE,t,1,6);
   if(p<.62)q.targa(AN.node2.b[0]-20,AN.node2.b[1]+16,'Un nodo alla volta',BLU,fra(p,.08,.18)*(1-fra(p,.56,.62)));q.targa(CON[0]+8,CON[1]-64+30*k,'Nuova versione',k<1?BLU:VERDE,fra(p,.4,.5))},
  b:[[N2,CON,VERDE,.58,.16,4]]},
 {t:'Poi raggiunge ogni cliente, con i dati sempre separati.',d:5.6,f:riq('workstation0 clienti',20,20,24),m:riq('cont0 cont1 clienti',30,16,14),
  v:function(q,t,p){q.contorno('cont0',VERDE,1);q.contorno('cont1',VERDE,1);sch(q,'codice',{f:'prove.sh',r:PROVE,e:'✓ pronta per i server'},t);q.flusso('clienti',BLU,t,{n:7,v:240,e:1-fra(p,.7,.85)});['cont2','cont3','cont4','cont5'].forEach(function(n,i){var k=fra(p,.1+i*.13,.25+i*.13),f=AN[n].f;if(k<=0)return;q.contorno(n,k<1?BLU:VERDE,k);if(k<1)q.scansione(n,BLU,t*1.6,1);if(p>.68)q.lucchetto(f[0]-4,f[1],1.1*fra(p,.68,.8),'#f6eff3')});q.targa(AN.cont5.d[0]-4,AN.cont5.t[1]+6,'Dati separati',VERDE,fra(p,.76,.86))},
  b:[[CON,CLI,BLU,0,.2,5]]}]},
backup:{n:'Un errore nei dati',p:[
 {t:'Un errore danneggia i dati del gestionale.',d:4.6,f:riq('workstation0 database0',20,30,40),m:[SV,riq('cont0 database0',50,16,50),.4],
  v:function(q,t,p){sch(q,'codice',{f:'gestionale',r:GUASTO,n:lung(GUASTO)*Math.min(1,Math.max(0,p-.06)/.3),x:p>.2},t,fra(p,0,.08));q.buio('database0',.35+.25*Math.sin(t*7),t);q.led('database0',ROSSO,t,1,20);q.scintille(DB[0]-16,DB[1]-20,t,ROSSO,{ogni:1.1,n:24});for(var i=0;i<9;i++){var v=(t*.55+caso(i))%1;q.cubo(DB[0]+(caso(i+4)-.5)*96*(.3+v),DB[1]-6-68*v+30*caso(i),4.8,ROSSO,Math.sin(v*PI)*.9)}q.targa(DB[0]+22,DB[1]-40,'Dati danneggiati',ROSSO,fra(p,.2,.32))},
  b:[[DB,SCH0,ROSSO,.05,.2,3]]},
 {t:'Il server in ufficio conserva la copia della notte.',d:4.8,f:riq('rack0 database0 workstation0',20,20,56),m:[SE,SV,.75],
  v:function(q,t,p){q.buio('database0',1,t);q.led('database0',ROSSO,t,.6,5);q.contorno('rack0',BLU,1);q.scansione('rack0',BLU,t,1-fra(p,.55,.7));q.led('rack0',BLU,t,1,14);sch(q,'codice',{f:'backup.sh',r:COPIA,n:lung(COPIA)*(p<.7?.32*Math.min(1,p/.3):.32+.68*Math.min(1,(p-.7)/.22))},t);if(p>.3)q.doc(AN.rack0.t[0],AN.rack0.t[1]-44+14*(1-fra(p,.3,.5)),1.4,BLU,fra(p,.3,.5),{ok:p>.55});q.targa(AN.rack0.d[0]-4,AN.rack0.d[1]-30,'Copia trovata',VERDE,fra(p,.5,.6))},
  b:[[SCH0,RACK,BLU,.02,.18,2],[RACK,SCH0,VERDE,.54,.16,3]]},
 {t:'I dati tornano al loro posto, blocco dopo blocco.',d:5.8,f:riq('rack0 database0 workstation0',20,20,56),m:riq('cont0 database0',64,20,60),
  v:function(q,t,p){var i,v,f=q.forma('database0'),c=q.c,ok=p>.8,h=f.y1-(f.y1-f.y0)*fra(p,.12,.8);q.contorno('rack0',ok?VERDE:BLU,1);q.led('rack0',ok?VERDE:BLU,t,1,14);sch(q,'codice',{f:'backup.sh',r:COPIA,e:ok?'✓ dati completi':0},t);if(!ok)for(i=0;i<14;i++){v=(p*1.25-.1-i*.055)/.25;if(v<=0||v>=1)continue;v*=v;q.cubo(DB[0]+(caso(i)-.5)*40,AN.punti.cielo[0]+v*(AN.punti.cielo[1]-AN.punti.cielo[0]),6,BLU,1)}q.led('database0',ok?VERDE:BLU,t,1,ok?6:14);c.save();c.beginPath();c.rect(f.x0-4,h,f.x1-f.x0+8,f.y1-h+4);c.clip();q.contorno('database0',ok?VERDE:BLU,1);c.restore();q.anello(DB[0]+56,DB[1]+4,11,fra(p,.12,.8),ok?VERDE:BLU);if(ok){q.onda(AN.database0.b[0],AN.database0.b[1],t-4.7,VERDE,{una:1,r:90});q.contorno('cont1',VERDE,fra(p,.82,.95));q.contorno('cont0',VERDE,fra(p,.84,.97))}q.targa(DB[0]+26,DB[1]-44,ok?'Di nuovo al lavoro':'Ripristino in corso',ok?VERDE:BLU,ok?fra(p,.82,.9):fra(p,.1,.2)*(1-fra(p,.75,.8)))},
  b:[[RACK,DB,BLU,0,.22,6],[RACK,DB,BLU,.22,.22,6],[RACK,DB,BLU,.44,.22,6]]}]}
};
var ORDINE=['blackout','samba','indirizzi','viaggio','attacco','ospiti','aggiornamento','backup'],
DI={ups:'blackout',firewall:'attacco',server:'backup',cluster:'indirizzi','switch':'ospiti',uffici:'samba',sede:'viaggio',editor:'aggiornamento',database:'backup',container:'aggiornamento',app:'viaggio',busitinera:'viaggio',istanze:'aggiornamento'};

// cavi e oggetti da accendere per ogni voce del plastico
var REL={ups:[['ups','ups2'],['ups0']],firewall:[['fw','vpn'],['firewall0']],server:[['rack','ups'],['rack0']],cluster:[['cluster','n1','n2','app'],NODI],'switch':[['fw','rack','cluster','desk0','desk1'],['switch0']],uffici:[['desk0','desk1'],['desk0','desk1']],sede:[['vpn','sede1'],['firewall1','desk2','switch1']],editor:[['schermo'],['workstation0']],database:[['db'],['database0']],container:[['app','db'],['cont0','cont1']],app:[['tel'],['phone0']],busitinera:[[],['bus0']],istanze:[['clienti'],['cont2','cont3','cont4','cont5','database1']]};

// ---------------------------------------------------------------- la regia
var scena=document.getElementById('top'),$=function(q){return scena.querySelector(q)},esplora=$('.esplora'),presa=$('.presa'),mondo=$('.mondo'),svg=$('.vivo'),spiega=document.getElementById('spiega'),
ora=spiega.querySelector('.ora'),passi=spiega.querySelector('.passi'),chiudi=spiega.querySelector('.chiudi'),occh=spiega.querySelector('.occh'),tit=spiega.querySelector('.tit'),tes=spiega.querySelector('.tes'),dopo=spiega.querySelector('.dopo'),scelte=spiega.querySelector('.scelte'),barraS=$('.barra .scen'),
fermo=matchMedia('(prefers-reduced-motion: reduce)'),attivo=null,corrente=null,ferma=null,avvio=0,larga=innerWidth,tela=document.createElement('canvas'),targhe=[0,1].map(function(){var t=document.createElement('span');t.className='targa';t.setAttribute('aria-hidden','true');return t});
tela.className='tela';tela.setAttribute('aria-hidden','true');tela.width=tela.height=0;esplora.appendChild(tela);targhe.forEach(function(t){esplora.appendChild(t)});
// pacchetti che scorrono nei cavi, spie che lampeggiano, zone cliccabili
(function(){var g=Plastico.el('g','pkg',svg),n=0,l=[[],[],[],[],[]],k;g.setAttribute('stroke-width','2.4');for(k in GEO.c)if(!/^(ups|n\d|schermo)/.test(k))Plastico.linea(g,GEO.c[k],'pk');
for(k in GEO.f)(GEO.f[k][1].match(/M[^M]+/g)||[]).forEach(function(m){l[Math.floor(caso(n++)*5)].push(m)});
l.forEach(function(m,i){var c=[VERDE,VERDE,AMBRA,VERDE,BLU][i],a=Plastico.el('g','ac l'+i,svg),s=Plastico.el('g','sp l'+i,svg),d=m.join(''),e=Plastico.linea(a,d,'',c);e.setAttribute('stroke-width','7');e.setAttribute('opacity','.3');Plastico.linea(a,d,'',c).setAttribute('stroke-width','2.4');Plastico.linea(s,d,'','#120c14').setAttribute('stroke-width','3')});
Plastico.el('g','rif',svg);var z=Plastico.el('g','zone',svg);for(k in REL)REL[k][1].forEach(function(f){var e=Plastico.linea(z,GEO.f[f][0],'zona');e.dataset.k=k})})();

// la telecamera: k pixel per unita' del plastico, x e y dell'angolo in alto a sinistra
var cam={k:1,x:0,y:0},viaggio=null,W=0,A=0;
function misure(){W=scena.clientWidth;A=presa.offsetHeight}
function scrivi(m){cam=m;var Q=mondo.offsetWidth;mondo.style.transform='translate('+(m.x-(W-Q)/2)+'px,'+m.y+'px) scale('+m.k*1400/Q+')'}
function vista(f){var k=Math.min(W/(f[2]-f[0]),A*.9/(f[3]-f[1])),x,y;x=W/2-(f[0]+f[2])/2*k;y=A*.47-(f[1]+f[3])/2*k;
if(1400*k>W)x=Math.min(0,Math.max(W-1400*k,x));else x=(W-1400*k)/2;return {k:k,x:x,y:Math.min(0,y)}}
function riposa(){misure();viaggio=null;scrivi(W<800?vista([150,25,830,440]):{k:mondo.offsetWidth/1400,x:(W-mondo.offsetWidth)/2,y:0})}
function inquadra(f){var a=vista(f);if(fermo.matches)scrivi(a);else viaggio={da:cam,a:a,t:0}}
function carrello(dt){var v=viaggio;if(!v)return;v.t=Math.min(1,v.t+dt/1200);var k=v.t<.5?4*v.t*v.t*v.t:1-Math.pow(2-2*v.t,3)/2;scrivi({k:v.da.k+(v.a.k-v.da.k)*k,x:v.da.x+(v.a.x-v.da.x)*k,y:v.da.y+(v.a.y-v.da.y)*k});if(v.t===1)viaggio=null}

function fila(k){var ch=$('.chip[data-k="'+k+'"]');ch=$('.barra .chip[data-k="'+k+'"]')||ch;if(ch&&ch.offsetParent){var ba=ch.closest('.barra');if(ba)ba.scrollTo({left:ch.getBoundingClientRect().left-ba.getBoundingClientRect().left+ba.scrollLeft-(ba.clientWidth-ch.offsetWidth)/2,behavior:fermo.matches?'auto':'smooth'})}}
function dritta(){scena.style.setProperty('--rx','0deg');scena.style.setProperty('--ry','0deg')}
function accendi(k){var g=svg.querySelector('.rif');g.textContent='';if(!k||!REL[k])return;REL[k][0].forEach(function(i){Plastico.linea(g,GEO.c[i],'ca')});REL[k][1].forEach(function(f){Plastico.linea(g,GEO.f[f][0],'bo')})}
function premi(k){scena.querySelectorAll('button[data-k]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===k?'true':'false')})}
function chiave(k){return D[k]?DI[k]:k}
function pannello(k){var d=k?D[k]:null,s=k?S[chiave(k)]:null,n=k?ORDINE.indexOf(chiave(k)):0;occh.textContent=s?d?T(s.n):T('Scenario')+' '+(n+1)+' '+T('di')+' '+ORDINE.length:H[0];tit.textContent=d?d.t:s?T(s.n):H[1];tes.textContent=d?d.x:s?'':H[2];spiega.dataset.aperto=k?'si':'no';chiudi.style.display=k?'block':'none';ora.textContent='';
passi.textContent='';if(s)s.p.forEach(function(){passi.appendChild(document.createElement('i'))});
dopo.textContent='';if(s){if(s.v){var a=document.createElement('a');a.href=s.v[0];a.textContent=T(s.v[1]);if(s.v[0][0]==='/'){a.target='_blank';a.rel='noopener'}dopo.appendChild(a)}
var b=document.createElement('button');b.type='button';b.textContent=T('Prossimo scenario');b.addEventListener('click',function(e){e.stopPropagation();apri(ORDINE[(n+1)%ORDINE.length])});dopo.appendChild(b)}}
function segna(n){[].forEach.call(passi.children,function(i,k){i.className=k<=n?'on':''})}

function recita(sc,fine){
var P=S[sc].p,c=tela.getContext('2d'),q=Plastico.Quadro(c,GEO,false),i=-1,t0=0,prima=0,vivo=true,id=0,to=0,lenti=0,parte=-1,stretta,R=Math.min(2,devicePixelRatio||1),V;
misure();stretta=W<900;V=A+50;tela.style.width=W+'px';tela.style.height=V+'px';misura();
function misura(){tela.width=Math.round(W*R);tela.height=Math.round(V*R)}
function doppio(m){return typeof m[0]!=='number'}
function cambia(p){if(!stretta)return;var m=P[i].m,n=doppio(m)&&p>=m[2]?1:0;if(n!==parte){parte=n;inquadra(doppio(m)?m[n]:m)}}
function entra(n){i=n;parte=-1;targhe.forEach(function(t){t.style.opacity=0});segna(n);ora.textContent=T(P[n].t);if(!stretta&&(!n||String(P[n].f)!==String(P[n-1].f)))inquadra(P[n].f);cambia(0)}
function targa(n,g,e){if(!g){n.style.opacity=0;return}var s=T(g[2]);if(n.textContent!==s)n.textContent=s;var X=cam.x+g[0]*cam.k,Y=cam.y+g[1]*cam.k,w=n.offsetWidth+30,sx=X+w>W-6;
n.style.left=X+'px';n.style.top=Math.max(62,Y)+'px';n.style.borderColor=g[3];n.style.setProperty('--c',g[3]);n.classList.toggle('sx',sx);n.style.opacity=X<0||X>W||Y>A?0:g[4]*e}
// un segnale che va da un punto all'altro del plastico
function ponte(b,p){var u=(p-b[3])/b[4];if(u<=0||u>=1.35)return;var a=b[0],z=b[1],col=b[2],n=b[5]||3,h=Math.min(95,26+Math.abs(z[0]-a[0])*.18),q=[],k,g,s,y,f=1.35/Math.max(.8,cam.k),su=-cam.y/cam.k+14;
for(k=0;k<=30;k++){s=k/30;q.push([a[0]+(z[0]-a[0])*s,Math.max(su,a[1]+(z[1]-a[1])*s-Math.sin(s*PI)*h)])}
var v=new Via(q),e=Math.min(1,u*6)*Math.min(1,(1.35-u)/.3);c.save();c.lineCap=c.lineJoin='round';
function filo(w,cl){c.strokeStyle=cl;c.lineWidth=w*f;c.beginPath();for(k=0;k<=30;k++){var a=v.a(Math.min(1,u*1.25)*k/30);c[k?'lineTo':'moveTo'](a[0],a[1])}c.stroke()}
filo(6,rgba('#0c080e',.45*e));filo(4,rgba(col,.35*e));filo(1.6,rgba(col,.95*e));
for(var j=0;j<n;j++){var w=mor(u*1.15-j*.09);if(w<=0||w>=1)continue;g=v.a(w);for(k=1;k<9;k++){y=v.a(Math.max(0,w-k*.012));c.fillStyle=rgba(col,.5*(1-k/9));c.beginPath();c.arc(y[0],y[1],4.6*f*(1-k/12),0,7);c.fill()}
q=c.createRadialGradient(g[0],g[1],0,g[0],g[1],15*f);q.addColorStop(0,rgba(col,.85));q.addColorStop(1,rgba(col,0));c.fillStyle=q;c.beginPath();c.arc(g[0],g[1],15*f,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(g[0],g[1],3*f,0,7);c.fill()}
if(u>.85){var o=(u-.85)/.5;c.strokeStyle=rgba(col,1-o);c.lineWidth=2*f;c.beginPath();c.ellipse(z[0],z[1],34*o,22*o,0,0,7);c.stroke()}c.restore()}
function disegna(t,p,e){var m=cam;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,tela.width,tela.height);c.setTransform(R*m.k,0,0,R*m.k,R*m.x,R*m.y);q.z=R*m.k;q.tg=[];P[i].v(q,t,p);(P[i].b||[]).forEach(function(b){ponte(b,p)});targhe.forEach(function(n,k){targa(n,q.tg[k],e)})}
function via(){if(!vivo)return;vivo=false;cancelAnimationFrame(id);clearTimeout(to);tela.width=tela.height=0;targhe.forEach(function(t){t.style.opacity=0});fine()}
// movimento ridotto: un'immagine ferma per passo
if(fermo.matches){(function avanti(n,meta){if(!vivo)return;if(n>=P.length){via();return}var m=P[n].m,due=stretta&&doppio(m);if(!meta)entra(n);else cambia(1);var p=due&&!meta?m[2]-.02:.92;disegna(P[n].d*p,p,1);to=setTimeout(function(){avanti(due&&!meta?n:n+1,due&&!meta)},due?P[n].d*600+500:P[n].d*1000+900)})(0,false);return via}
function giro(o){if(!vivo)return;id=requestAnimationFrame(giro);if(!prima){prima=t0=o;entra(0)}carrello(Math.min(60,o-prima));
if(o-prima>400)t0+=o-prima-16;else if(R>1){lenti=o-prima>32?lenti+1:Math.max(0,lenti-1);if(lenti>14){R=1;misura()}} // dispositivo lento: meno pixel da disegnare
prima=o;var t=(o-t0)/1000,d=P[i].d;if(t>d){if(i+1>=P.length){via();return}t0=o;t=0;entra(i+1)}cambia(t/P[i].d);

tela.style.opacity=i?1:Math.min(1,t/.4);disegna(t,t/P[i].d,Math.min(1,t/.25,(P[i].d-t)/.2+.05))}
id=requestAnimationFrame(giro);return via}

function finita(){attivo=null;ferma=null;premi(null);scena.classList.remove('in-scena');riposa();segna(9);
if(corrente&&!dopo.querySelector('.rivedi')){var k=corrente,b=document.createElement('button');b.type='button';b.className='rivedi';b.textContent=T('Rivedi');b.addEventListener('click',function(e){e.stopPropagation();apri(k)});dopo.insertBefore(b,dopo.lastChild)}}
function apri(k){if(attivo===k){if(performance.now()-avvio>350)ferma();return}
if(ferma)ferma();
attivo=corrente=k;avvio=performance.now();accendi(null);dritta();premi(k);pannello(k);fila(k);
scena.classList.add('fluido','in-scena');ferma=recita(chiave(k),finita);
var sr=spiega.getBoundingClientRect(),oltre=Math.min(sr.bottom-innerHeight+10,scena.getBoundingClientRect().top);if(oltre>0)scrollBy({top:oltre,behavior:fermo.matches?'auto':'smooth'})}
function svuota(){if(ferma)ferma();corrente=null;pannello(null)}
// i pulsanti degli scenari, nel pannello e nella barra dei telefoni
ORDINE.forEach(function(k){[scelte,barraS].forEach(function(g){var b=document.createElement('button');b.type='button';b.className='chip';b.dataset.k=k;b.setAttribute('aria-pressed','false');b.setAttribute('aria-controls','spiega');b.textContent=T(S[k].n);g.appendChild(b)})});
pannello(null);
esplora.addEventListener('pointerover',function(e){if(e.pointerType!=='mouse'||attivo)return;var q=e.target.closest('[data-k]');accendi(q?q.dataset.k:null)});
esplora.addEventListener('pointerleave',function(){if(!attivo)accendi(null);dritta()});
esplora.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||fermo.matches||attivo)return;scena.classList.add('fluido');scena.style.setProperty('--ry',(e.clientX/innerWidth-.5)*3+'deg');scena.style.setProperty('--rx',-(e.clientY/innerHeight-.35)*2.4+'deg')});
addEventListener('resize',function(){if(ferma&&Math.abs(innerWidth-larga)>40)ferma();if(!ferma)riposa();larga=innerWidth});
if('IntersectionObserver' in window)new IntersectionObserver(function(v){var via=!v[0].isIntersecting;scena.classList.toggle('ferma',via);if(via&&ferma)ferma()}).observe(scena);
scena.addEventListener('click',function(e){var k=e.target.closest('[data-k]');if(k&&!(attivo&&k.classList.contains('zona'))){apri(k.dataset.k);return}
if(esplora.contains(e.target)){if(attivo){if(performance.now()-avvio>350)ferma()}else if(spiega.dataset.aperto==='si')svuota()}});
chiudi.addEventListener('click',svuota);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&spiega.dataset.aperto==='si')svuota()});
riposa();
})();

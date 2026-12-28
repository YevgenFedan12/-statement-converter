# Generates synthetic statement PDFs in three common layouts, plus expected JSON.
import json, random
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
random.seed(7)
DESCS=["AMAZON MKTPLACE PMTS","STARBUCKS #1234 SEATTLE WA","PAYROLL ACME INC","SHELL OIL 5544","NETFLIX.COM","TRANSFER TO SAVINGS","WHOLE FOODS MKT","ATM WITHDRAWAL 0042","UBER *TRIP","RENT PAYMENT ONLINE","INTEREST PAYMENT","COSTCO WHSE #0123"]
def txns(n):
    bal=2500.00; out=[]
    for i in range(n):
        amt=round(random.uniform(3,400),2)*(1 if random.random()<0.25 else -1)
        bal=round(bal+amt,2); out.append((i,random.choice(DESCS),amt,bal))
    return out
def layout(path, style, n=45):
    c=canvas.Canvas(path,pagesize=letter); exp=[]
    T=txns(n); y=700; page_rows=0
    def header():
        c.setFont("Helvetica-Bold",9)
        if style=="us": cols=[(40,"Date"),(110,"Description"),(400,"Withdrawals"),(480,"Deposits"),(560,"Balance")]
        elif style=="uk": cols=[(40,"Date"),(110,"Details"),(400,"Paid out"),(480,"Paid in"),(560,"Balance")]
        else: cols=[(40,"Date"),(110,"Description"),(480,"Amount"),(560,"Balance")]
        for x,t in cols:
            (c.drawRightString if x>=400 else c.drawString)(x,730,t)
        c.setFont("Helvetica",9)
        c.drawString(40,760,"Example Bank - Account Statement")
        c.drawString(110,712,"Opening balance"); c.drawRightString(560,712,"2,500.00") if y==700 and not exp else None
    header()
    for i,d,amt,bal in T:
        day=1+i%28; mo=3 if i<28 else 4
        if style=="us": ds=f"{mo:02d}/{day:02d}"
        elif style=="uk": ds=f"{day:02d} {['','Jan','Feb','Mar','Apr'][mo]} 2026"
        else: ds=f"2026-{mo:02d}-{day:02d}"
        c.drawString(40,y,ds); c.drawString(110,y,d)
        f=lambda v:f"{v:,.2f}"
        if style in("us","uk"):
            c.drawRightString(400 if amt<0 else 480,y,f(abs(amt)))
        else:
            c.drawRightString(480,y,f(amt))
        c.drawRightString(560,y,f(bal))
        if i%7==3:
            y-=11; c.drawString(110,y,"REF 88231-"+str(i))
            d=d+" REF 88231-"+str(i)
        exp.append({"date":f"2026-{mo:02d}-{day:02d}","description":d,"amount":amt,"balance":bal})
        y-=14
        if y<80: c.drawString(40,50,"Page continues"); c.showPage(); y=700; header()
    c.drawString(110,y-10,"Closing balance"); c.drawRightString(560,y-10,f"{T[-1][3]:,.2f}")
    c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)
for s in ("us","uk","iso"): layout(f"tests/fixture_{s}.pdf",s)
print("ok")

# --- Credit card: trans date + post date, single Amount column, payments/refunds marked CR (separate cell) ---
def card(path, n=40):
    c=canvas.Canvas(path,pagesize=letter); exp=[]; y=700
    def header():
        c.setFont("Helvetica",9); c.drawString(40,770,"Example Card Services - Credit Card Statement")
        c.drawString(40,758,"Payment Due Date 04/25/2026   Minimum Payment Due $35.00")
        c.setFont("Helvetica-Bold",9)
        for x,t in [(40,"Trans Date"),(100,"Post Date"),(160,"Description")]: c.drawString(x,730,t)
        c.drawRightString(520,730,"Amount"); c.setFont("Helvetica",9)
    header()
    for i in range(n):
        d=random.choice(DESCS); day=1+i%28; mo=3
        credit = random.random()<0.2
        amt=round(random.uniform(2,300),2)
        c.drawString(40,y,f"{mo:02d}/{day:02d}"); c.drawString(100,y,f"{mo:02d}/{min(day+1,28):02d}"); c.drawString(160,y,d)
        c.drawRightString(520,y,f"{amt:,.2f}")
        if credit: c.drawString(526,y,"CR")
        exp.append({"date":f"2026-{mo:02d}-{day:02d}","description":d,"amount": amt if credit else -amt,"balance":None})
        y-=14
        if y<80: c.showPage(); y=700; header()
    c.drawString(160,y-10,"Total fees charged this period"); c.drawRightString(520,y-10,"0.00")
    c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)

# --- EU: DD.MM.YYYY dates, 1.234,56 amounts, single signed amount column + balance ---
def eu(path, n=40):
    c=canvas.Canvas(path,pagesize=letter); exp=[]; y=700; bal=12500.00
    def f(v):
        s=f"{abs(v):,.2f}".replace(",","X").replace(".",",").replace("X",".")
        return ("-" if v<0 else "")+s
    def header():
        c.setFont("Helvetica-Bold",9)
        for x,t in [(40,"Date"),(110,"Description")]: c.drawString(x,730,t)
        c.drawRightString(470,730,"Amount"); c.drawRightString(560,730,"Balance"); c.setFont("Helvetica",9)
    header()
    for i in range(n):
        d=random.choice(DESCS); day=1+i%28; mo=5
        amt=round(random.uniform(5,2400),2)*(1 if random.random()<0.3 else -1); bal=round(bal+amt,2)
        c.drawString(40,y,f"{day:02d}.{mo:02d}.2026"); c.drawString(110,y,d)
        c.drawRightString(470,y,f(amt)); c.drawRightString(560,y,f(bal))
        exp.append({"date":f"2026-{mo:02d}-{day:02d}","description":d,"amount":amt,"balance":bal})
        y-=14
        if y<80: c.showPage(); y=700; header()
    c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)
card("tests/fixture_card.pdf"); eu("tests/fixture_eu.pdf"); print("ok2")

# --- Trailing-minus debits ("45.20-"), DD-Mon-YY dates, single Amount column + Balance ---
def trail(path, n=40):
    c=canvas.Canvas(path,pagesize=letter); exp=[]; y=700; bal=3200.00
    def f(v): return f"{abs(v):,.2f}" + ("-" if v<0 else "")
    def header():
        c.setFont("Helvetica-Bold",9)
        for x,t in [(40,"Date"),(110,"Transaction Details")]: c.drawString(x,730,t)
        c.drawRightString(470,730,"Amount"); c.drawRightString(560,730,"Balance"); c.setFont("Helvetica",9)
    header()
    for i in range(n):
        d=random.choice(DESCS); day=1+i%28; mo=6
        amt=round(random.uniform(4,900),2)*(1 if random.random()<0.3 else -1); bal=round(bal+amt,2)
        c.drawString(40,y,f"{day:02d}-Jun-26"); c.drawString(110,y,d)
        c.drawRightString(470,y,f(amt)); c.drawRightString(560,y,f(bal))
        exp.append({"date":f"2026-{mo:02d}-{day:02d}","description":d,"amount":amt,"balance":bal})
        y-=14
        if y<80: c.showPage(); y=700; header()
    c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)
trail("tests/fixture_trail.pdf"); print("ok3")

# --- German layouts ---
DE_DESCS=[("LASTSCHRIFT","REWE Markt GmbH"),("KARTENZAHLUNG","EDEKA Center"),("GUTSCHRIFT","Gehalt Musterfirma GmbH"),("DAUERAUFTRAG","Miete Wohnung"),
          ("UEBERWEISUNG","Stadtwerke Strom"),("LASTSCHRIFT","Telekom Deutschland"),("BARGELDAUSZAHLUNG","Geldautomat Hauptstr."),("GUTSCHRIFT","Erstattung Versicherung")]
def deu(v): s=f"{abs(v):,.2f}".replace(",","X").replace(".",",").replace("X","."); return s
# 1) Buchungstag | Valuta | Verwendungszweck | Betrag (EUR) signed, DD.MM.YYYY, 2nd description line, Kontostand
def de(path, n=36):
    random.seed(11); c=canvas.Canvas(path,pagesize=A4); exp=[]; y=700; bal=4345.67
    def header():
        c.setFont("Helvetica",9); c.drawString(40,780,"Kontoauszug Girokonto - Beispielbank (fiktiv)")
        c.drawString(40,766,"Kontostand am 01.03.2026: 4.345,67 EUR"); c.setFont("Helvetica-Bold",9)
        for x,t in [(40,"Buchungstag"),(105,"Valuta"),(160,"Verwendungszweck")]: c.drawString(x,730,t)
        c.drawRightString(470,730,"Betrag (EUR)"); c.drawRightString(555,730,"Saldo"); c.setFont("Helvetica",9)
    header()
    for i in range(n):
        k,who=DE_DESCS[i%len(DE_DESCS)]; day=1+i%28
        amt=round(random.uniform(900,2800),2) if k=="GUTSCHRIFT" else -round(random.uniform(5,400),2); bal=round(bal+amt,2)
        c.drawString(40,y,f"{day:02d}.03.2026"); c.drawString(105,y,f"{day:02d}.03.2026"); c.drawString(160,y,k)
        c.drawRightString(470,y,("-" if amt<0 else "")+deu(amt)); c.drawRightString(555,y,("-" if bal<0 else "")+deu(bal))
        y-=11; c.drawString(160,y,who)
        exp.append({"date":f"2026-03-{day:02d}","description":f"{k} {who}","amount":amt,"balance":bal}); y-=14
        if y<80: c.showPage(); y=700; header()
    c.drawString(160,y-4,f"Kontostand am 31.03.2026: {deu(bal)} EUR"); c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)
# 2) Bu-Tag | Wert | Vorgang | Betrag with S/H suffix, DD.MM. dates without year, Alter/Neuer Kontostand
def deh(path, n=30):
    random.seed(12); c=canvas.Canvas(path,pagesize=A4); exp=[]; y=700; bal=1210.40
    def header():
        c.setFont("Helvetica",9); c.drawString(40,780,"Kontoauszug Nr. 3/2026 - Beispiel Volks- und Raiffeisenbank (fiktiv)")
        c.setFont("Helvetica-Bold",9)
        for x,t in [(40,"Bu-Tag"),(85,"Wert"),(130,"Vorgang")]: c.drawString(x,730,t)
        c.drawRightString(540,730,"Betrag EUR"); c.setFont("Helvetica",9)
    header(); c.drawString(130,712,"Alter Kontostand vom 28.02.2026"); c.drawRightString(540,712,deu(bal)+" H"); y=698
    for i in range(n):
        k,who=DE_DESCS[(i*3)%len(DE_DESCS)]; day=2+i%27
        amt=round(random.uniform(5,700),2)*(1 if k=="GUTSCHRIFT" else -1); bal=round(bal+amt,2)
        c.drawString(40,y,f"{day:02d}.03."); c.drawString(85,y,f"{day:02d}.03."); c.drawString(130,y,f"{k} {who}")
        c.drawRightString(540,y,deu(amt)+(" S" if amt<0 else " H"))
        exp.append({"date":f"2026-03-{day:02d}","description":f"{k} {who}","amount":amt,"balance":None}); y-=14
        if y<80: c.showPage(); y=700; header()
    c.drawString(130,y-4,"Neuer Kontostand vom 31.03.2026"); c.drawRightString(540,y-4,deu(bal)+" H")
    c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)
from reportlab.lib.pagesizes import A4
de("tests/fixture_de.pdf"); deh("tests/fixture_deh.pdf"); print("ok4")

# --- Australian layout: DD Mon dates without year, Debit | Credit | Balance with "$x CR/DR" balances, value-date 2nd line ---
AU_DESCS=[("Card xx4821","WOOLWORTHS 3311 SYDNEY NS AUS",-1),("Direct Credit 401122","ACME PTY LTD SALARY",1),("Transfer To","SAVINGS ACCOUNT NetBank",-1),
          ("Card xx4821","OPAL TRANSPORT SYDNEY AUS",-1),("BPAY","ORIGIN ENERGY 123456789",-1),("Direct Debit 223344","TELSTRA CORP",-1),("Card xx4821","COLES 0771 PARRAMATTA AUS",-1)]
def aud(v): return f"${abs(v):,.2f} " + ("CR" if v>=0 else "DR")
def au(path, n=34):
    random.seed(13); c=canvas.Canvas(path,pagesize=A4); exp=[]; y=700; bal=120.00
    def header():
        c.setFont("Helvetica",9); c.drawString(40,780,"Example Savings Bank (fictional) - Everyday Account")
        c.drawString(40,766,"Statement Period 1 Jul 2026 to 31 Jul 2026"); c.setFont("Helvetica-Bold",9)
        for x,t in [(40,"Date"),(90,"Transaction")]: c.drawString(x,730,t)
        c.drawRightString(400,730,"Debit"); c.drawRightString(470,730,"Credit"); c.drawRightString(555,730,"Balance"); c.setFont("Helvetica",9)
    header(); c.drawString(40,712,"01 Jul"); c.drawString(90,712,"OPENING BALANCE"); c.drawRightString(555,712,aud(bal)); y=698
    for i in range(n):
        k,who,sign=AU_DESCS[i%len(AU_DESCS)]; day=1+i%30
        amt=round(random.uniform(1500,2600),2) if sign>0 else -round(random.uniform(8,650),2); bal=round(bal+amt,2)
        c.drawString(40,y,f"{day:02d} Jul"); c.drawString(90,y,f"{k} {who}")
        c.drawRightString(400 if amt<0 else 470,y,f"{abs(amt):,.2f}"); c.drawRightString(555,y,aud(bal))
        d=f"{k} {who}"
        if k.startswith("Card"):  # value-date line repeats the date: the parser leaves it out of the description on purpose
            y-=11; c.drawString(90,y,f"Value Date: {day:02d}/07/2026")
        if k=="BPAY":
            y-=11; c.drawString(90,y,f"Receipt 00{4100+i}"); d+=f" Receipt 00{4100+i}"
        exp.append({"date":f"2026-07-{day:02d}","description":d,"amount":amt,"balance":bal}); y-=14
        if y<80: c.showPage(); y=700; header()
    c.drawString(40,y-4,"31 Jul"); c.drawString(90,y-4,"CLOSING BALANCE"); c.drawRightString(555,y-4,aud(bal))
    c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)
au("tests/fixture_au.pdf"); print("ok5")

# --- Two accounts in one PDF (chequing + savings), each with its own header, opening and closing balance ---
def multi(path):
    random.seed(14); c=canvas.Canvas(path,pagesize=letter); exp=[]; y=740
    c.setFont("Helvetica",9); c.drawString(40,770,"Example Credit Union (fictional) - Combined Statement, December 2026")
    for name,bal,n,per_dep in [("Chequing Account ****1234",1840.25,22,0.2),("Savings Account ****5678",6200.00,8,0.5)]:
        c.setFont("Helvetica-Bold",10); c.drawString(40,y,name); y-=18; c.setFont("Helvetica-Bold",9)
        for x,t in [(40,"Date"),(110,"Description")]: c.drawString(x,y,t)
        for x,t in [(400,"Withdrawals"),(480,"Deposits"),(560,"Balance")]: c.drawRightString(x,y,t)
        c.setFont("Helvetica",9); y-=16; c.drawString(110,y,"Opening balance"); c.drawRightString(560,y,f"{bal:,.2f}"); y-=14
        for i in range(n):
            day=1+i*28//n; d=random.choice(DESCS) if "Chequing" in name else random.choice(["INTEREST PAYMENT","TRANSFER FROM CHEQUING","TRANSFER TO CHEQUING"])
            amt=round(random.uniform(10,500),2)*(1 if random.random()<per_dep else -1); bal=round(bal+amt,2)
            c.drawString(40,y,f"Dec {day:02d}"); c.drawString(110,y,d)
            c.drawRightString(400 if amt<0 else 480,y,f"{abs(amt):,.2f}"); c.drawRightString(560,y,f"{bal:,.2f}")
            exp.append({"date":f"2026-12-{day:02d}","description":d,"amount":amt,"balance":bal}); y-=14
            if y<80: c.showPage(); y=740
        c.drawString(110,y,"Closing balance"); c.drawRightString(560,y,f"{bal:,.2f}"); y-=34
    c.save(); json.dump(exp,open(path.replace(".pdf",".json"),"w"),indent=1)
multi("tests/fixture_multi.pdf"); print("ok6")

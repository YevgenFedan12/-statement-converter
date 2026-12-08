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
